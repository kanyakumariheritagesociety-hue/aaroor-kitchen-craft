import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Maximize, Pause, Pencil, Play, Plus, RotateCcw, SlidersHorizontal, Trash2, Volume2, VolumeX, X } from "lucide-react";
import { BRAND, CERTIFICATIONS } from "@/data/brand";
import { FLAVOURS, START_INDEX } from "@/data/products";
import { SCENE_NAMES, SLIDES, type Slide } from "@/data/presentation";
import { englishVoices, hasRecordings, hush, onVoices, readingTime, recordingFor, sentences, speak } from "@/lib/narrator";

const STORE = "granmaas-presentation-v1";
const RECORDED = "recorded";

type EditSlide = Slide & { on: boolean };
interface Settings {
  slides: EditSlide[];
  voice: string;
  speed: number;
  sound: boolean;
  captions: boolean;
  loop: boolean;
  tall: boolean;
  sauce: string;
}
interface Stage {
  S: { ready: boolean };
  startShowcase: () => void;
  stopShowcase: () => void;
  director: { show: (scene: number, sauce: number) => void };
}

const original = (): Settings => ({
  slides: SLIDES.map((s) => ({ ...s, on: true })),
  voice: "",
  speed: 1,
  sound: true,
  captions: true,
  loop: false,
  tall: false,
  sauce: FLAVOURS[START_INDEX].id,
});

const load = (): Settings => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE) || "null");
    if (saved && Array.isArray(saved.slides) && saved.slides.length) return { ...original(), ...saved };
  } catch {
    /* use the original */
  }
  return original();
};

const stage = () => window.__lab as unknown as Stage | undefined;

