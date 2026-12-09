import * as React from "react";
import { cn } from "@/lib/utils";
import { Croc, type CrocProp } from "./croc";
import { Dragonfly, LilyPad, PEEK_LOOKS, Reeds, Water } from "./habitat";

const CSS = `
.oa *{box-sizing:border-box}
.oa-sun{border-radius:9999px;background:radial-gradient(circle,#FFE3A3 0%,#FFC46B 62%,#FFB04F 100%);box-shadow:0 0 90px 30px rgba(255,196,107,.45);animation:oaGlow 5s ease-in-out infinite}
.oa-moon{border-radius:9999px;background:#F4EBD8;box-shadow:0 0 70px 20px rgba(244,235,216,.25),inset -14px -6px 0 0 #E2D6BC}
.oa-star{position:absolute;width:3px;height:3px;border-radius:9999px;background:#F4EBD8;animation:oaTwinkle 3s ease-in-out infinite}
.oa-palm{transform-origin:50% 100%;animation:oaSway 6s ease-in-out infinite}
.oa-float{animation:oaFloat 4.5s ease-in-out infinite}
.oa-ripple{position:absolute;border:2px solid var(--sec-jobs, #7AA6C2);border-radius:50%;opacity:0;animation:oaRipple 3.6s ease-out infinite}
.oa-spark{position:absolute;width:10px;height:10px;animation:oaSpark 2.6s ease-in-out infinite}
.oa-spark::before,.oa-spark::after{content:"";position:absolute;left:50%;top:50%;background:#FFF8E8;border-radius:2px;transform:translate(-50%,-50%)}
.oa-spark::before{width:10px;height:2px}.oa-spark::after{width:2px;height:10px}
.oa-fish{animation:oaFish 7s ease-in-out infinite}
.oa-z{position:absolute;font:600 18px/1 var(--font-sans, sans-serif);color:#F4EBD8;opacity:0;animation:oaZ 4s ease-in-out infinite}
@keyframes oaGlow{0%,100%{transform:scale(1)}50%{transform:scale(1.05)}}
@keyframes oaTwinkle{0%,100%{opacity:.2}50%{opacity:1}}
@keyframes oaSway{0%,100%{transform:rotate(-2.5deg)}50%{transform:rotate(2.5deg)}}
@keyframes oaFloat{0%,100%{transform:translate(-50%,0) rotate(-2deg)}50%{transform:translate(calc(-50% + 10px),6px) rotate(2deg)}}
@keyframes oaRipple{0%{transform:scale(.3);opacity:.7}100%{transform:scale(1.8);opacity:0}}
@keyframes oaSpark{0%,100%{opacity:0;transform:scale(.4)}50%{opacity:1;transform:scale(1)}}
@keyframes oaFish{0%,70%,100%{opacity:0;transform:translate(0,30px) rotate(0)}78%{opacity:1;transform:translate(24px,-34px) rotate(-30deg)}86%{opacity:1;transform:translate(50px,-6px) rotate(40deg)}92%{opacity:0;transform:translate(60px,30px) rotate(70deg)}}
@keyframes oaZ{0%{opacity:0;transform:translate(0,0) scale(.6)}30%{opacity:1}100%{opacity:0;transform:translate(26px,-50px) scale(1.2)}}
@media (prefers-reduced-motion:reduce){.oa *{animation:none!important}}
`;

function Palm({ className, style, flip, night }: { className?: string; style?: React.CSSProperties; flip?: boolean; night?: boolean }) {
  const leaf = night ? "#2F4A39" : "#3F6B4E";
  const leaf2 = night ? "#3A5A45" : "#5C8C63";
  const trunk = night ? "#5A4733" : "#8A6A45";
  return (
    <svg aria-hidden viewBox="0 0 160 260" className={cn("oa-palm", className)} style={style}>
      <g transform={flip ? "translate(160 0) scale(-1 1)" : undefined}>
        <path d="M86 258 C84 200 78 140 92 70" fill="none" stroke={trunk} strokeWidth="11" strokeLinecap="round" />
        {[96, 120, 150, 184, 214].map((y) => <path key={y} d={`M${80 + (258 - y) * 0.03} ${y} l14 -4`} stroke="#6B5235" strokeWidth="2" opacity=".5" />)}
        <path d="M92 70 C60 44 26 52 4 78 C34 64 60 66 92 74 Z" fill={leaf} />
        <path d="M92 70 C112 36 146 34 158 54 C134 48 112 58 94 76 Z" fill={leaf} />
        <path d="M92 70 C80 30 54 12 30 14 C56 26 74 46 90 74 Z" fill={leaf2} />
        <path d="M92 70 C118 58 146 72 156 102 C134 82 114 76 94 76 Z" fill={leaf2} />
        <path d="M92 70 C70 76 50 98 46 126 C62 104 76 88 94 76 Z" fill={leaf} />
        <circle cx="88" cy="76" r="6" fill="#7A5A3A" /><circle cx="98" cy="78" r="5" fill="#6B4E31" />
      </g>
    </svg>
  );
}

