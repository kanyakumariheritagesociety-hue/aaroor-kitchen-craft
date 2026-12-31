import { useEffect, useRef, useState } from "react";
import logo from "@/assets/loader-logo.webp";

interface LogoLoaderProps {
  id?: string;
  /** Short version shown between pages. */
  quick?: boolean;
}

const Chilli = () => (
  <>
    <path d="M7 8c-1 9 4 18 17 21-7-6-8-13-9-21-1-4-7-4-8 0z" fill="#c3261b" />
    <path d="M9 10c0 6 3 12 8 16" stroke="#ef7a5a" strokeWidth="1.300" fill="none" strokeLinecap="round" />
    <path d="M11 6c0-3 1-4 3-5" stroke="#4d7a2c" strokeWidth="2.200" fill="none" strokeLinecap="round" />
  </>
);
const Leaf = () => (
  <>
    <path d="M16 2c9 8 9 20 0 28-9-8-9-20 0-28z" fill="#4f7f2f" />
    <path d="M16 5v23M16 12l4-3M16 12l-4-3M16 19l5-4M16 19l-5-4" stroke="#a9cc7c" strokeWidth="1" fill="none" strokeLinecap="round" />
  </>
);
const Anise = () => (
  <>
    {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
      <g key={a} transform={`rotate(${a} 16 16)`}>
        <path d="M16 16c-3.500-4-3-9 0-14 3 5 3.500 10 0 14z" fill="#7a431c" />
        <ellipse cx="16" cy="8.500" rx="1.100" ry="2" fill="#c98a3f" />
      </g>
    ))}
    <circle cx="16" cy="16" r="2" fill="#4e280f" />
  </>
);
const Pepper = () => (
  <>
    <circle cx="11" cy="13" r="6" fill="#2f211a" />
    <circle cx="21" cy="20" r="5" fill="#46322a" />
    <circle cx="9" cy="11" r="1.500" fill="#8d7463" />
    <circle cx="19.500" cy="18.500" r="1.200" fill="#a08877" />
  </>
);
const SPICES = [Anise, Leaf, Chilli, Pepper, Anise, Leaf, Chilli, Pepper];

/** Brand loading screen: the logo tilts toward the pointer, and a tap scatters the spices round it. */
const LogoLoader = ({ id, quick }: LogoLoaderProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const timer = useRef<number>();
  const [pct, setPct] = useState(0);

  // Between pages the count runs with the ring; on the homepage the 3D stage reports real progress.
  useEffect(() => {
    if (!quick) return;
    const t0 = performance.now();
    let raf = requestAnimationFrame(function tick(t) {
      const k = Math.min(1, Math.max(0, (t - t0) / 600));
      setPct(Math.round(100 * k * (2 - k)));
      if (k < 1) raf = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(raf);
  }, [quick]);

  const tilt = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--ty", `${((e.clientX / window.innerWidth) * 2 - 1) * 20}deg`);
    el.style.setProperty("--tx", `${(1 - (e.clientY / window.innerHeight) * 2) * 16}deg`);
  };
  const pop = () => {
    ref.current?.classList.add("pop");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => ref.current?.classList.remove("pop"), 420);
  };

  return (
    <div id={id} ref={ref} className={`logo-loader${quick ? " ld-quick" : ""}`} role="status" aria-label="Loading Aaroor Granmaas" onPointerMove={tilt} onPointerDown={pop}>
      <div className="ld-core" aria-hidden="true">
        <div className="ld-badge">
          <svg className="ld-ring" viewBox="0 0 100 100">
            <defs>
              <linearGradient id="ldGold" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#f0cd7c" />
                <stop offset="1" stopColor="#a86e18" />
              </linearGradient>
            </defs>
            <circle className="trk" cx="50" cy="50" r="40" />
            <circle className="dots" cx="50" cy="50" r="36.500" pathLength={100} />
            <circle className="bar" cx="50" cy="50" r="40" pathLength={100} />
          </svg>
          <div className="ld-orbit">
            {SPICES.map((Spice, i) => (
              <svg key={i} viewBox="0 0 32 32" style={{ "--a": `${i * 45}deg`, "--s": `${i * 67}deg`, "--r": "-450%" } as React.CSSProperties}>
                <Spice />
              </svg>
            ))}
          </div>
          <div className="ld-steam">
            {[0, 1, 2].map((i) => (
              <b key={i} style={{ "--i": i } as React.CSSProperties} />
            ))}
          </div>
          <div className="ld-tilt">
            <img src={logo} alt="" width={480} height={480} />
          </div>
        </div>
        <div className="ld-pct">{quick ? `${pct}%` : "6%"}</div>
      </div>
    </div>
  );
};

export default LogoLoader;
