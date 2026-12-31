// phase: 0 = অমাবস্যা, 1 = পূর্ণিমা
export default function Moon({ phase, size = 110 }: { phase: number; size?: number }) {
  return (
    <svg className="moon-svg" viewBox="0 0 100 100" width={size} height={size} aria-hidden>
      <circle cx="50" cy="50" r="48" fill="#262033" />
      <path d={`M50 2A48 48 0 0 1 50 98A${Math.abs(1 - 2 * phase) * 48} 48 0 0 ${phase > 0.5 ? 1 : 0} 50 2Z`} fill="#f6e3ae" />
    </svg>
  );
}
