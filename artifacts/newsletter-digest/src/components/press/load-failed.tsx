import * as React from "react";
import { Link } from "wouter";
import { RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { Croc } from "./croc";
import { Dragonfly, LilyPad, Reeds, Water } from "./habitat";
import { PressButton } from "./primitives";

export type LoadFailedLook = "rain" | "fishing" | "chase";

const CSS = `
.lf *{box-sizing:border-box}
.lf-drop{position:absolute;top:-30px;width:2px;height:22px;border-radius:2px;background:linear-gradient(transparent,var(--sec-ai));opacity:.55;animation:lfRain 1.1s linear infinite}
.lf-ripple{position:absolute;border:2px solid var(--sec-ai);border-radius:50%;opacity:0;animation:lfRipple 2.4s ease-out infinite}
.lf-sway{transform-origin:50% 100%;animation:lfSway 3.2s ease-in-out infinite}
.lf-cloud{animation:lfDrift 9s ease-in-out infinite}
.lf-bob{animation:lfBob 1.8s ease-in-out infinite}
.lf-line{stroke-dasharray:4 6;animation:lfDash 1.2s linear infinite}
.lf-fly{animation:lfFly 3.4s cubic-bezier(.4,0,.2,1) infinite}
.lf-chase{animation:lfChase 3.4s cubic-bezier(.4,0,.2,1) infinite}
.lf-bar{animation:lfBar linear forwards}
.lf-wiggle{animation:lfWiggle .9s ease-in-out infinite}
@keyframes lfRain{to{transform:translateY(320px)}}
@keyframes lfRipple{0%{transform:scale(.2);opacity:.7}100%{transform:scale(1.6);opacity:0}}
@keyframes lfSway{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(5deg)}}
@keyframes lfDrift{0%,100%{transform:translateX(-14px)}50%{transform:translateX(14px)}}
@keyframes lfBob{0%,100%{transform:translateY(0) rotate(-6deg)}50%{transform:translateY(7px) rotate(6deg)}}
@keyframes lfDash{to{stroke-dashoffset:-20}}
@keyframes lfFly{0%{transform:translate(0,0) rotate(-8deg)}50%{transform:translate(60px,-26px) rotate(14deg)}100%{transform:translate(0,0) rotate(-8deg)}}
@keyframes lfChase{0%,100%{transform:translateX(0)}50%{transform:translateX(40px)}}
@keyframes lfBar{from{width:0}to{width:100%}}
@keyframes lfWiggle{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg)}}
@media (prefers-reduced-motion:reduce){.lf *{animation:none!important}}
`;

type Props = { look: LoadFailedLook; onRetry: () => void; retrying?: boolean; failures?: number };

/** Today's briefing didn't load: a moment in Peek's pond instead of a plain card. */
export function LoadFailed({ look, onRetry, retrying, failures = 0 }: Props) {
  return (
    <section role="alert" className="lf rounded-[20px] bg-paper-raised overflow-hidden">
      <style>{CSS}</style>
      {look === "rain" && <Rain />}
      {look === "fishing" && <Fishing retrying={retrying} />}
      {look === "chase" && <Chase />}
      <div className="px-6 pt-2 pb-12 text-center">
        <Copy look={look} />
        <div className="mt-7 flex flex-wrap items-center justify-center gap-2">
          {look === "chase" ? (
            <AutoRetry key={failures} onRetry={onRetry} retrying={retrying} />
          ) : (
            <PressButton variant="primary" onClick={onRetry} disabled={retrying} icon={<RefreshCw className={cn("h-4 w-4", retrying && "animate-spin")} strokeWidth={1.75} />}>
              {retrying ? (look === "fishing" ? "Reeling in…" : "Trying…") : look === "fishing" ? "Cast again" : "Try again"}
            </PressButton>
          )}
          <Link href="/archive"><span><PressButton variant="ghost">Read a past edition</PressButton></span></Link>
        </div>
      </div>
    </section>
  );
}

function Copy({ look }: { look: LoadFailedLook }) {
  const words = {
    rain: { meta: "Rain on the press", title: "Today’s paper got soaked", body: "Your briefing is safe and dry on our side. It just didn’t make it through the weather. One more try usually does it." },
    fishing: { meta: "One that got away", title: "Peek’s fishing for your briefing", body: "It slipped off the line on the way to you. Nothing’s lost: cast again and Peek reels it back in." },
    chase: { meta: "Gone with the wind", title: "Your paper blew away", body: "Peek is already chasing it. We’ll try again by ourselves, or you can go now." },
  }[look];
  return (
    <>
      <div className="t-meta">{words.meta}</div>
      <h2 className="t-h1 text-ink mt-2">{words.title}</h2>
      <p className="t-standfirst mt-3 max-w-[46ch] mx-auto">{words.body}</p>
    </>
  );
}

/* A: a rain shower over the pond, ripples where the drops land, the reeds swaying. */
function Rain() {
  const drops = Array.from({ length: 26 }, (_, i) => ({ left: `${(i * 37) % 100}%`, delay: `${((i * 13) % 11) / 10}s`, dur: `${0.9 + ((i * 7) % 5) / 10}s` }));
  return (
    <div aria-hidden className="relative h-[300px]">
      <svg viewBox="0 0 220 70" className="lf-cloud absolute left-1/2 -translate-x-1/2 top-4 w-[260px]">
        <path d="M40 60 Q10 60 14 40 Q18 22 40 26 Q48 6 76 10 Q98 0 116 16 Q140 6 158 24 Q190 20 196 42 Q202 62 176 62 Z" fill="var(--paper-sunk)" />
      </svg>
      {drops.map((d, i) => <span key={i} className="lf-drop" style={{ left: d.left, animationDelay: d.delay, animationDuration: d.dur }} />)}
      <Reeds className="lf-sway absolute left-6 bottom-[34px] h-[170px] w-[90px]" />
      <Reeds flip rushes={1} className="lf-sway absolute right-8 bottom-[34px] h-[140px] w-[76px]" style={{ animationDelay: "-1.4s" }} />
      <Water className="absolute inset-x-0 bottom-0 h-[70px]" />
      {[18, 42, 70, 84].map((x, i) => <span key={x} className="lf-ripple" style={{ left: `${x}%`, bottom: 22, width: 40, height: 12, animationDelay: `${i * 0.6}s` }} />)}
      <LilyPad flower className="absolute left-[26%] bottom-[24px] w-14" />
      <div className="absolute left-1/2 -translate-x-1/2 bottom-[30px] w-[210px]">
        <Croc mood="worried" pose="newspaper" label="Peek holding a soggy newspaper in the rain" className="w-full" />
      </div>
    </div>
  );
}

/* B: Peek in the water with a fishing line, the bobber bobbing; it bobs faster while reeling in. */
function Fishing({ retrying }: { retrying?: boolean }) {
  return (
    <div aria-hidden className="relative h-[300px]">
      <Reeds className="absolute left-4 bottom-[40px] h-[150px] w-[80px]" />
      <Reeds flip rushes={0} className="absolute right-4 bottom-[40px] h-[120px] w-[66px]" />
      <Water className="absolute inset-x-0 bottom-0 h-[110px]" />
      <Dragonfly className="absolute right-[22%] top-10 w-9" />
      <svg viewBox="0 0 400 220" className="absolute inset-x-0 mx-auto bottom-0 w-[560px] max-w-full h-[260px]">
        <path d="M166 148 Q230 0 300 150" fill="none" stroke="var(--ink-2)" strokeWidth="2" className="lf-line" />
      </svg>
      <div className="lf-bob absolute bottom-[70px]" style={{ left: "calc(50% + 100px)", animationDuration: retrying ? ".5s" : undefined }}>
        <svg viewBox="0 0 24 34" className="w-6"><circle cx="12" cy="20" r="10" fill="#E34927" /><path d="M2 20 A10 10 0 0 0 22 20 Z" fill="#FFF4E2" /><line x1="12" y1="0" x2="12" y2="10" stroke="var(--ink-2)" strokeWidth="2" /></svg>
      </div>
      {[0, 1].map((i) => <span key={i} className="lf-ripple" style={{ left: "calc(50% + 86px)", bottom: 60, width: 54, height: 16, animationDelay: `${i * 1.2}s` }} />)}
      <div className="absolute bottom-[38px] w-[200px]" style={{ left: "calc(50% - 210px)" }}>
        <Croc mood={retrying ? "curious" : "worried"} pose="water" prop="glasses" label="Peek fishing in the pond" className="w-full" />
      </div>
    </div>
  );
}

/* C: the newspaper blows across the sky with Peek leaping after it. */
function Chase() {
  return (
    <div aria-hidden className="relative h-[300px]">
      <Water className="absolute inset-x-0 bottom-0 h-[60px]" />
      <Reeds className="lf-sway absolute right-6 bottom-[24px] h-[150px] w-[80px]" />
      <svg viewBox="0 0 600 160" className="absolute left-1/2 -translate-x-1/2 top-6 w-[620px] max-w-full">
        <path d="M60 140 C180 20 330 160 520 40" fill="none" stroke="var(--ink-3)" strokeWidth="2" strokeDasharray="2 10" strokeLinecap="round" className="lf-line" />
        {[0, 1, 2].map((i) => <path key={i} d={`M${120 + i * 150} ${70 + (i % 2) * 30} q20 -10 40 0`} fill="none" stroke="var(--ink-3)" strokeWidth="2" strokeLinecap="round" />)}
      </svg>
      <div className="lf-fly absolute top-10" style={{ left: "calc(50% + 140px)" }}>
        <svg viewBox="0 0 70 54" className="w-[78px]">
          <path d="M6 10 L58 4 L64 44 L10 50 Z" fill="#FFF4E2" stroke="var(--ink-2)" strokeWidth="2" />
          <path d="M16 16 L50 12 M17 24 L52 20 M18 32 L40 30" stroke="var(--ink-3)" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </div>
      <div className="lf-chase absolute bottom-[22px] w-[220px]" style={{ left: "calc(50% - 230px)" }}>
        <Croc mood="curious" pose="leap" label="Peek leaping after the newspaper" className="w-full" />
      </div>
    </div>
  );
}

/** Retries by itself after a few seconds, with a bar filling up to it; "Try now" skips the wait. */
function AutoRetry({ onRetry, retrying, seconds = 6 }: { onRetry: () => void; retrying?: boolean; seconds?: number }) {
  const [left, setLeft] = React.useState(seconds);
  React.useEffect(() => {
    if (retrying) return;
    if (left <= 0) {
      onRetry();
      return;
    }
    const t = setTimeout(() => setLeft((n) => n - 1), 1000);
    return () => clearTimeout(t);
  }, [left, retrying]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="flex flex-col items-center gap-3 w-full">
      <div className="w-[260px] h-2 rounded-full bg-paper-sunk overflow-hidden">
        {!retrying && <div className="lf-bar h-full rounded-full bg-sage" style={{ animationDuration: `${seconds}s` }} />}
      </div>
      <div className="t-caption tabular-nums">{retrying ? "Catching it…" : `Trying again in ${left}s`}</div>
      <PressButton variant="primary" onClick={onRetry} disabled={retrying} icon={<RefreshCw className={cn("h-4 w-4", retrying && "animate-spin")} strokeWidth={1.75} />}>Try now</PressButton>
    </div>
  );
}
