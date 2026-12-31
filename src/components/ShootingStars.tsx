import { useEffect, useRef, useState } from 'react';
import { content } from '../data/siteContent';

export default function ShootingStars({ calm }: { calm: boolean }) {
  const [star, setStar] = useState<{ id: number; top: number; left: number } | null>(null);
  const [wish, setWish] = useState('');
  const count = useRef(0);
  useEffect(() => {
    if (calm || !content.wishes.length) { setStar(null); return; }
    let timer = 0;
    const spawn = () => {
      if (!document.hidden) setStar({ id: Date.now(), top: 14 + Math.random() * 30, left: 55 + Math.random() * 35 });
      timer = window.setTimeout(spawn, 7000 + Math.random() * 5000);
    };
    timer = window.setTimeout(spawn, 4000);
    return () => clearTimeout(timer);
  }, [calm]);
  useEffect(() => {
    if (!wish) return;
    const t = setTimeout(() => setWish(''), 4500);
    return () => clearTimeout(t);
  }, [wish]);
  return (
    <>
      {star && (
        <button key={star.id} className="meteor" style={{ top: `${star.top}%`, left: `${star.left}%` }} aria-label={content.meteorLabel}
          onClick={() => { setWish(content.wishes[count.current++ % content.wishes.length]); setStar(null); }} onAnimationEnd={() => setStar(null)}><i /></button>
      )}
      {wish && <p className="wish" role="status">✨ {wish}</p>}
    </>
  );
}
