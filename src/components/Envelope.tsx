import { useEffect, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Heart } from 'lucide-react';
import { content } from '../data/siteContent';
import Photo from './Photo';
import { scrollToId } from '../hooks/useMotionFx';
import { useNarration } from '../hooks/useNarration';
import { crack, rustle } from '../hooks/sfx';

const groups = content.letter.map((p) => p.match(/[^।.!?…]+[।.!?…]*\s*/g) ?? [p]);
const lines = [content.letterTitle, ...groups.flat(), content.signature];

const spots = [[2, 6, -8], [80, 3, 7], [6, 42, 5], [77, 46, -6], [3, 74, -3]];
// কালির মতো ফোটা: বাংলা যেন না ভাঙে, তাই শুধু শব্দ ধরে ভাগ
const gap = Math.min(0.09, 3.5 / lines.join(' ').split(/\s+/).length);

export default function Envelope({ duck }: { duck: (on: boolean) => void }) {
  const voice = useNarration(lines, content.letterAudio, duck, content.letterCues);
  const [stage, setStage] = useState(0); // 0 sealed, 1 seal, 2 flap, 3 rise, 4 unfold
  const reduced = useReducedMotion();
  useEffect(() => { // ১২টার মুহূর্ত বা সিনেমা শুরু হলে পড়া থামে
    const events = ['midnight', 'cinema'];
    events.forEach((e) => addEventListener(e, voice.stop));
    return () => events.forEach((e) => removeEventListener(e, voice.stop));
  }, []);
  useEffect(() => { if (stage === 2 || stage === 4) rustle(); }, [stage]);
  useEffect(() => {
    if (stage < 1 || stage > 3) return;
    const t = setTimeout(() => setStage(stage + 1), [0, 650, 900, 1300][stage]);
    return () => clearTimeout(t);
  }, [stage]);
  const open = () => { if (stage === 0) { voice.unlock(); crack(); setStage(reduced ? 4 : 1); } };
  useEffect(() => {
    if (stage !== 4) return;
    const t = setTimeout(voice.start, 1800);
    return () => clearTimeout(t);
  }, [stage]);
  const tone = (k: number) => (voice.line === k ? 'now' : voice.line >= 0 && k > voice.line ? 'later' : '');
  let word = 0;
  const ink = (text: string) => text.split(/(\s+)/).map((w, i) => (w.trim() ? <span key={i} className="w" style={{ animationDelay: `${0.9 + word++ * gap}s` }}>{w}</span> : w));
  const cls = ['env', stage > 0 && 'cracked', stage > 1 && 'open', stage > 2 && 'rise'].filter(Boolean).join(' ');

  return (
    <section id="letter" className="letter-room">
      <AnimatePresence mode="wait">
        {stage < 4 ? (
          <motion.div key="env" className="text-center" exit={{ opacity: 0, y: 90, scale: 0.9 }}>
            <div className={cls} onClick={open}>
              <div className="env-back" />
              <div className="env-paper">{content.letterTitle}</div>
              <div className="env-front"><i className="l" /><i className="r" /><i className="b" /><span className="signature to">For {content.herName}</span></div>
              <div className="env-flap"><div className="face out" /><div className="face in" /></div>
              <span className="shards" aria-hidden>{Array.from({ length: 12 }, (_, i) => (
                <i key={i} style={{ '--x': `${Math.cos(i * 0.52) * (60 + (i % 3) * 28)}px`, '--y': `${Math.sin(i * 0.52) * (48 + (i % 4) * 20) + 24}px`, '--r': `${(i % 2 ? 1 : -1) * (90 + i * 23)}deg` } as CSSProperties} />
              ))}</span>
              <button className="seal" aria-label="সিল ভেঙে চিঠি খোলো"><Heart fill="currentColor" /></button>
            </div>
            <p className="script mb-4">There’s something I wrote for you…</p>
            <button className="btn" onClick={open} disabled={stage > 0}>Read My Letter</button>
          </motion.div>
        ) : (
          <motion.div key="letter" className="relative w-full max-w-[1100px] mx-auto" initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }}>
            <article className="letter">
              <motion.div className="panel top" style={{ originY: 1 }} initial={{ rotateX: -178 }} animate={{ rotateX: 0 }} transition={{ delay: 0.4, duration: 1 }}>
                <h2 className={tone(0)}>{ink(content.letterTitle)}</h2>
              </motion.div>
              <div className="panel mid">{groups.map((g, i) => {
                const base = 1 + groups.slice(0, i).flat().length;
                return <p key={i}>{g.map((s, j) => <span key={j} className={tone(base + j)}>{ink(s)}</span>)}</p>;
              })}</div>
              <motion.div className="panel bot" style={{ originY: 0 }} initial={{ rotateX: 178 }} animate={{ rotateX: 0 }} transition={{ delay: 1.1, duration: 1 }}>
                <p className={`script text-right ${tone(lines.length - 1)}`}>{ink(content.signature)} ♥</p>
              </motion.div>
            </article>
            <div className="text-center mt-5">
              {voice.playing && voice.progress >= 0 && voice.peaks.length > 0 && (
                <div className="wave" aria-hidden>{voice.peaks.map((v, i) => <i key={i} className={i / voice.peaks.length <= voice.progress ? 'on' : ''} style={{ height: `${15 + v * 85}%` }} />)}</div>
              )}
              <button className="btn" onClick={voice.playing ? voice.stop : voice.start}>{voice.playing ? 'পড়া থামাও' : 'চিঠিটা আবার শোনো'}</button>
            </div>
            <div className="floaters">
              {content.photos.map((p, i) => (
                <motion.figure key={p.src} className="float" style={{ '--x': `${spots[i % 5][0]}%`, '--y': `${spots[i % 5][1]}%` } as CSSProperties}
                  initial={{ opacity: 0, y: 90, scale: 0.4 }} animate={{ opacity: 1, y: 0, scale: 1, rotate: spots[i % 5][2] }} transition={{ delay: 2.4 + i * 0.55, duration: 1.1 }}>
                  <div className="bob" style={{ animationDelay: `${-i}s` }}><Photo {...p} /></div>
                </motion.figure>
              ))}
            </div>
            <motion.div className="text-center mt-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 5.5 }}>
              <button className="btn" onClick={() => scrollToId('memories')}>আমাদের স্মৃতিগুলো দেখো</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
