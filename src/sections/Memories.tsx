import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react';
import { ChevronLeft, ChevronRight, Clapperboard, X } from 'lucide-react';
import { content } from '../data/siteContent';
import Photo from '../components/Photo';

type Shot = (typeof content.photos)[number];
const ease: [number, number, number, number] = [0.16, 1, 0.3, 1];
const spots = [[2, 40, -7], [35, 0, 4], [69, 60, -3], [17, 340, 6], [53, 360, -5]]; // বাম %, ওপর px, কোণ
const tilts = [-1, 4, -5, 3, -3];
const wide = '(min-width: 768px) and (hover: hover)';

type CardProps = { p: Shot; depth: number; flipped: boolean; onNext: () => void; onFlip: () => void; onZoom: (from: Element) => void };

// গাদার একটা polaroid: ছুড়লে পেছনে যায়, তারিখ বা নোট থাকলে ছুঁলে উল্টায়
function PileCard({ p, depth, flipped, onNext, onFlip, onZoom }: CardProps) {
  const x = useMotionValue(0);
  const turn = useTransform(x, [-220, 220], [-14, 14]);
  const down = useRef(0);
  const top = depth === 0;
  const hasBack = Boolean(p.date || p.note);
  return (
    <motion.div initial={false} animate={{ y: depth * 10, scale: 1 - depth * 0.035, rotate: tilts[depth % 5] }} transition={{ duration: 0.6, ease }}>
      <motion.div className="drag" style={{ x, rotate: turn }} drag={top ? 'x' : false} dragMomentum={false}
        onPointerDown={(e) => { down.current = e.clientX; }}
        onDragEnd={(_, info) => {
          if (Math.abs(info.offset.x) < 80 && Math.abs(info.velocity.x) < 500) { animate(x, 0, { type: 'spring', stiffness: 420, damping: 32 }); return; }
          animate(x, Math.sign(info.offset.x || info.velocity.x) * 340, { duration: 0.22 }).then(() => { onNext(); animate(x, 0, { duration: 0.5, ease }); });
        }}>
        <div className={flipped ? 'flip on' : 'flip'}>
          <button className="polaroid" tabIndex={top && !flipped ? 0 : -1} aria-hidden={!top || undefined}
            onClick={(e) => {
              if (e.detail && Math.abs(e.clientX - down.current) > 8) return; // টানা, ছোঁয়া নয়
              if (hasBack) onFlip(); else onZoom(e.currentTarget);
            }}>
            <span className="frame"><Photo {...p} /></span><span className="script">{p.caption}</span>
          </button>
          {hasBack && (
            <div className="polaroid back" onClick={onFlip}>
              {p.date && <p className="day">{p.date}</p>}
              {p.note && <p className="script">{p.note}</p>}
              <button className="btn" tabIndex={flipped ? 0 : -1} onClick={(e) => { e.stopPropagation(); onZoom(e.currentTarget.parentElement!); }}>{content.zoomLabel}</button>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function Memories({ onCinema }: { onCinema: () => void }) {
  const shots = content.photos, n = shots.length;
  const [isWide, setWide] = useState(() => matchMedia(wide).matches);
  const [order, setOrder] = useState(() => shots.map((_, i) => i));
  const [flipped, setFlipped] = useState(-1);
  const [z, setZ] = useState(() => shots.map((_, i) => i + 1));
  const [index, setIndex] = useState(0);
  const [scene, setScene] = useState(-1);
  const board = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDialogElement>(null);
  const film = useRef<HTMLDialogElement>(null);
  const hero = useRef<HTMLDivElement>(null);
  const down = useRef({ x: 0, y: 0 });
  const touch = useRef(0);
  const reduced = useReducedMotion();
  const current = shots[index];

  useEffect(() => {
    const media = matchMedia(wide), change = () => setWide(media.matches);
    media.addEventListener('change', change);
    return () => media.removeEventListener('change', change);
  }, []);
  useEffect(() => {
    if (scene < 0) return;
    const t = setTimeout(() => setScene((scene + 1) % n), 5000);
    return () => clearTimeout(t);
  }, [scene, n]);

  const step = (d: number) => setIndex((i) => (i + d + n) % n);
  const shuffle = (d: number) => {
    setFlipped(-1);
    setOrder((o) => (d > 0 ? [...o.slice(1), o[0]] : [o[n - 1], ...o.slice(0, -1)]));
  };
  // ছবিটা নিজের জায়গা থেকে বড় হয়ে খোলে
  const zoom = (i: number, source: Element) => {
    const a = source.getBoundingClientRect();
    flushSync(() => setIndex(i));
    box.current?.showModal();
    const node = hero.current;
    if (!node || reduced) return;
    const b = node.getBoundingClientRect();
    node.animate([
      { transform: `translate(${a.x + a.width / 2 - b.x - b.width / 2}px, ${a.y + a.height / 2 - b.y - b.height / 2}px) scale(${a.width / b.width})` },
      { transform: 'none' },
    ], { duration: 600, easing: 'cubic-bezier(.16,1,.3,1)' });
  };
  const roll = () => { onCinema(); setScene(0); film.current?.showModal(); };

  return (
    <section id="memories" className="block">
      <h2>Our Beautiful Little Memories</h2>
      {isWide ? (
        <div className="gallery board" ref={board}>
          {shots.map((p, i) => {
            const [left, top, tilt] = spots[i % spots.length];
            return (
              <div key={p.src} style={{ left: `${left}%`, top, zIndex: z[i] }}>
                <motion.div className="drag" drag dragConstraints={board} dragElastic={0.12}
                  initial={{ rotate: tilt }} animate={{ rotate: tilt }} whileHover={{ scale: 1.03 }} whileDrag={{ scale: 1.07, rotate: 0 }}
                  onPointerDown={(e) => {
                    down.current = { x: e.clientX, y: e.clientY };
                    setZ((v) => v.map((o, k) => (k === i ? Math.max(...v) + 1 : o)));
                  }}>
                  <button className="polaroid" onClick={(e) => { if (!e.detail || Math.hypot(e.clientX - down.current.x, e.clientY - down.current.y) < 8) zoom(i, e.currentTarget); }}>
                    <span className="frame"><Photo {...p} /></span><span className="script">{p.caption}</span>
                  </button>
                </motion.div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="gallery stack" onKeyDown={(e) => { if (e.key === 'ArrowLeft') shuffle(-1); if (e.key === 'ArrowRight') shuffle(1); }}>
          {shots.map((p, i) => {
            const depth = order.indexOf(i);
            return (
              <div key={p.src} className={depth ? '' : 'top'} style={{ zIndex: n - depth }}>
                <PileCard p={p} depth={depth} flipped={flipped === i} onNext={() => shuffle(1)}
                  onFlip={() => setFlipped((f) => (f === i ? -1 : i))} onZoom={(el) => zoom(i, el)} />
              </div>
            );
          })}
        </div>
      )}
      <p className="hint text-center">{isWide ? content.boardHint : content.stackHint}</p>
      <div className="flex justify-center items-center gap-2 mt-4">
        {!isWide && <button className="icon shrink-0" aria-label="আগের ছবি" onClick={() => shuffle(-1)}><ChevronLeft /></button>}
        <button className="btn reel" onClick={roll}><Clapperboard size={18} />{content.cinemaLabel}</button>
        {!isWide && <button className="icon shrink-0" aria-label="পরের ছবি" onClick={() => shuffle(1)}><ChevronRight /></button>}
      </div>

      <dialog ref={box} className="lightbox" aria-label="ছবি"
        onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}
        onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => { const dx = e.changedTouches[0].clientX - touch.current; if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1); }}
        onKeyDown={(e) => { if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); }}>
        <button className="icon close" aria-label="বন্ধ করো" onClick={() => box.current?.close()}><X /></button>
        <div ref={hero} className="zoom"><Photo key={current.src} {...current} /></div>
        <p className="script">{current.caption} {current.date}</p>
        {current.note && <p>{current.note}</p>}
        <div className="flex justify-center gap-6">
          <button className="icon" aria-label="আগের ছবি" onClick={() => step(-1)}><ChevronLeft /></button>
          <button className="icon" aria-label="পরের ছবি" onClick={() => step(1)}><ChevronRight /></button>
        </div>
      </dialog>

      <dialog ref={film} className="cinema" aria-label={content.cinemaLabel} onClose={() => setScene(-1)}>
        <button className="icon sound" aria-label="বন্ধ করো" onClick={() => film.current?.close()}><X /></button>
        <AnimatePresence>
          {scene >= 0 && (
            <motion.figure key={scene} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.2 }}
              onClick={() => setScene((scene + 1) % n)}>
              <div className={`kb kb${scene % 3}`}><Photo {...shots[scene]} /></div>
              <figcaption>
                <span className="script">{shots[scene].caption}</span>
                {shots[scene].date && <small>{shots[scene].date}</small>}
                {shots[scene].note && <p>{shots[scene].note}</p>}
              </figcaption>
            </motion.figure>
          )}
        </AnimatePresence>
      </dialog>
    </section>
  );
}
