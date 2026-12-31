import Moon from '../components/Moon';
import { content } from '../data/siteContent';

type Props = { left: number; state: string; phase: number; onReplay: () => void };

export default function Countdown({ left, state, phase, onReplay }: Props) {
  const units = ([['Days', Math.floor(left / 86400)], ['Hours', Math.floor(left / 3600) % 24], ['Minutes', Math.floor(left / 60) % 60], ['Seconds', left % 60]] as const)
    .filter(([label, v]) => label !== 'Days' || v > 0);
  return (
    <section id="countdown" className="block text-center">
      <Moon phase={state === 'after' ? 1 : phase} />
      {state === 'after' ? <>
        <h2>A new chapter has begun. Happy New Year 2027, {content.herName}!</h2>
        {content.midnightLetter.length > 0 && (
          <details id="secret">
            <summary className="btn">{content.midnightLetterLabel}</summary>
            <div>{content.midnightLetter.map((p, i) => <p key={i}>{p}</p>)}</div>
          </details>
        )}
        <button className="btn" onClick={onReplay}>{content.replayLabel}</button>
      </> : <>
        <h2>Until our new year begins</h2>
        <div className="clock" style={{ gridTemplateColumns: `repeat(${units.length},1fr)` }}>
          {units.map(([label, v]) => <div key={label}><b><span key={v}>{String(v).padStart(2, '0')}</span></b>{label}</div>)}
        </div>
      </>}
    </section>
  );
}
