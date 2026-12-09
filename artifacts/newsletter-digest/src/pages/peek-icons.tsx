import * as React from "react";
import { useSearch } from "wouter";
import { Croc } from "@/components/press/croc";
import { Water, LilyPad, Reeds, Dragonfly } from "@/components/press/habitat";
import { SLOTS, timeSlot, ICON_FILES } from "@/lib/time-icon";

/**
 * App icon explorations: Peek in different scenes, drawn with the real Croc and habitat pieces.
 * /peek/icons shows them all; /peek/icons?v=<id> shows one at full size with its home-screen sizes.
 */

const S = 512;
const CREAM = "#F4EFE6";
const SKY = "linear-gradient(180deg,#F7E3C4 0%,#F9EEDC 45%,#E6EFEA 100%)";

/** A Croc placed by its top-left corner at a width (the viewBox is 220 x 122). */
function Peek({ x, y, w, ...rest }: { x: number; y: number; w: number } & React.ComponentProps<typeof Croc>) {
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w }}>
      <Croc {...rest} className="w-full" />
    </div>
  );
}

function Sun({ x, y, d, glow = true }: { x: number; y: number; d: number; glow?: boolean }) {
  return (
    <div
      style={{
        position: "absolute", left: x, top: y, width: d, height: d, borderRadius: 9999,
        background: "radial-gradient(circle,#FFD58A 0%,#FFB45C 60%,#FF9F4A 100%)",
        boxShadow: glow ? "0 0 90px 30px rgba(255,190,110,.5)" : undefined,
      }}
    />
  );
}

function Sea({ top, tone }: { top: number; tone?: "paper" | "side" }) {
  return <Water tone={tone} className="absolute left-0 right-0 bottom-0" style={{ top }} />;
}

/** Waterline of a Croc in the water sits 88/220 of its width below its top. */
const wl = (w: number) => (88 * w) / 220;

type Variant = { id: string; name: string; note: string; bg: string; ink?: string; nameTop?: number; draw: () => React.ReactNode };

/** Lettering on the icon: none, the initials, or the full name. */
export type Lettering = "none" | "wdd" | "full";
export const LETTERING: { id: Lettering; name: string }[] = [
  { id: "none", name: "No name" },
  { id: "wdd", name: "WDD" },
  { id: "full", name: "Wout's Daily Digest" },
];

/** Set in Geist like the masthead, top-left where every scene keeps its sky clear. */
function Name({ t, ink = "var(--ink)", top = 38 }: { t: Lettering; ink?: string; top?: number }) {
  if (t === "none") return null;
  const base: React.CSSProperties = { position: "absolute", left: 44, top, color: ink, fontWeight: 700, zIndex: 2 };
  if (t === "wdd")
    return (
      <div className="font-sans" style={{ ...base, fontSize: 112, lineHeight: "100px", letterSpacing: "-0.06em" }}>
        WDD<span style={{ color: "var(--sage)" }}>.</span>
      </div>
    );
  return (
    <div className="font-sans" style={{ ...base, fontSize: 50, lineHeight: "52px", letterSpacing: "-0.04em" }}>
      Wout's Daily
      <br />
      Digest<span style={{ color: "var(--sage)" }}>.</span>
    </div>
  );
}

