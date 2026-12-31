import { useCallback, useEffect, useRef, useState } from 'react';

// আগে নিজের রেকর্ডিং বাজে; ফাইল না থাকলে ফোনের ভয়েস পড়ে
export function useNarration(lines: string[], src: string, duck: (on: boolean) => void, cues: number[] = []) {
  const [line, setLine] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [noVoice, setNoVoice] = useState(false);
  const [progress, setProgress] = useState(-1); // শুধু রেকর্ডিং বাজলে ০ থেকে ১
  const [peaks, setPeaks] = useState<number[]>([]);
  const drawn = useRef(false);
  const audio = useRef<HTMLAudioElement | null>(null);
  const spoken = useRef<SpeechSynthesisUtterance | null>(null); // Chrome-এ onend হারানো ঠেকায়
  const job = useRef(0);
  const player = () => (audio.current ??= new Audio(src));
  const halt = useCallback(() => { job.current++; audio.current?.pause(); window.speechSynthesis?.cancel(); duck(false); }, [duck]);
  useEffect(() => halt, [halt]);

  // waveform আলাদা কপি থেকে তৈরি হয়, প্লেয়ারকে ছোঁয় না; ব্যর্থ হলেও শব্দ চলতে থাকে
  const draw = () => {
    if (drawn.current) return;
    drawn.current = true;
    fetch(src).then((r) => r.arrayBuffer()).then((b) => new OfflineAudioContext(1, 1, 44100).decodeAudioData(b)).then((sound) => {
      const data = sound.getChannelData(0), size = Math.floor(data.length / 40);
      const raw = Array.from({ length: 40 }, (_, i) => { let max = 0; for (let j = i * size; j < (i + 1) * size; j += 50) max = Math.max(max, Math.abs(data[j])); return max; });
      const high = Math.max(...raw) || 1;
      setPeaks(raw.map((v) => v / high));
    }).catch(() => {});
  };

  const finish = (id: number) => { if (id !== job.current) return; setLine(lines.length); setPlaying(false); duck(false); };
  const speak = (i: number, id: number) => {
    if (id !== job.current) return;
    if (i >= lines.length) return finish(id);
    setLine(i);
    const text = lines[i], code = /[\u0980-\u09FF]/.test(text) ? 'bn' : 'en';
    // ভয়েস না থাকলে কোনো লাইন ঝাপসা না করে চুপচাপ থেমে যায়
    const skip = () => { if (id !== job.current) return; halt(); setNoVoice(true); setPlaying(false); setLine(-1); };
    const synth = window.speechSynthesis;
    if (!synth) return skip();
    const voices = synth.getVoices(), voice = voices.find((v) => v.lang.toLowerCase().startsWith(code));
    if (voices.length && !voice) return skip();
    const u = (spoken.current = new SpeechSynthesisUtterance(text));
    u.lang = code === 'bn' ? 'bn-BD' : 'en-US'; u.rate = 0.88;
    if (voice) u.voice = voice;
    const watch = setTimeout(skip, 3000);
    u.onstart = () => clearTimeout(watch);
    u.onend = () => { clearTimeout(watch); speak(i + 1, id); };
    u.onerror = (e) => { clearTimeout(watch); if (e.error !== 'interrupted' && e.error !== 'canceled') skip(); };
    synth.speak(u);
  };
  const start = () => {
    halt();
    const id = job.current, a = player(), total = lines.join('').length;
    setPlaying(true); setLine(0); setProgress(-1); duck(true);
    a.ontimeupdate = () => {
      if (!a.duration || id !== job.current) return;
      setProgress(a.currentTime / a.duration);
      // letterCues ঠিকঠাক থাকলে নিখুঁত highlight, না থাকলে আন্দাজ
      if (cues.length === lines.length) return setLine(Math.max(0, cues.filter((c) => c <= a.currentTime).length - 1));
      let sum = 0;
      setLine(lines.findIndex((l) => (sum += l.length) >= (a.currentTime / a.duration) * total));
    };
    a.onended = () => finish(id);
    a.currentTime = 0;
    a.play().then(draw, () => speak(0, id));
  };
  const stop = () => { halt(); setPlaying(false); setLine(-1); setProgress(-1); };
  // মোবাইলে শব্দ চালুর অনুমতি ট্যাপের মুহূর্তেই নিতে হয়
  const unlock = () => {
    const a = player(); a.play().catch(() => {}); a.pause();
    window.speechSynthesis?.speak(new SpeechSynthesisUtterance(' '));
  };
  return { line, playing, noVoice, progress, peaks, start, stop, unlock };
}
