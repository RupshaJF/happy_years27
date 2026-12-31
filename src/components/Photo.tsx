import { useState } from 'react';

// ছবির ফাইল না থাকলে ভাঙা আইকনের বদলে একটা চাঁদ দেখায়
export default function Photo({ src, alt }: { src: string; alt: string }) {
  const [missing, setMissing] = useState(false);
  if (missing) {
    return <span role="img" aria-label={alt} className="grid aspect-[4/5] max-h-[62svh] w-full place-items-center bg-[#262033] text-4xl">🌙</span>;
  }
  return <img src={src} alt={alt} decoding="async" draggable={false} onError={() => setMissing(true)} />;
}
