import { useCallback, useEffect, useRef, useState,  } from 'react';
import { MotionConfig } from 'motion/react';
import Sky from './components/Sky';
import ShootingStars from './components/ShootingStars';
import Moon from './components/Moon';
import { scrollToId, useActiveSection, useButtonFx, useChapters, useSmoothScroll } from './hooks/useMotionFx';
import { ChevronLeft, ChevronRight, Gift, Heart, Music, Pause, Smile, Sparkles, Sun, X } from 'lucide-react';
import { content } from './data/siteContent';
import Envelope from './components/Envelope';
import Fireworks from './components/FireworksCanvas';
import Photo from './components/Photo';
import { Petals, useTapHearts } from './components/Effects';
import Intro from './components/Intro';
import Preloader from './components/Preloader';
import Gate, { Particles } from './sections/Gate';
import Countdown from './sections/Countdown';
import Midnight from './sections/Midnight';
import { useMidnight } from './hooks/useMidnight';

const test = new URLSearchParams(location.search).get('test') === 'midnight';
function useAudio(src: string) {
  const audio = useRef<HTMLAudioElement | null>(null);
  const [state, setState] = useState<'off' | 'on' | 'missing'>('off');
  useEffect(() => {
    const a = new Audio(src);
    a.loop = true; a.volume = 0.6;
    a.onplay = () => setState('on');
    a.onpause = () => setState((s) => (s === 'missing' ? s : 'off'));
    a.onerror = () => setState('missing');
    audio.current = a;
    return () => { a.onpause = a.onerror = null; a.pause(); };
  }, [src]);
  const play = () => { audio.current?.play().catch(() => setState('off')); };
  const toggle = () => { if (audio.current?.paused) play(); else audio.current?.pause(); };
  const resume = useRef(false);
  const duck = useCallback((on: boolean) => {
    const a = audio.current;
    if (!a) return;
    a.volume = on ? 0.12 : 0.6;
    if (on && !a.paused && a.volume > 0.5) { resume.current = true; a.pause(); } // iPhone ভলিউম কমাতে দেয় না
    if (!on && resume.current) { resume.current = false; a.play().catch(() => {}); }
  }, []);
  const loud = useCallback(() => {
    const a = audio.current;
    if (!a) return;
    resume.current = false; a.volume = 1; a.play().catch(() => {});
  }, []);
  return { state, play, toggle, duck, loud };
}

function Hero() {
  return (
    <header id="home" className="screen hero">
      <Particles />
      <div className="relative">
        <div className="moon" />
        <div><svg className="written" viewBox="0 0 640 190" role="img" aria-label={content.herName}><text x="320" y="130" textAnchor="middle">{content.herName}</text></svg></div>
        <h1>{content.heading}</h1>
        {content.heroLines.map((l) => <p key={l} className="script">{l}</p>)}
        <div className="cta mt-8"><button className="btn" onClick={() => scrollToId('letter')}>Discover Your Surprise</button></div>
      </div>
    </header>
  );
}

function Memories() {
  const [index, setIndex] = useState(0);
  const box = useRef<HTMLDialogElement>(null);
  const touch = useRef(0);
  const n = content.photos.length, current = content.photos[index];
  const step = (d: number) => setIndex((i) => (i + d + n) % n);
  return (
    <section id="memories" className="block">
      <h2>Our Beautiful Little Memories</h2>
      <div className="gallery">
        {content.photos.map((p, i) => (
          <div key={p.src}>
            <button className="polaroid" onClick={() => { setIndex(i); box.current?.showModal(); }}>
              <span className="frame"><Photo {...p} /></span><span className="script">{p.caption}</span>
            </button>
          </div>
        ))}
      </div>
      <dialog ref={box} aria-label="ছবি"
        onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}
        onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => { const dx = e.changedTouches[0].clientX - touch.current; if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1); }}
        onKeyDown={(e) => { if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); }}>
        <button className="icon close" aria-label="বন্ধ করো" onClick={() => box.current?.close()}><X /></button>
        <Photo key={current.src} {...current} />
        <p className="script">{current.caption} {current.date}</p>
        <div className="flex justify-center gap-6">
          <button className="icon" aria-label="আগের ছবি" onClick={() => step(-1)}><ChevronLeft /></button>
          <button className="icon" aria-label="পরের ছবি" onClick={() => step(1)}><ChevronRight /></button>
        </div>
      </dialog>
    </section>
  );
}

const icons = [Smile, Heart, Sun, Sparkles, Gift];
function Reasons() {
  return (
    <section id="reasons" className="block">
      <h2>Little Things That Make You Special</h2>
      <div className="reasons">
        {content.reasons.map(([title, text], i) => {
          const Icon = icons[i % icons.length];
          return <div key={title}><div className="reason"><Icon className="gold shrink-0" /><div><h3>{title}</h3><p>{text}</p></div></div></div>;
        })}
      </div>
    </section>
  );
}