function Ring({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 200 60" className={className}>
      <ellipse cx="100" cy="30" rx="96" ry="26" fill="#E34927" />
      <ellipse cx="100" cy="27" rx="60" ry="13" fill="var(--sec-jobs-soft, #CFE2EC)" />
      {[[-72, 4], [-24, -18], [36, -18], [76, 4]].map(([x, y], i) => <ellipse key={i} cx={100 + x} cy={30 + y * 0.6} rx="14" ry="9" fill="#FFF4E2" />)}
    </svg>
  );
}

/**
 * Peek's oasis: the full-width resting scene for Today when there's no briefing yet.
 * Day: palms, a warm sun and Peek floating on a ring in sunglasses. Night: moon, stars and Peek dozing.
 */
export function Oasis({ night, crocProp, className }: { night?: boolean; crocProp?: CrocProp; className?: string }) {
  const stars = Array.from({ length: 22 }, (_, i) => ({ left: `${(i * 41) % 100}%`, top: `${(i * 23) % 55}%`, delay: `${(i % 7) * 0.4}s` }));
  const sparks = [[22, 72], [38, 82], [63, 76], [80, 86], [52, 90]];
  return (
    <div aria-hidden className={cn("oa relative h-[360px] rounded-[20px] overflow-hidden", className)}
      style={{ background: night ? "linear-gradient(180deg,#1D2420 0%,#26322B 58%,#2C3A33 100%)" : "linear-gradient(180deg,#F8E7C6 0%,#F7EEDB 46%,#E8EFE6 100%)" }}>
      <style>{CSS}</style>
      {night ? (
        <>
          {stars.map((s, i) => <span key={i} className="oa-star" style={{ left: s.left, top: s.top, animationDelay: s.delay }} />)}
          <div className="oa-moon absolute right-[16%] top-9 h-16 w-16" />
        </>
      ) : (
        <div className="oa-sun absolute right-[15%] top-8 h-24 w-24" />
      )}
      {/* Sand banks either side, the palms rooted in them */}
      <div className="absolute -left-10 bottom-[52px] h-[90px] w-[46%] rounded-[50%]" style={{ background: night ? "#3B3A2C" : "#EED9AE" }} />
      <div className="absolute -right-10 bottom-[52px] h-[80px] w-[40%] rounded-[50%]" style={{ background: night ? "#3B3A2C" : "#EED9AE" }} />
      <Palm night={night} className="absolute left-[4%] bottom-[96px] h-[250px] w-[150px]" />
      <Palm night={night} flip className="absolute left-[15%] bottom-[104px] h-[190px] w-[114px]" style={{ animationDelay: "-2s" }} />
      <Palm night={night} flip className="absolute right-[5%] bottom-[92px] h-[230px] w-[140px]" style={{ animationDelay: "-3.4s" }} />
      <Reeds className="absolute right-[24%] bottom-[70px] h-[110px] w-[60px]" />
      <Reeds flip rushes={1} className="absolute left-[30%] bottom-[70px] h-[90px] w-[50px]" />
      {/* The pool */}
      <Water className="absolute inset-x-0 bottom-0 h-[110px]" />
      {!night && sparks.map(([x, y], i) => <span key={i} className="oa-spark" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${i * 0.5}s` }} />)}
      {[0, 1, 2].map((i) => <span key={i} className="oa-ripple" style={{ left: "calc(50% - 110px)", bottom: 24, width: 220, height: 40, animationDelay: `${i * 1.2}s` }} />)}
      <LilyPad flower className="absolute left-[24%] bottom-[30px] w-16" />
      <LilyPad flip className="absolute right-[28%] bottom-[16px] w-12" />
      <LilyPad flower flip className="absolute right-[12%] bottom-[40px] w-10" />
      {!night && (
        <svg viewBox="0 0 30 16" className="oa-fish absolute left-[66%] bottom-[40px] w-8"><path d="M2 8 Q12 0 22 8 Q12 16 2 8 Z M22 8 L29 2 L29 14 Z" fill="#FFB04F" /></svg>
      )}
      {!night && <Dragonfly className="absolute left-[40%] top-[18%] w-9" />}
      {/* Peek, floating */}
      <div className="oa-float absolute left-1/2 bottom-[14px] w-[260px]">
        <Ring className="absolute inset-x-0 bottom-[6px] w-full" />
        <div className={cn("relative mx-auto", night ? "w-[210px] -mb-2" : "w-[250px] mb-[10px]")}>
          {night ? (
            <Croc {...PEEK_LOOKS.dozer} prop={crocProp ?? "nightcap"} label="Peek dozing on a ring in the oasis" className="w-full" />
          ) : (
            <Croc {...PEEK_LOOKS.basker} prop={crocProp ?? "sunglasses"} label="Peek lounging on a ring in the oasis, sunglasses on" className="w-full" />
          )}
        </div>
        {night && [0, 1, 2].map((i) => <span key={i} className="oa-z" style={{ right: 30, top: -10, animationDelay: `${i * 1.3}s` }}>z</span>)}
      </div>
    </div>
  );
}
