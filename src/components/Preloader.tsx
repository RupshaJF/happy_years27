import { useEffect, useState } from 'react';
import { content } from '../data/siteContent';

// ছবি, অডিও, ফন্ট লোডের আসল অগ্রগতি; ফাইল না থাকলে বা নেট ধীর হলেও আটকায় না
export default function Preloader({ onDone }: { onDone: () => void }) {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    let alive = true, count = 0, ended = false;
    const finish = () => { if (alive && !ended) { ended = true; onDone(); } };
    const jobs: Promise<unknown>[] = [
      ...content.photos.map((p) => new Promise((r) => { const i = new Image(); i.onload = i.onerror = r; i.src = p.src; })),
      ...['audio/background.mp3', content.letterAudio].map((src) => fetch(src).then((r) => r.blob())),
      document.fonts.ready,
    ];
    jobs.forEach((job) => job.catch(() => {}).then(() => {
      if (!alive) return;
      setProgress(++count / jobs.length);
      if (count === jobs.length) setTimeout(finish, 350);
    }));
    const limit = setTimeout(finish, 6000);
    return () => { alive = false; clearTimeout(limit); };
  }, []);
  return (
    <div className="preload" role="progressbar" aria-valuenow={Math.round(progress * 100)} aria-label={content.loadingLabel}>
      <div className="pre-moon"><i style={{ transform: `translateX(${(progress - 1) * 100}%)` }} /></div>
      <p>{content.loadingLabel}</p>
    </div>
  );
}
