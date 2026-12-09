import * as React from "react";
import { useLocation } from "wouter";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Dragonfly, Water } from "./habitat";
import { Confetti, Croc, type CrocProp } from "./croc";
import { PressButton } from "./primitives";
import { readMinutes, storyHref, type EditionStory } from "@/lib/press";

export type AllSortedProps = {
  layout: "desktop" | "phone";
  digestId: number;
  stories: EditionStory[];
  kept: EditionStory[];
  streak?: number;
  crocProp?: CrocProp;
  className?: string;
};

const CSS = `
.beach{position:fixed;inset:0;z-index:200;overflow:hidden;background:linear-gradient(180deg,#F7E3C4 0%,#F9EEDC 38%,#E6EFEA 60%)}
.beach *{box-sizing:border-box}
.beach-sky{animation:beachFade .5s ease-out both}
.beach-sun{position:absolute;left:50%;border-radius:9999px;background:radial-gradient(circle,#FFD58A 0%,#FFB45C 60%,#FF9F4A 100%);box-shadow:0 0 120px 40px rgba(255,190,110,.55);transform:translate(-50%,80%);animation:beachSun 1.4s cubic-bezier(.2,.9,.25,1) .1s both}
.beach-rays{position:absolute;left:50%;border-radius:9999px;background:repeating-conic-gradient(rgba(255,200,120,.22) 0 8deg,transparent 8deg 20deg);transform:translate(-50%,-50%);animation:beachRays 22s linear infinite,beachFade 1.2s ease-out .4s both}
.beach-sea{position:absolute;left:-4%;right:-4%;animation:beachUp .8s cubic-bezier(.2,.9,.25,1) .25s both}
.beach-sand{position:absolute;left:-6%;right:-6%;bottom:-2px;background:#EED9AE;border-radius:50% 50% 0 0/40px 40px 0 0;animation:beachUp .8s cubic-bezier(.2,.9,.25,1) .45s both}
.beach-sand::after{content:"";position:absolute;inset:18px 0 0 0;background:radial-gradient(#E2C690 1.5px,transparent 2px) 0 0/22px 22px;opacity:.6;border-radius:inherit}
.beach-peek{position:absolute;left:50%;animation:beachPeek 1s cubic-bezier(.3,1.6,.45,1) .8s both}
.beach-pop{animation:beachPop .5s cubic-bezier(.3,1.6,.45,1) both}
.beach-gull{position:absolute;animation:beachGull 6s ease-in-out infinite,beachFade .6s ease-out both}
.beach-card{animation:beachUp .6s cubic-bezier(.2,.9,.25,1) 1.5s both}
.beach-board{transform-origin:50% 100%;animation:beachPop .5s cubic-bezier(.3,1.6,.45,1) 1.05s both}
.beach-umbrella{transform-origin:50% 100%;animation:beachPop .5s cubic-bezier(.3,1.6,.45,1) .95s both}
.beach-ball{animation:beachBall 1.1s cubic-bezier(.3,.6,.4,1) 1.1s both, beachBounce 1.6s ease-in-out 2.2s infinite}
@keyframes beachFade{from{opacity:0}to{opacity:1}}
@keyframes beachSun{from{transform:translate(-50%,90%);opacity:0}to{transform:translate(-50%,0);opacity:1}}
@keyframes beachRays{to{transform:translate(-50%,-50%) rotate(360deg)}}
@keyframes beachUp{from{transform:translateY(110%)}to{transform:translateY(0)}}
@keyframes beachPeek{0%{transform:translate(-50%,140%) scale(.6) rotate(-8deg)}70%{transform:translate(-50%,-6%) scale(1.05) rotate(3deg)}100%{transform:translate(-50%,0) scale(1) rotate(0)}}
@keyframes beachPop{from{transform:scale(0);opacity:0}to{transform:scale(1);opacity:1}}
@keyframes beachGull{0%,100%{transform:translate(0,0)}50%{transform:translate(30px,-12px)}}
@keyframes beachBall{from{transform:translate(-260px,-220px) rotate(-200deg);opacity:0}to{transform:translate(0,0) rotate(0);opacity:1}}
@keyframes beachBounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-14px)}}
@media (prefers-reduced-motion:reduce){.beach *{animation:none!important}}
`;

