import { useEffect, useRef } from 'react';

const moods: Record<string, number[]> = {
  dusk: [0.07, 0.06, 0.16, 0.3, 0.16, 0.26], // গোধূলি
  night: [0.03, 0.04, 0.08, 0.07, 0.08, 0.16], // গভীর রাত
  gold: [0.05, 0.05, 0.12, 0.25, 0.18, 0.09], // সোনালি মধ্যরাত
};
const moodOf = (s: string) => moods[s === 'home' ? 'dusk' : s === 'letter' || s === 'memories' ? 'night' : 'gold'];
const vertex = 'attribute vec2 position; void main(){ gl_Position = vec4(position, 0.0, 1.0); }';
const fragment = `precision highp float;
uniform float uTime; uniform vec2 uRes, uShift; uniform vec3 uTop, uBottom;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
void main(){
  vec2 uv = gl_FragCoord.xy / uRes, p = gl_FragCoord.xy / uRes.y;
  vec3 c = mix(uBottom, uTop, uv.y);
  vec2 q = p * 2.6 + uShift * 0.6 + vec2(uTime * 0.012, 0.0);
  float neb = 0.5*n(q) + 0.25*n(q*2.0) + 0.125*n(q*4.0) + 0.06*n(q*8.0);
  c += vec3(0.11, 0.055, 0.1) * smoothstep(0.42, 0.8, neb);
  for (int l = 0; l < 2; l++) {
    float size = l == 0 ? 30.0 : 60.0;
    vec2 g = (p + uShift * (l == 0 ? 1.0 : 0.5)) * size, id = floor(g);
    float r = h(id + float(l) * 17.0);
    if (r > 0.92) {
      vec2 off = vec2(h(id + 3.0), h(id + 7.0)) - 0.5;
      float tw = 0.55 + 0.45 * sin(uTime * (1.0 + r * 2.0) + r * 40.0);
      c += vec3(1.0, 0.92, 0.75) * smoothstep(0.08, 0.0, length(fract(g) - 0.5 - off * 0.6)) * tw;
    }
  }
  gl_FragColor = vec4(c, 1.0);
}`;

export default function Sky({ section, paused, onReady }: { section: string; paused: boolean; onReady: (ok: boolean) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const live = useRef({ section, paused });
  live.current = { section, paused };

  useEffect(() => {
    const probe = document.createElement('canvas');
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !(probe.getContext('webgl2') || probe.getContext('webgl'))) return;
    let dead = false, raf = 0, clean = () => {};
    import('ogl').then(({ Renderer, Program, Mesh, Triangle }) => {
      if (dead || !box.current) return;
      const weak = (navigator.hardwareConcurrency || 4) <= 4;
      const renderer = new Renderer({ dpr: Math.min(devicePixelRatio || 1, weak ? 1 : 1.5), antialias: false });
      const gl = renderer.gl;
      const colors = [...moodOf(live.current.section)];
      const uniforms = { uTime: { value: 0 }, uRes: { value: [1, 1] }, uShift: { value: [0, 0] }, uTop: { value: colors.slice(0, 3) }, uBottom: { value: colors.slice(3) } };
      const program = new Program(gl, { vertex, fragment, uniforms });
      if (!gl.getProgramParameter(program.program, gl.LINK_STATUS)) return; // ব্যর্থ হলে CSS কণাই থাকবে
      const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });
      const size = () => { renderer.setSize(innerWidth, innerHeight); uniforms.uRes.value = [gl.canvas.width, gl.canvas.height]; };
      size();
      box.current.appendChild(gl.canvas);
      addEventListener('resize', size);

      // ফোন কাত করলে আকাশ হালকা নড়বে; iOS-এ অনুমতি ট্যাপ থেকেই চাইতে হয়
      const goal = [0, 0];
      const tilt = (e: DeviceOrientationEvent) => {
        goal[0] = Math.max(-30, Math.min(30, e.gamma || 0)) / 900;
        goal[1] = Math.max(-30, Math.min(30, (e.beta || 45) - 45)) / 900;
      };
      const Orientation = window.DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> } | undefined;
      const ask = () => { Orientation?.requestPermission?.().then((s) => { if (s === 'granted') addEventListener('deviceorientation', tilt); }).catch(() => {}); };
      if (Orientation?.requestPermission) addEventListener('click', ask, { once: true });
      else addEventListener('deviceorientation', tilt);

      let last = 0;
      const frame = (now: number) => {
        raf = requestAnimationFrame(frame);
        const dt = Math.min(0.05, (now - (last || now)) / 1000);
        last = now;
        if (live.current.paused || document.hidden) return;
        uniforms.uTime.value += dt * (live.current.section === 'letter' ? 0.15 : 1); // চিঠির সময় শান্ত
        const target = moodOf(live.current.section);
        colors.forEach((v, i) => { colors[i] = v + (target[i] - v) * 0.03; });
        uniforms.uTop.value = colors.slice(0, 3);
        uniforms.uBottom.value = colors.slice(3);
        uniforms.uShift.value = uniforms.uShift.value.map((v, i) => v + (goal[i] - v) * 0.05);
        renderer.render({ scene: mesh });
      };
      raf = requestAnimationFrame(frame);
      onReady(true);
      clean = () => {
        removeEventListener('resize', size);
        removeEventListener('click', ask);
        removeEventListener('deviceorientation', tilt);
        gl.canvas.remove();
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      };
    }).catch(() => {});
    return () => { dead = true; cancelAnimationFrame(raf); clean(); onReady(false); };
  }, []);

  return <div ref={box} className="sky" aria-hidden />;
}
