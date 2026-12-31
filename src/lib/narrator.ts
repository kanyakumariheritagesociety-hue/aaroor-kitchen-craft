import { SLIDES, type Slide } from "@/data/presentation";

const FILES = Object.fromEntries(
  Object.entries(import.meta.glob("../assets/voice/*.{mp3,m4a,ogg,wav}", { eager: true, query: "?url", import: "default" }) as Record<string, string>).map(
    ([file, url]) => [file.split("/").pop()!.replace(/\.\w+$/, ""), url]
  )
);

/** The recorded voice for a slide, if there is one and its words were not edited. */
export const recordingFor = (s: Slide) => (SLIDES.some((d) => d.id === s.id && d.say === s.say.trim()) ? FILES[s.id] : undefined);
export const hasRecordings = Object.keys(FILES).length > 0;

const synth = typeof window !== "undefined" && "speechSynthesis" in window ? window.speechSynthesis : null;

/** Higher is more natural. Online neural voices first, Indian and British English preferred. */
const score = (v: SpeechSynthesisVoice) => {
  const n = v.name.toLowerCase();
  return (
    (/natural|neural|premium|enhanced|siri/.test(n) ? 100 : 0) +
    (/google/.test(n) ? 40 : 0) +
    (/neerja/.test(n) ? 30 : /sonia|libby|ava|jenny|aria|emma/.test(n) ? 20 : 0) +
    (/en[-_]in/i.test(v.lang) ? 15 : /en[-_]gb/i.test(v.lang) ? 10 : 0) +
    (/female|samantha|serena|moira|veena|zira|heera/.test(n) ? 8 : 0) -
    (/espeak|compact|eloquence/.test(n) ? 60 : 0)
  );
};

export const englishVoices = () =>
  (synth?.getVoices() ?? []).filter((v) => /^(en|ta)\b/i.test(v.lang.replace("_", "-"))).sort((a, b) => score(b) - score(a));

export const onVoices = (fn: () => void) => {
  synth?.addEventListener?.("voiceschanged", fn);
  return () => synth?.removeEventListener?.("voiceschanged", fn);
};

export const sentences = (text: string) => (text.match(/[^.!?]+[.!?]*/g) ?? [text]).map((x) => x.trim()).filter(Boolean);

/** Reading time in ms when nothing is spoken. */
export const readingTime = (text: string, speed: number) => Math.max(1100, (text.length * 66) / speed);

export const hush = () => synth?.cancel();

/** Speaks one sentence, lifting the tone a little for questions and exclamations. */
export function speak(text: string, voiceName: string, speed: number): Promise<void> {
  if (!synth) return new Promise((r) => setTimeout(r, readingTime(text, speed)));
  return new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(text.replace(/Granmaas/g, "Granmas"));
    const voices = englishVoices(),
      v = voices.find((x) => x.name === voiceName) ?? voices[0];
    if (v) {
      u.voice = v;
      u.lang = v.lang;
    }
    const lively = /[!?]$/.test(text),
      short = text.length < 28;
    u.pitch = lively ? 1.12 : 1.02;
    u.rate = speed * (lively ? 0.98 : short ? 0.86 : 0.93);
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      window.clearTimeout(guard);
      resolve();
    };
    // Some browsers never report the end of a sentence, or have no voice at all.
    const guard = window.setTimeout(finish, readingTime(text, speed) * 2 + 3500);
    u.onend = finish;
    u.onerror = () => window.setTimeout(finish, readingTime(text, speed));
    synth.speak(u);
  });
}
