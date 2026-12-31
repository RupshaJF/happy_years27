import { useState, type FormEvent } from 'react';
import { motion } from 'motion/react';
import { Lock } from 'lucide-react';
import { content } from '../data/siteContent';

export const Particles = () => (
  <div className="particles" aria-hidden>
    {Array.from({ length: 36 }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, top: `${(i * 61) % 100}%`, animationDelay: `${-(i % 9)}s`, animationDuration: `${7 + (i % 6)}s` }} />)}
  </div>
);

export default function Gate({ onOpen }: { onOpen: () => void }) {
  const [value, setValue] = useState('');
  const [tries, setTries] = useState(0);
  const [ok, setOk] = useState(false);
  const check = (v: string) => {
    if (ok) return;
    if (v === content.password) { setOk(true); onOpen(); }
    else { setTries((t) => t + 1); setValue(''); }
  };
  const submit = (e: FormEvent) => { e.preventDefault(); check(value); };
  return (
    <main className="screen">
      <Particles />
      <motion.form className="card" onSubmit={submit} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.2 }}>
        <Lock className="mx-auto gold" />
        <p className="signature">For {content.herName}</p>
        <p>{content.gateNote}</p>
        <div className="pin">
          <div key={tries} className={tries ? 'boxes shake' : 'boxes'}>
          {[0, 1, 2, 3].map((i) => <span key={i} className={i < value.length ? 'full' : i === value.length ? 'next' : ''}>{i < value.length ? '●' : ''}</span>)}
          </div>
          <input type="password" inputMode="numeric" autoComplete="off" autoFocus maxLength={4} aria-label="গল্প শুরুর বছর" aria-invalid={tries > 0} value={value}
            onChange={(e) => { const v = e.target.value.replace(/\D/g, ''); setValue(v); if (v.length === 4) check(v); }} />
        </div>
        <button className="btn">Enter Our Little World</button>
        <p role="alert" className="error">{tries > 0 && !ok && content.gateError}</p>
        {tries >= 2 && content.gateHint && <p className="hint">{content.gateHint}</p>}
      </motion.form>
    </main>
  );
}
