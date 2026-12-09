import * as React from "react";
import { useParams, Link, useLocation } from "wouter";
import { useGetDigest, useSubmitFeedback, getGetDigestQueryKey } from "@workspace/api-client-react";
import { format } from "date-fns";
import { ThumbsUp, ThumbsDown, ArrowLeft, ArrowRight, ArrowUpRight, FoldVertical } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { useQueryClient } from "@tanstack/react-query";
import { cn } from "@/lib/utils";
import { PressButton } from "@/components/press/primitives";
import { Croc } from "@/components/press/croc";
import { flattenStories, readMinutes, storyHref, sectionColour, type EditionStory } from "@/lib/press";

type Rate = (storyId: number, rating: "up" | "down") => void;

function Feedback({ story, rate, className }: { story: EditionStory; rate: Rate; className?: string }) {
  return (
    <div className={cn("flex items-center gap-0.5", className)}>
      <PressButton
        variant="ghost" size="sm" aria-label="More like this" title="More like this"
        aria-pressed={story.userFeedback === "up"}
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); rate(story.id, "up"); }}
        className={cn("w-8 px-0", story.userFeedback === "up" && "bg-sage-soft text-sage hover:bg-sage-soft hover:text-sage")}
        icon={<ThumbsUp className="h-4 w-4" strokeWidth={1.75} />}
      />
      <PressButton
        variant="ghost" size="sm" aria-label="Less like this" title="Less like this"
        aria-pressed={story.userFeedback === "down"}
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); rate(story.id, "down"); }}
        className={cn("w-8 px-0", story.userFeedback === "down" && "bg-paper-sunk text-danger hover:bg-paper-sunk hover:text-danger")}
        icon={<ThumbsDown className="h-4 w-4" strokeWidth={1.75} />}
      />
    </div>
  );
}

/** Small-caps section label over a rule, as a paper heads its pages. */
function Rubric({ children, colour, aside, className }: { children: React.ReactNode; colour?: string; aside?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex items-end justify-between gap-4 border-b-2 pb-2", className)} style={{ borderColor: colour ?? "var(--ink)" }}>
      <h2 className="font-sans text-[12px] md:text-[13px] font-bold uppercase tracking-[0.18em]" style={{ color: colour ?? "var(--ink)" }}>{children}</h2>
      {aside && <span className="t-caption">{aside}</span>}
    </div>
  );
}

function Byline({ story }: { story: EditionStory }) {
  return <span className="t-caption">{story.sourceName} · {readMinutes(story)} min read</span>;
}

/** Fold the paper: it creases, folds away, and Today opens. */
const FoldContext = React.createContext<null | (() => void)>(null);

function FoldButton({ variant = "secondary", label = "Fold", className }: { variant?: "primary" | "secondary"; label?: string; className?: string }) {
  const fold = React.useContext(FoldContext);
  const button = (
    <PressButton
      variant={variant} size="sm" className={className} title="Fold the paper and go back to Today"
      onClick={fold ?? undefined}
      icon={<FoldVertical className="h-4 w-4" strokeWidth={1.75} />}
    >
      {label}
    </PressButton>
  );
  return fold ? button : <Link href="/">{button}</Link>;
}

/** Reading text: the paper's serif, set loose. */
const read = "font-news text-ink-2 text-[17px] leading-[28px] md:text-[18px] md:leading-[30px]";

const headline = "font-news font-semibold text-ink tracking-[-0.015em]";
const card = "rounded-[20px] bg-paper-raised";
const kicker = "font-sans text-[11px] md:text-[12px] font-bold uppercase tracking-[0.18em]";