function Gull({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 40 14" className={cn("beach-gull", className)} style={style} aria-hidden>
      <path d="M2 10 Q10 1 20 9 Q30 1 38 10" fill="none" stroke="#3F4A3B" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

function Umbrella({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 120 130" className={cn("beach-umbrella", className)} style={style} aria-hidden>
      <path d="M60 30 L60 128" stroke="#7A5A3A" strokeWidth="4" strokeLinecap="round" />
      <path d="M6 44 Q60 -16 114 44 Z" fill="#E34927" />
      <path d="M33 44 Q60 -16 87 44 Z" fill="#FFF4E2" />
      <path d="M47 44 Q60 -16 73 44 Z" fill="#E34927" />
      <path d="M6 44 Q19 36 33 44 Q46 36 60 44 Q73 36 87 44 Q100 36 114 44" fill="none" stroke="#B93A1E" strokeWidth="2" />
    </svg>
  );
}

function Surfboard({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 40 140" className={cn("beach-board", className)} style={style} aria-hidden>
      <path d="M20 2 C36 30 38 100 20 138 C2 100 4 30 20 2 Z" fill="#FFF4E2" stroke="#3F6B4E" strokeWidth="3" />
      <path d="M20 10 L20 130" stroke="#E34927" strokeWidth="5" />
    </svg>
  );
}

function Ball({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 40 40" className={cn("beach-ball", className)} style={style} aria-hidden>
      <circle cx="20" cy="20" r="18" fill="#FFF4E2" stroke="#3F4A3B" strokeWidth="2" />
      <path d="M20 2 A18 18 0 0 1 38 20 L20 20 Z" fill="#E34927" />
      <path d="M2 20 A18 18 0 0 1 20 2 L20 20 Z" fill="#3F6B4E" />
      <path d="M20 38 A18 18 0 0 1 2 20 L20 20 Z" fill="#FFB45C" />
    </svg>
  );
}

/** All sorted, version D: Peek's beach. A full-screen two-second celebration, then one button to start reading. */
export function AllSorted({ layout, digestId, stories, kept, streak = 0, crocProp, className }: AllSortedProps) {
  const [, navigate] = useLocation();
  const [open, setOpen] = React.useState(true);
  const phone = layout === "phone";
  const minutes = kept.reduce((n, s) => n + readMinutes(s), 0);
  const first = kept[0];
  const start = () => first && navigate(storyHref(digestId, first));
  if (!open) return null;
  const sun = phone ? 150 : 260;
  const sunTop = phone ? "13%" : "9%";
  return (
    <section aria-label="All sorted" className={cn("beach", className)}>
      <style>{CSS}</style>
      <div className="beach-sky absolute inset-0" />
      <div className="beach-rays" style={{ top: `calc(${sunTop} + ${sun / 2}px)`, width: sun * 5, height: sun * 5 }} />
      <div className="beach-sun" style={{ top: sunTop, width: sun, height: sun }} />
      <Gull className="beach-pop" style={{ left: "14%", top: "12%", width: phone ? 30 : 46, animationDelay: "0s, .6s" }} />
      <Gull style={{ left: "22%", top: "18%", width: phone ? 22 : 34, animationDelay: "-2s, .7s" }} />
      <Gull style={{ right: "16%", top: "15%", width: phone ? 26 : 40, animationDelay: "-4s, .8s" }} />
      <div className="beach-sea" style={{ bottom: phone ? "50%" : "28%", height: phone ? 120 : 170 }}>
        <Water className="absolute inset-0" />
      </div>
      <Dragonfly className="absolute beach-pop" style={{ left: phone ? "70%" : "64%", top: phone ? "34%" : "30%", width: phone ? 26 : 36, animationDelay: "1.2s" }} />
      <div className="beach-sand" style={{ height: phone ? "54%" : "32%" }} />
      <Umbrella className="absolute" style={phone ? { left: "4%", bottom: "46%", width: 92 } : { left: "14%", bottom: "22%", width: 170 }} />
      <Surfboard className="absolute" style={phone ? { right: "6%", bottom: "46%", width: 30 } : { right: "17%", bottom: "21%", width: 52 }} />
      <Ball className="absolute" style={phone ? { right: "22%", bottom: "44%", width: 30 } : { right: "26%", bottom: "20%", width: 46 }} />
      <div className="beach-peek" style={{ bottom: phone ? "45%" : "22%", width: phone ? 210 : 380 }}>
        <Croc mood={streak >= 7 ? "proud" : "done"} pose="land" tail prop={crocProp ?? "sunglasses"} label="Peek on the beach: all sorted" className="w-full" />
      </div>
      <Confetti className="absolute left-1/2 top-[40%]" />
      <div className={cn("beach-card absolute left-1/2 -translate-x-1/2 text-center rounded-[20px] bg-paper-raised/90 backdrop-blur", phone ? "bottom-[92px] w-[calc(100%-32px)] p-5" : "bottom-8 w-[560px] px-8 py-6")} style={{ boxShadow: "var(--overlay-shadow)" }}>
        <p className="t-meta">All {stories.length} sorted · beach day</p>
        <h2 className={cn("text-ink mt-1", phone ? "t-h2" : "t-h1")}>
          {kept.length > 0 ? <>{kept.length} {kept.length === 1 ? "story" : "stories"}, about {minutes} min</> : <>Nothing to read. Enjoy the sun</>}
        </h2>
        {kept.length > 0 && (
          <div className={cn("flex items-center justify-center gap-2", phone ? "mt-4 flex-col" : "mt-5")}>
            <PressButton variant="primary" onClick={start} className={cn(phone && "w-full h-12 text-[15px]")}>
              Start reading <ArrowRight className="h-4 w-4" strokeWidth={2} />
            </PressButton>
            <PressButton variant="ghost" onClick={() => { setOpen(false); navigate("/reading-list"); }} className={cn(phone && "w-full")}>Save for later</PressButton>
          </div>
        )}
      </div>
    </section>
  );
}