export default function App() {
  const [unlocked, setUnlocked] = useState(() => { if (test) return true; try { return sessionStorage.getItem('unlocked') === '1'; } catch { return false; } });
  const [run, setRun] = useState(0);
  const [intro, setIntro] = useState(!test);
  const [loaded, setLoaded] = useState(false);
  const [flood, setFlood] = useState(false);
  useTapHearts();
  const music = useAudio('audio/background.mp3');
  const active = loaded && !intro && unlocked && !flood; // Gate পার হওয়ার আগে কিছু আসবে না
  const night = useMidnight(active, test);
  const [seen, setSeen] = useState(() => { if (test) return false; try { return sessionStorage.getItem('celebrated') === '1'; } catch { return false; } });
  const [replay, setReplay] = useState(0);
  const party = active && (night.state === 'last10' || (night.state === 'after' && !seen) || replay > 0);
  useEffect(() => {
    if (!party) return;
    if (night.state === 'last10') music.duck(true); else music.loud();
  }, [party, night.state, replay]);
  const shown = loaded && !intro && unlocked;
  const site = useRef<HTMLDivElement>(null);
  const [hasSky, setSky] = useState(false);
  const [moonPhase, setMoonPhase] = useState(0.08);
  useEffect(() => { // চাঁদের কলা = কতটা স্ক্রল হলো
    if (!shown) return;
    const update = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      setMoonPhase(Math.round((0.08 + 0.87 * (max > 0 ? Math.min(1, scrollY / max) : 0)) * 50) / 50);
    };
    update();
    addEventListener('scroll', update, { passive: true });
    return () => removeEventListener('scroll', update);
  }, [shown]);
  useSmoothScroll(shown);
  useChapters(site, shown);
  useButtonFx();
  const section = useActiveSection(shown);
  const endParty = () => {
    setSeen(true); setReplay(0); music.duck(false);
    if (!test) try { sessionStorage.setItem('celebrated', '1'); } catch { /* storage বন্ধ */ }
  };
  const replayNow = () => setReplay((r) => r + 1);
  const openSecret = () => {
    endParty();
    setTimeout(() => {
      const d = document.getElementById('secret') as HTMLDetailsElement | null;
      if (d) { d.open = true; scrollToId('secret'); }
    }, 80);
  };
  const unlock = () => { try { sessionStorage.setItem('unlocked', '1'); } catch { /* storage বন্ধ থাকলেও চলবে */ } music.play(); setFlood(true);
    setTimeout(() => { setUnlocked(true); scrollTo(0, 0); }, 800);
    setTimeout(() => setFlood(false), 1700);
  };
  return (
    <MotionConfig reducedMotion="user">
      {!loaded ? <Preloader onDone={() => setLoaded(true)} /> : intro ? <Intro onDone={() => setIntro(false)} /> : !unlocked ? <Gate onOpen={unlock} /> : <div key={run} ref={site} className={hasSky ? 'has-sky' : ''}>
        <Petals />
        <Sky section={section} paused={party} onReady={setSky} />
        <ShootingStars calm={party || section === 'letter'} />
        <div className="companion"><Moon phase={night.state === 'after' ? 1 : moonPhase} size={34} /></div>
        <nav>{[['letter', 'চিঠি'], ['memories', 'স্মৃতি'], ['countdown', 'সময়'], ['finale', 'শেষ চমক']].map(([id, label]) => <button key={id} className={section === id ? 'on' : ''} aria-current={section === id || undefined} onClick={() => scrollToId(id)}>{label}</button>)}</nav>
        <Hero /><Envelope duck={music.duck} /><Memories /><Countdown {...night} onReplay={replayNow} /><Reasons />
        <section id="finale" className="screen finale">
          <Fireworks />
          <i className="curtain l" aria-hidden /><i className="curtain r" aria-hidden />
          <div className="final-text">
            <div>
              <p className="signature gold-name">{content.herName}</p>
              <h2 className="huge">{content.heading}</h2>
              <p className="script">{content.finalWish}</p>
              <p>{content.finalNote}</p>
              <p className="hint">আকাশে ছোঁয়া দাও, একটা হৃদয় ফুটবে</p>
              <button className="btn" onClick={() => { scrollTo(0, 0); setRun(run + 1); setIntro(true); }}>Experience It Again</button>
            </div>
          </div>
        </section>
      </div>}
      {party && <Midnight key={replay} left={night.left} onClose={endParty} onReplay={replayNow} onLetter={openSecret} />}
      {flood && <div className="flood" aria-hidden />}
      {unlocked && !intro && music.state === 'off' && <span className="music-hint">{content.musicHint}</span>}
      <button className={`music ${music.state}`} onClick={music.toggle} disabled={music.state === 'missing'} aria-pressed={music.state === 'on'}
        aria-label={music.state === 'missing' ? 'গানের ফাইল নেই' : 'গান চালু বা বন্ধ করো'}>
        {music.state === 'on' ? <><Pause size={18} /><span className="eq"><i /><i /><i /></span></> : <Music size={18} />}
      </button>
    </MotionConfig>
  );
}