export default function DigestView() {
  const params = useParams();
  const id = parseInt(params.id || "0", 10);
  const { data: digest, isLoading } = useGetDigest(id, { query: { enabled: !!id, queryKey: getGetDigestQueryKey(id) } });
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const feedbackMutation = useSubmitFeedback({
    mutation: {
      onSuccess: () => {
        toast({ title: "Got it", description: "We’ll tune tomorrow’s edition with that." });
        queryClient.invalidateQueries({ queryKey: getGetDigestQueryKey(id) });
      },
      onError: () => toast({ title: "Couldn’t save that", description: "Try again in a moment.", variant: "destructive" }),
    },
  });
  const rate: Rate = (storyId, rating) => feedbackMutation.mutate({ data: { storyId, rating } });
  const stories = React.useMemo(() => flattenStories(digest?.sections), [digest]);

  const [, navigate] = useLocation();
  const paperRef = React.useRef<HTMLDivElement>(null);
  const [fold, setFold] = React.useState<null | { origin: string; crease: number }>(null);
  const foldPaper = React.useCallback(() => {
    const el = paperRef.current;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (!el || reduce) { navigate("/"); return; }
    // crease across the middle of what is on screen
    const rect = el.getBoundingClientRect();
    const mid = window.innerHeight / 2 - rect.top;
    setFold({ origin: `50% ${Math.max(0, mid)}px`, crease: window.innerHeight / 2 });
    window.setTimeout(() => navigate("/"), 820);
  }, [navigate]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-full rounded-xl" />
        <div className="grid lg:grid-cols-12 gap-6">
          <Skeleton className="lg:col-span-3 h-[420px] rounded-[20px]" />
          <Skeleton className="lg:col-span-6 h-[420px] rounded-[20px]" />
          <Skeleton className="lg:col-span-3 h-[420px] rounded-[20px]" />
        </div>
      </div>
    );
  }

  if (!digest) {
    return (
      <div className="max-w-[560px] mx-auto pt-12 text-center">
        <Croc mood="worried" className="mx-auto w-28 mb-4" />
        <h1 className={cn(headline, "text-[32px] leading-[38px]")}>This edition is out of print</h1>
        <p className="t-body-sm mt-2">We couldn’t find it. It may be older than your archive keeps.</p>
        <div className="mt-6 flex justify-center gap-2">
          <FoldButton variant="primary" label="Back to Today" />
          <Link href="/archive"><PressButton variant="secondary" size="sm" icon={<ArrowLeft className="h-4 w-4" />}>Past editions</PressButton></Link>
        </div>
      </div>
    );
  }

  const inSection = (t: string) => stories.filter((s) => s.sectionType === t);
  const takeaway = inSection("how_i_ai")[0];
  const top = inSection("top_stories").slice(0, 5);
  const [lead, ...more] = top;
  const jobs = inSection("jobs").slice(0, 6);
  const rest = digest.sections.filter((s) => !["top_stories", "how_i_ai", "jobs"].includes(s.sectionType) && s.stories.length > 0);
  const minutes = stories.reduce((n, s) => n + readMinutes(s), 0);
  const date = new Date(digest.date + "T12:00:00");

  return (
    <FoldContext.Provider value={foldPaper}>
    {fold && (
      <div aria-hidden className="paper-crease pointer-events-none fixed inset-x-0 z-40 h-24 -translate-y-1/2" style={{ top: fold.crease }} />
    )}
    <div
      ref={paperRef}
      className={cn("pb-10", fold ? "paper-fold" : "animate-in fade-in duration-500")}
      style={fold ? { transformOrigin: fold.origin } : undefined}
    >
      {/* Dateline: fold on the left, the date in the middle, the size of the paper on the right */}
      <div className="grid grid-cols-[auto_1fr_auto] items-center gap-4 border-b border-ink pb-3">
        <FoldButton />
        <span className="text-center font-sans text-[11px] md:text-[12px] font-semibold uppercase tracking-[0.14em] text-ink-2 truncate">
          <span className="sm:hidden">{format(date, "EEE d MMM")}</span><span className="hidden sm:inline">{format(date, "EEEE d MMMM yyyy")}</span><span className="hidden md:inline"> · No. {digest.id}</span>
        </span>
        <span className="font-sans text-[11px] md:text-[12px] font-semibold uppercase tracking-[0.14em] text-ink-2 tabular-nums text-right">
          {digest.storyCount}<span className="hidden sm:inline"> stories</span> · {minutes} min
        </span>
      </div>
      {digest.intro && (
        <p className="font-news italic text-ink-2 text-[19px] leading-[29px] md:text-[23px] md:leading-[34px] text-center max-w-[780px] mx-auto mt-7 md:mt-9" style={{ textWrap: "balance" } as React.CSSProperties}>
          {digest.intro}
        </p>
      )}

      {/* Front page: in brief · lead · takeaway, each its own card */}
      <section className="mt-8 md:mt-10 grid gap-4 md:gap-6 lg:grid-cols-12 items-start">
        {lead && (
          <article className={cn(card, "order-1 lg:order-2 lg:col-span-6 p-6 md:p-9")}>
            <div className={kicker} style={{ color: sectionColour("top_stories") }}>Top story</div>
            <Link href={storyHref(digest.id, lead)}>
              <h1 className={cn(headline, "mt-3 font-bold text-[36px] leading-[40px] md:text-[54px] md:leading-[56px] tracking-[-0.025em] hover:text-sage cursor-pointer transition-colors")} style={{ textWrap: "balance" } as React.CSSProperties}>{lead.headline}</h1>
            </Link>
            <p className="font-news mt-5 text-ink text-[19px] leading-[31px] md:text-[21px] md:leading-[35px] first-letter:float-left first-letter:font-bold first-letter:text-[68px] first-letter:leading-[56px] md:first-letter:text-[84px] md:first-letter:leading-[68px] first-letter:mr-2.5 first-letter:mt-1 first-letter:text-sage">{lead.summary}</p>
            {lead.takeaways?.length > 0 && (
              <ul className="mt-6 space-y-2">
                {lead.takeaways.map((t, i) => (
                  <li key={i} className="flex gap-3 rounded-xl bg-paper px-4 py-3 t-body-sm text-ink">
                    <span className="font-news font-bold text-sage tabular-nums">{i + 1}</span>{t}
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-6 pt-4 border-t border-border flex items-center justify-between gap-3">
              <Byline story={lead} />
              <div className="flex items-center gap-1">
                <Feedback story={lead} rate={rate} />
                <Link href={storyHref(digest.id, lead)}><PressButton size="sm" icon={<ArrowRight className="h-4 w-4" />}>Read</PressButton></Link>
              </div>
            </div>
          </article>
        )}

        {top.length > 0 && (
          <aside className={cn(card, "order-3 lg:order-1 lg:col-span-3 p-5 md:p-6")}>
            <Rubric>In brief</Rubric>
            <ol className="mt-1">
              {top.map((s, i) => (
                <li key={s.id} className="border-b border-border last:border-0">
                  <Link href={storyHref(digest.id, s)}>
                    <div className="group flex gap-3 py-3.5 cursor-pointer">
                      <span className="font-news font-bold text-[26px] leading-[24px] text-sage tabular-nums w-5 shrink-0">{i + 1}</span>
                      <div className="min-w-0">
                        <div className={cn(headline, "text-[17px] leading-[22px] group-hover:text-sage transition-colors")}>{s.headline}</div>
                        {s.whyItMatters && <div className="font-news italic mt-1 text-ink-2 text-[15px] leading-[22px]">{s.whyItMatters}</div>}
                      </div>
                    </div>
                  </Link>
                </li>
              ))}
            </ol>
          </aside>
        )}

        {takeaway && (
          <aside className="order-2 lg:order-3 lg:col-span-3 rounded-[20px] bg-sage-soft p-5 md:p-6">
            <div className={cn(kicker, "text-sage")}>Takeaway of the day</div>
            <Link href={storyHref(digest.id, takeaway)}>
              <h3 className={cn(headline, "mt-3 text-[23px] leading-[28px] hover:opacity-75 cursor-pointer transition-opacity")}>{takeaway.headline}</h3>
            </Link>
            {takeaway.takeaways?.length > 0 && (
              <ol className="mt-4 space-y-3">
                {takeaway.takeaways.map((t, i) => (
                  <li key={i} className="flex gap-3 font-news text-ink text-[16px] leading-[25px]">
                    <span className="font-news font-bold text-sage tabular-nums shrink-0">{i + 1}.</span>{t}
                  </li>
                ))}
              </ol>
            )}
            <div className="mt-5 pt-3 border-t border-sage/25 flex items-center justify-between gap-2">
              <span className="t-caption truncate">{takeaway.sourceName}</span>
              <Feedback story={takeaway} rate={rate} />
            </div>
          </aside>
        )}
      </section>

      {/* The rest of the top five, as cards */}
      {more.length > 0 && (
        <section className="mt-12 md:mt-14">
          <Rubric aside="Ranked for you">More top stories</Rubric>
          <div className="mt-5 grid gap-4 md:gap-6 md:grid-cols-2">
            {more.map((s, i) => (
              <article key={s.id} className={cn(card, "group p-6 md:p-7 flex flex-col")}>
                <div className="flex items-start justify-between gap-3">
                  <span className="font-news font-bold italic text-[30px] leading-[30px] text-ink-3 tabular-nums">{i + 2}</span>
                  <Feedback story={s} rate={rate} className="-mr-1.5 -mt-1" />
                </div>
                <Link href={storyHref(digest.id, s)}>
                  <h3 className={cn(headline, "mt-3 text-[24px] leading-[29px] md:text-[27px] md:leading-[32px] hover:text-sage cursor-pointer transition-colors")} style={{ textWrap: "balance" } as React.CSSProperties}>{s.headline}</h3>
                </Link>
                <p className={cn(read, "mt-3")}>{s.summary}</p>
                <div className="mt-auto pt-4"><Byline story={s} /></div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Sections: one card each, headed in its colour */}
      {rest.length > 0 && (
        <section className="mt-12 md:mt-14 grid gap-4 md:gap-6 md:grid-cols-2 lg:grid-cols-3 items-start">
          {rest.map((sec) => (
            <div key={sec.id} className={cn(card, "p-5 md:p-6 border-t-4")} style={{ borderTopColor: sectionColour(sec.sectionType) }}>
              <Rubric colour={sectionColour(sec.sectionType)} aside={sec.stories.length + (sec.stories.length === 1 ? " story" : " stories")}>{sec.title}</Rubric>
              <ul>
                {stories.filter((s) => s.sectionType === sec.sectionType).map((s) => (
                  <li key={s.id} className="py-5 border-b border-dashed border-ink-3/30 last:border-0 last:pb-0">
                    <Link href={storyHref(digest.id, s)}>
                      <h4 className={cn(headline, "text-[19px] leading-[25px] hover:text-sage cursor-pointer transition-colors")}>{s.headline}</h4>
                    </Link>
                    <p className={cn(read, "mt-2 text-[16px] leading-[27px] md:text-[17px] md:leading-[28px]")}>{s.summary}</p>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <Byline story={s} />
                      <Feedback story={s} rate={rate} className="-mr-1.5" />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}

      {/* Classifieds */}
      {jobs.length > 0 && (
        <section className="mt-12 md:mt-14">
          <Rubric colour={sectionColour("jobs")} aside="From your newsletters">Classifieds · Roles you might like</Rubric>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {jobs.map((j) => (
              <div key={j.id} className="rounded-2xl border border-dashed border-ink-3/40 bg-paper-raised/60 p-4 flex flex-col">
                <div className="font-sans text-[11px] font-bold uppercase tracking-[0.14em] text-ink-3">{j.sourceName}</div>
                <div className={cn(headline, "mt-1.5 text-[17px] leading-[22px]")}>{j.headline}</div>
                <p className="t-caption mt-1 text-ink-2 line-clamp-2">{j.summary}</p>
                {j.sourceUrl && (
                  <a href={j.sourceUrl} target="_blank" rel="noopener noreferrer" className="mt-auto pt-3">
                    <PressButton variant="ghost" size="sm" className="-ml-3" icon={<ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />}>Apply</PressButton>
                  </a>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Colophon: fold the paper away */}
      <footer className="mt-16 border-t-[3px] border-double border-ink pt-8 flex flex-col items-center text-center">
        <Croc mood="done" prop="newspaper" className="w-20" />
        <p className={cn(headline, "font-bold text-[28px] leading-[32px] mt-3")}>That’s the paper.</p>
        <p className="t-caption mt-1">Thumbs on any story tune tomorrow’s edition.</p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <FoldButton variant="primary" label="Fold the paper" />
          <Link href="/archive"><PressButton variant="secondary" size="sm" icon={<ArrowLeft className="h-4 w-4" />}>Past editions</PressButton></Link>
        </div>
      </footer>
    </div>
    </FoldContext.Provider>
  );
}