export const ICONS: Variant[] = [
  {
    id: "today", name: "Today", note: "The icon you ship now",
    bg: CREAM, draw: () => <img src={import.meta.env.BASE_URL + "icon-512.png"} alt="" style={{ width: S, height: S }} />,
  },
  {
    id: "newspaper", name: "Newspaper", note: "Peek reading over the morning paper",
    bg: CREAM, draw: () => <Peek x={36} y={150} w={440} mood="reading" pose="newspaper" />,
  },
  {
    id: "sun", name: "In the sun", note: "Shades on, basking in the pond",
    bg: SKY, nameTop: 392,
    draw: () => (
      <>
        <Sun x={292} y={46} d={170} />
        <Sea top={330} />
        <Peek x={56} y={336 - wl(400)} w={400} mood="proud" pose="water" prop="sunglasses" />
      </>
    ),
  },
  {
    id: "water", name: "In the water", note: "Just the eyes, the pond all around",
    bg: "#E6EFEA",
    draw: () => (
      <>
        <Reeds className="absolute" style={{ right: 14, top: 120, width: 120, height: 192 }} />
        <Reeds flip rushes={1} className="absolute" style={{ left: 6, top: 170, width: 90, height: 144 }} />
        <Sea top={254} />
        <Peek x={70} y={262 - wl(380)} w={380} mood="curious" pose="water" tune={{ depth: 7, eyeSize: 1.1, scutes: true }} />
        <LilyPad flower className="absolute" style={{ left: 40, top: 380, width: 130 }} />
        <LilyPad flip className="absolute" style={{ right: 50, top: 420, width: 100 }} />
      </>
    ),
  },
  {
    id: "towel", name: "Beach towel", note: "Sunbathing on a striped towel",
    bg: SKY,
    draw: () => (
      <>
        <Sun x={352} y={44} d={110} />
        <Sea top={150} />
        <div style={{ position: "absolute", left: -20, right: -20, top: 228, bottom: 0, background: "#EED9AE", borderRadius: "50% 50% 0 0 / 40px 40px 0 0" }} />
        <div
          style={{
            position: "absolute", left: 40, top: 316, width: 432, height: 140, borderRadius: 14, transform: "rotate(-4deg)",
            background: "repeating-linear-gradient(90deg,#E34927 0 36px,#FFF4E2 36px 72px)",
            boxShadow: "0 6px 0 rgba(0,0,0,.06)",
          }}
        />
        <Peek x={60} y={418 - (112 * 392) / 220} w={392} mood="proud" pose="land" prop="sunglasses" tail tune={{ scutes: true, snout: 8 }} />
      </>
    ),
  },
  {
    id: "lilypad", name: "Lily pad", note: "Sitting pretty on a lily pad",
    bg: "#E6EFEA",
    draw: () => (
      <>
        <Sea top={250} />
        <LilyPad className="absolute" style={{ left: 30, top: 262, width: 452 }} />
        <LilyPad flower className="absolute" style={{ right: 18, top: 220, width: 110 }} />
        <Peek x={80} y={378 - (112 * 350) / 220} w={350} mood="keep" pose="sit" />
        <Dragonfly className="absolute" style={{ left: 400, top: 96, width: 56 }} />
      </>
    ),
  },
  {
    id: "night", name: "Night edition", note: "Asleep in a nightcap under the moon",
    bg: "linear-gradient(180deg,#1B2F3A 0%,#161614 100%)", ink: "#F4EFE6",
    draw: () => (
      <>
        <div style={{ position: "absolute", left: 330, top: 60, width: 110, height: 110, borderRadius: 9999, boxShadow: "-22px 14px 0 0 #F4EFE6", transform: "translate(22px,-14px)" }} />
        {[[70, 90, 4], [150, 50, 3], [240, 120, 3.5], [110, 180, 2.5], [450, 210, 3]].map(([x, y, r], i) => (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: r * 2, height: r * 2, borderRadius: 9999, background: "#F4EFE6", opacity: 0.8 }} />
        ))}
        <div className="dark contents">
          <Sea top={326} />
        </div>
        <Peek x={56} y={332 - wl(400)} w={400} mood="sleepy" pose="water" prop="nightcap" tune={{ depth: 4 }} style={{ ["--sage" as string]: "#8CC49A" }} />
      </>
    ),
  },
  {
    id: "sunrise", name: "Sunrise", note: "A new edition rising behind Peek",
    bg: "linear-gradient(180deg,#FFD9A8 0%,#F9EEDC 70%)",
    draw: () => (
      <>
        <Sun x={106} y={170} d={300} />
        <Sea top={300} />
        <Peek x={66} y={306 - wl(380)} w={380} mood="idle" pose="water" />
      </>
    ),
  },
  {
    id: "leap", name: "Big splash", note: "Leaping out: your briefing is ready",
    bg: SKY,
    draw: () => (
      <>
        <Sea top={392} />
        <Peek x={30} y={392 - (112 * 452) / 220 + 6} w={452} mood="done" pose="leap" tune={{ tilt: -4 }} />
      </>
    ),
  },
  {
    id: "eyes", name: "Big eyes", note: "A bold crop: two eyes and the waterline",
    bg: "#CFE3EE",
    draw: () => (
      <>
        <Sea top={330} />
        <Peek x={-112} y={336 - wl(900)} w={900} mood="curious" pose="water" tune={{ eyeSize: 1.1 }} />
      </>
    ),
  },
  {
    id: "delivery", name: "Paper delivery", note: "Fetching the morning paper",
    bg: CREAM,
    draw: () => (
      <>
        <div style={{ position: "absolute", left: 0, right: 0, top: 380, bottom: 0, background: "#E3E5DC" }} />
        <Peek x={40} y={384 - (112 * 432) / 220} w={432} mood="hello" pose="land" prop="newspaper" tail tune={{ snout: 6 }} />
      </>
    ),
  },
];

/** One icon drawn at 512 and scaled to size, with the home-screen rounded square. */
export function AppIcon({ v, size, t = "none" }: { v: Variant; size: number; t?: Lettering }) {
  return (
    <div style={{ width: size, height: size, borderRadius: size * 0.225, overflow: "hidden", position: "relative", boxShadow: "0 1px 2px rgba(0,0,0,.08), 0 8px 24px rgba(0,0,0,.08)" }}>
      <div className="signin-sunny" style={{ width: S, height: S, position: "absolute", left: 0, top: 0, transform: "scale(" + size / S + ")", transformOrigin: "0 0", background: v.bg, overflow: "hidden" }}>
        {v.draw()}
        <Name t={t} ink={v.ink} top={v.nameTop} />
      </div>
    </div>
  );
}