const PresentationPlayer = () => {
  const { hash, key } = useLocation();
  const navigate = useNavigate();
  const open = hash === "#showcase";

  const [cfg, setCfg] = useState(load);
  const [running, setRunning] = useState(false);
  const [at, setAt] = useState(0);
  const [line, setLine] = useState(0);
  const [ended, setEnded] = useState(false);
  const [needTap, setNeedTap] = useState(false);
  const [panel, setPanel] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [voices, setVoices] = useState(englishVoices);
  const [live, setLive] = useState(false);

  const cfgRef = useRef(cfg);
  cfgRef.current = cfg;
  const pos = useRef({ at: 0, line: 0 });
  const run = useRef(0);
  const audio = useRef<HTMLAudioElement | null>(null);

  const slides = useMemo(() => cfg.slides.filter((s) => s.on), [cfg.slides]);
  const slide = slides[Math.min(at, slides.length - 1)];
  const lines = useMemo(() => sentences(slide?.say ?? ""), [slide?.say]);

  const silence = useCallback(() => {
    run.current++;
    hush();
    audio.current?.pause();
    audio.current = null;
  }, []);

  const pause = useCallback(() => {
    silence();
    setRunning(false);
  }, [silence]);

  const play = useCallback(
    async (from: number, fromLine = 0, moveStage = true) => {
      silence();
      const id = run.current;
      const alive = () => id === run.current;
      const wait = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));
      const list = () => cfgRef.current.slides.filter((s) => s.on);
      const goLine = (n: number) => {
        pos.current.line = n;
        setLine(n);
      };
      setRunning(true);
      setEnded(false);
      let resume = true;
      for (let i = from; i < list().length; i++) {
        const s = list()[i],
          parts = sentences(s.say),
          t0 = performance.now(),
          first = resume ? fromLine : 0,
          arrive = moveStage || !resume;
        resume = false;
        pos.current.at = i;
        setAt(i);
        goLine(first);
        if (arrive) {
          const sauce = FLAVOURS.findIndex((f) => f.id === cfgRef.current.sauce);
          stage()?.director.show(s.scene, sauce < 0 ? START_INDEX : sauce);
          await wait(900);
          if (!alive()) return;
        }
        const { sound, voice } = cfgRef.current;
        const file = sound && first === 0 && (!voice || voice === RECORDED) ? recordingFor(s) : undefined;
        let recorded = false;
        if (file) {
          const a = new Audio(file);
          audio.current = a;
          a.playbackRate = cfgRef.current.speed;
          const total = parts.reduce((n, p) => n + p.length, 0);
          a.ontimeupdate = () => {
            if (!alive() || !a.duration) return;
            let left = (a.currentTime / a.duration) * total,
              n = 0;
            while (n < parts.length - 1 && left > parts[n].length) left -= parts[n++].length;
            goLine(n);
          };
          recorded = await new Promise<boolean>((r) => {
            a.onended = () => r(true);
            a.onerror = () => r(false);
            a.play().catch(() => r(false));
          });
          if (!alive()) return;
        }
        if (!recorded)
          for (let n = first; n < parts.length; n++) {
            goLine(n);
            const c = cfgRef.current;
            if (c.sound) await speak(parts[n], c.voice, c.speed);
            else await wait(readingTime(parts[n], c.speed));
            if (!alive()) return;
            await wait(/,$/.test(parts[n]) ? 160 : 340);
            if (!alive()) return;
          }
        // Let the animation finish before moving on.
        await wait(Math.max(800, 6500 - (performance.now() - t0)));
        if (!alive()) return;
        if (i === list().length - 1 && cfgRef.current.loop) i = -1;
      }
      setRunning(false);
      setEnded(true);
    },
    [silence]
  );

  const close = useCallback(() => {
    pause();
    setPanel(false);
    navigate("/", { replace: true, preventScrollReset: true });
  }, [navigate, pause]);

  const go = useCallback(
    (d: number) => {
      const n = Math.min(Math.max(pos.current.at + d, 0), slides.length - 1);
      play(n);
    },
    [play, slides.length]
  );

  const toggle = useCallback(() => {
    if (ended) play(0);
    else if (running) pause();
    else play(pos.current.at, pos.current.line, false);
  }, [ended, pause, play, running]);

  /* Opens on its own as soon as the 3D stage is ready. */
  useEffect(() => {
    if (!open) return;
    let started = false;
    const begin = () => {
      const st = stage();
      if (started || !st?.S.ready) return;
      started = true;
      window.scrollTo(0, 0);
      st.startShowcase();
      setLive(true);
      const c = cfgRef.current;
      // Browsers only allow sound after a tap, so a direct link waits for one.
      if (c.sound && navigator.userActivation && !navigator.userActivation.hasBeenActive) {
        st.director.show(0, Math.max(0, FLAVOURS.findIndex((f) => f.id === c.sauce)));
        setNeedTap(true);
      } else play(0);
    };
    begin();
    window.addEventListener("granmaas:ready", begin);
    return () => {
      window.removeEventListener("granmaas:ready", begin);
      silence();
      setLive(false);
      setNeedTap(false);
      setRunning(false);
      setPanel(false);
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      stage()?.stopShowcase();
    };
  }, [open, key, play, silence]);

  useEffect(() => {
    document.body.classList.toggle("showcase-tall", live && cfg.tall);
    return () => document.body.classList.remove("showcase-tall");
  }, [live, cfg.tall]);

  useEffect(() => onVoices(() => setVoices(englishVoices())), []);

  useEffect(() => {
    try {
      localStorage.setItem(STORE, JSON.stringify(cfg));
    } catch {
      /* private window */
    }
  }, [cfg]);

  useEffect(() => {
    if (!live) return;
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (e.key === "Escape") {
        if (panel) setPanel(false);
        else close();
        return;
      }
      if (el.closest?.("input,textarea,select,button,a")) return;
      if (e.key === " ") {
        e.preventDefault();
        toggle();
      } else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
    };
    const onHide = () => document.hidden && pause();
    window.addEventListener("keydown", onKey);
    document.addEventListener("visibilitychange", onHide);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, [live, panel, close, toggle, go, pause]);

  if (!live || !slide) return null;

  const patch = (p: Partial<Settings>) => setCfg((c) => ({ ...c, ...p }));
  const patchSlide = (id: string, p: Partial<EditSlide>) =>
    setCfg((c) => {
      const next = c.slides.map((s) => (s.id === id ? { ...s, ...p } : s));
      return next.some((s) => s.on) ? { ...c, slides: next } : c;
    });
  const move = (i: number, d: number) =>
    setCfg((c) => {
      const next = [...c.slides];
      [next[i], next[i + d]] = [next[i + d], next[i]];
      return { ...c, slides: next };
    });
  const openPanel = () => {
    pause();
    setPanel(true);
  };
  const addSlide = () => {
    const id = `mine-${Date.now()}`;
    setCfg((c) => ({ ...c, slides: [...c.slides, { id, scene: 0, title: "Your title", say: "Write what you would like to say here.", on: true }] }));
    setEditing(id);
  };
  const tryVoice = () => {
    silence();
    speak("Vanakkam! Welcome to Aaroor Granmaas.", cfg.voice, cfg.speed);
  };
  const fullScreen = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.())?.catch(() => {});

  return (
    <div className="pr" role="region" aria-label="Presentation" data-lenis-prevent>
      <header className="pr-top">
        <span className="pr-brand">
          <img src={BRAND.logo} alt="" width={40} height={40} />
          {BRAND.name}
        </span>
        <button type="button" className="pr-round" onClick={close} aria-label="Close presentation">
          <X size={18} />
        </button>
      </header>

      <div className={`pr-words${slide.scene === 7 ? " pr-wide" : ""}`} key={slide.id}>
        <h2>
          {slide.title.split(" ").map((w, i) => (
            <span key={i} style={{ "--i": i } as React.CSSProperties}>
              {w}{" "}
            </span>
          ))}
        </h2>
        {cfg.captions && (
          <p key={line} className="pr-line" aria-live="off">
            {lines[Math.min(line, lines.length - 1)]}
          </p>
        )}
        {slide.scene === 6 && (
          <div className="pr-certs">
            {CERTIFICATIONS.map((c, i) => (
              <img key={c.id} src={c.logo} alt={c.name} style={{ animationDelay: `${1 + i * 0.12}s` }} />
            ))}
          </div>
        )}
      </div>

      <footer className="pr-bar">
        <div className="pr-dots" role="group" aria-label="Go to a slide">
          {slides.map((s, i) => (
            <button key={s.id} type="button" onClick={() => play(i)} aria-label={`Slide ${i + 1}: ${s.title}`} aria-current={i === at}>
              <i style={{ width: i < at || ended ? "100%" : i === at ? `${((line + 1) / lines.length) * 100}%` : 0 }} />
            </button>
          ))}
        </div>
        <div className="pr-ctl">
          <button type="button" className="pr-round" onClick={() => patch({ sound: !cfg.sound })} aria-label={cfg.sound ? "Turn the voice off" : "Turn the voice on"} onClickCapture={() => { if (cfg.sound) { hush(); if (audio.current) audio.current.muted = true; } else if (audio.current) audio.current.muted = false; }}>
            {cfg.sound ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>
          <button type="button" className="pr-round" onClick={() => go(-1)} aria-label="Previous slide">
            <ChevronLeft size={20} />
          </button>
          <button type="button" className="pr-round pr-play" onClick={toggle} aria-label={ended ? "Play again" : running ? "Pause" : "Play"}>
            {ended ? <RotateCcw size={20} /> : running ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" />}
          </button>
          <button type="button" className="pr-round" onClick={() => go(1)} aria-label="Next slide">
            <ChevronRight size={20} />
          </button>
          <button type="button" className="pr-round" onClick={openPanel} aria-label="Customise the presentation" title="Customise">
            <SlidersHorizontal size={18} />
          </button>
          <button type="button" className="pr-round pr-full" onClick={fullScreen} aria-label="Full screen">
            <Maximize size={17} />
          </button>
        </div>
      </footer>

      {needTap && (
        <button
          type="button"
          className="pr-tap"
          onClick={() => {
            setNeedTap(false);
            play(0);
          }}
        >
          <span className="pr-round pr-play">
            <Play size={30} fill="currentColor" />
          </span>
          <b>Hear our story</b>
        </button>
      )}

      {panel && (
        <aside className="pr-panel" aria-label="Customise the presentation">
          <header>
            <h3>Make it your own</h3>
            <button type="button" className="pr-round" onClick={() => setPanel(false)} aria-label="Close">
              <X size={18} />
            </button>
          </header>

          <div className="pr-fields">
            <label className="pr-w">
              Voice
              <span className="pr-row">
                <select value={cfg.voice} onChange={(e) => patch({ voice: e.target.value })}>
                  <option value="">{hasRecordings ? "Our storyteller (recorded)" : "Best voice on this device"}</option>
                  {voices.map((v) => (
                    <option key={v.name} value={v.name}>
                      {v.name.replace(/^Microsoft |^Google /, "").replace(/ - English.*$/, "")}
                    </option>
                  ))}
                </select>
                <button type="button" className="lab-pill" onClick={tryVoice}>
                  Listen
                </button>
              </span>
            </label>
            <label className="pr-w">
              Speaking speed
              <input type="range" min={0.7} max={1.3} step={0.05} value={cfg.speed} onChange={(e) => patch({ speed: +e.target.value })} />
              <span className="pr-ends">
                <span>Slower</span>
                <span>Faster</span>
              </span>
            </label>
            <label>
              Sauce to feature
              <select value={cfg.sauce} onChange={(e) => patch({ sauce: e.target.value })}>
                {FLAVOURS.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Shape
              <select value={cfg.tall ? "tall" : "full"} onChange={(e) => patch({ tall: e.target.value === "tall" })}>
                <option value="full">Whole screen</option>
                <option value="tall">Tall, for phone videos (9:16)</option>
              </select>
            </label>
            {(
              [
                ["sound", "Voice on"],
                ["captions", "Show captions"],
                ["loop", "Play again and again"],
              ] as const
            ).map(([k, label]) => (
              <label key={k} className="pr-check">
                <input type="checkbox" checked={cfg[k]} onChange={(e) => patch({ [k]: e.target.checked })} />
                {label}
              </label>
            ))}
          </div>

          <h4>Slides</h4>
          <ol className="pr-list">
            {cfg.slides.map((s, i) => (
              <li key={s.id} className={s.on ? "" : "off"}>
                <div className="pr-item">
                  <input type="checkbox" checked={s.on} onChange={(e) => patchSlide(s.id, { on: e.target.checked })} aria-label={`Include ${s.title}`} />
                  <button type="button" className="pr-name" onClick={() => setEditing(editing === s.id ? null : s.id)} aria-expanded={editing === s.id}>
                    <span>{s.title}</span>
                    <Pencil size={14} />
                  </button>
                  <button type="button" disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Move ${s.title} up`}>
                    <ArrowUp size={15} />
                  </button>
                  <button type="button" disabled={i === cfg.slides.length - 1} onClick={() => move(i, 1)} aria-label={`Move ${s.title} down`}>
                    <ArrowDown size={15} />
                  </button>
                </div>
                {editing === s.id && (
                  <div className="pr-edit">
                    <label>
                      Title
                      <input value={s.title} onChange={(e) => patchSlide(s.id, { title: e.target.value })} />
                    </label>
                    <label>
                      What the voice says
                      <textarea rows={5} value={s.say} onChange={(e) => patchSlide(s.id, { say: e.target.value })} />
                    </label>
                    <label>
                      Picture
                      <select value={s.scene} onChange={(e) => patchSlide(s.id, { scene: +e.target.value })}>
                        {SCENE_NAMES.map((n, k) => (
                          <option key={n} value={k}>
                            {n}
                          </option>
                        ))}
                      </select>
                    </label>
                    {s.id.startsWith("mine-") && cfg.slides.length > 1 && (
                      <button type="button" className="pr-del" onClick={() => setCfg((c) => ({ ...c, slides: c.slides.filter((x) => x.id !== s.id) }))}>
                        <Trash2 size={14} /> Delete this slide
                      </button>
                    )}
                  </div>
                )}
              </li>
            ))}
          </ol>
          <button type="button" className="lab-pill" onClick={addSlide}>
            <Plus size={15} /> Add a slide
          </button>

          <div className="pr-foot">
            <button
              type="button"
              className="lab-pill dark big"
              onClick={() => {
                setPanel(false);
                play(0);
              }}
            >
              <Play size={15} fill="currentColor" /> Play from the start
            </button>
            <button type="button" className="lab-pill big" onClick={() => setCfg(original())}>
              Go back to the original
            </button>
          </div>
        </aside>
      )}
    </div>
  );
};

export default PresentationPlayer;