export default function PeekIcons() {
  const params = new URLSearchParams(useSearch());
  const one = ICONS.find((i) => i.id === params.get("v"));
  const t = (LETTERING.find((l) => l.id === params.get("t"))?.id ?? "none") as Lettering;
  if (params.get("names")) return <NameLab />;
  if (params.get("day")) return <DayLab />;
  if (one && params.get("raw")) {
    // A bare full-bleed square at 0,0 for exporting the icon files (the OS rounds the corners).
    return (
      <div className="signin-sunny" style={{ width: S, height: S, position: "relative", overflow: "hidden", background: one.bg }}>
        {one.draw()}
        <Name t={t} ink={one.ink} top={one.nameTop} />
      </div>
    );
  }
  if (one) {
    return (
      <main className="min-h-dvh bg-paper flex flex-col items-center justify-center gap-8 p-8">
        <AppIcon v={one} size={S} t={t} />
        <div className="flex items-end gap-6">
          {[180, 120, 60].map((s) => (
            <AppIcon key={s} v={one} size={s} t={t} />
          ))}
        </div>
      </main>
    );
  }
  return (
    <main className="min-h-dvh bg-paper p-12">
      <h1 className="t-h1 text-ink">App icon explorations</h1>
      <p className="t-body-sm text-ink-2 mt-1">Peek in different scenes, drawn with the same Croc and pond pieces the app uses.</p>
      <div className="mt-10 grid grid-cols-6 gap-x-8 gap-y-10">
        {ICONS.map((v) => (
          <figure key={v.id} className="flex flex-col items-start gap-3">
            <AppIcon v={v} size={180} />
            <figcaption>
              <p className="t-label text-ink">{v.name}</p>
              <p className="t-caption text-ink-3">{v.note}</p>
            </figcaption>
          </figure>
        ))}
      </div>
      <h2 className="t-h2 text-ink mt-14">At home-screen size</h2>
      <div className="mt-5 flex flex-wrap gap-6 rounded-[20px] bg-paper-raised p-6">
        {ICONS.map((v) => (
          <div key={v.id} className="flex flex-col items-center gap-2 w-[76px]">
            <AppIcon v={v} size={60} />
            <span className="t-caption text-ink-2 text-center leading-tight">{v.name}</span>
          </div>
        ))}
      </div>
    </main>
  );
}


const NAME_SCENES = ["newspaper", "sunrise", "sun", "night"];

/** /peek/icons?names=1: each scene with no name, WDD and the full name, big and at home-screen size. */
function NameLab() {
  const scenes = ICONS.filter((v) => NAME_SCENES.includes(v.id));
  return (
    <main className="min-h-dvh bg-paper p-12">
      <h1 className="t-h1 text-ink">Should the icon carry a name?</h1>
      <p className="t-body-sm text-ink-2 mt-1">Four scenes with no name, the initials and the full name, at 180 px and at home-screen size (60 px).</p>
      <div className="mt-8 grid grid-cols-[140px_repeat(3,1fr)] gap-x-8 gap-y-8 items-center">
        <span />
        {LETTERING.map((l) => (
          <p key={l.id} className="t-label text-ink">{l.name}</p>
        ))}
        {scenes.map((v) => (
          <React.Fragment key={v.id}>
            <p className="t-label text-ink-2">{v.name}</p>
            {LETTERING.map((l) => (
              <div key={l.id} className="flex items-end gap-4">
                <AppIcon v={v} size={180} t={l.id} />
                <AppIcon v={v} size={60} t={l.id} />
              </div>
            ))}
          </React.Fragment>
        ))}
      </div>
    </main>
  );
}


/** /peek/icons?day=1: the three shipped icons and the hours each one shows. */
function DayLab() {
  const now = timeSlot(new Date());
  return (
    <main className="min-h-dvh bg-paper p-12">
      <h1 className="t-h1 text-ink">Peek through the day</h1>
      <p className="t-body-sm text-ink-2 mt-1">The icon follows the local time: lily pad in the morning, beach towel in the afternoon, night edition after dark.</p>
      <div className="mt-10 flex gap-12">
        {SLOTS.map((s) => (
          <figure key={s.id} className="flex flex-col items-start gap-4">
            <img src={ICON_FILES[s.id].big} alt="" width={300} height={300} style={{ borderRadius: 300 * 0.225, boxShadow: "0 1px 2px rgba(0,0,0,.08), 0 8px 24px rgba(0,0,0,.08)" }} />
            <figcaption>
              <p className="t-label text-ink">
                {s.name} {now === s.id && <span className="ml-2 rounded-full bg-sage text-sage-ink px-2 py-0.5 t-caption">Now</span>}
              </p>
              <p className="t-caption text-ink-3">{s.hours}</p>
            </figcaption>
          </figure>
        ))}
      </div>
      <h2 className="t-h2 text-ink mt-14">In the browser tab</h2>
      <p className="t-body-sm text-ink-2 mt-1">The name is too small to read at tab size, so the tab shows the scene alone.</p>
      <div className="mt-5 flex gap-6 rounded-[20px] bg-paper-raised p-6">
        {SLOTS.map((s) => (
          <div key={s.id} className="flex items-center gap-2 rounded-full bg-paper px-3 py-2">
            <img src={ICON_FILES[s.id].tab} alt="" width={16} height={16} className="rounded-[3px]" />
            <span className="t-caption text-ink-2">wout.daily · {s.hours}</span>
          </div>
        ))}
      </div>
    </main>
  );
}
