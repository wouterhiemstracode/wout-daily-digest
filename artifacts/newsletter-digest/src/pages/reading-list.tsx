import * as React from "react";
import { Link } from "wouter";
import { ArrowRight, Check } from "lucide-react";
import { useGetLatestDigest, ApiError } from "@workspace/api-client-react";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { Croc } from "@/components/press/croc";
import { PressButton } from "@/components/press/primitives";
import { SectionKicker, SourceAvatar } from "@/components/press/stories";
import { flattenStories, readMinutes, storyHref, uniqueStories, type EditionStory } from "@/lib/press";

const READ_KEY = "wout.daily:read";

/** Stories you've opened from the list, kept on this device. */
function useReadStories() {
  const [read, setRead] = React.useState<number[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(READ_KEY) ?? "[]");
    } catch {
      return [];
    }
  });
  const mark = (id: number) =>
    setRead((r) => {
      const next = r.includes(id) ? r : [...r, id];
      try {
        localStorage.setItem(READ_KEY, JSON.stringify(next));
      } catch {
        // private mode: lasts for this visit
      }
      return next;
    });
  return { read, mark };
}

/** Reading list: the stories you kept while sorting, to come back to tonight. */
export default function ReadingList() {
  const { data: digest, isLoading, isError, error, refetch } = useGetLatestDigest();
  const failed = isError && !(error instanceof ApiError && error.status === 404);
  const stories = React.useMemo(() => uniqueStories(flattenStories(digest?.sections)), [digest]);
  const kept = stories.filter((s) => s.userFeedback === "up");
  const unsorted = stories.filter((s) => !s.userFeedback).length;
  const { read, mark } = useReadStories();
  const toRead = kept.filter((s) => !read.includes(s.id));
  const done = kept.filter((s) => read.includes(s.id));
  const minutes = toRead.reduce((n, s) => n + readMinutes(s), 0);

  return (
    <div className="max-w-[760px] mx-auto">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8">
        <div>
          <div className="t-meta">{digest ? `Edition ${digest.id} · ${toRead.length} to read · about ${minutes} min` : " "}</div>
          <h1 className="t-h1 text-ink mt-2 flex items-center gap-3">
            Reading list <Croc mood="reading" prop="glasses" className="w-16" />
          </h1>
          <p className="t-standfirst mt-2 max-w-[52ch]">The stories you kept from today’s briefing, ready when you are.</p>
        </div>
        {digest && toRead[0] && (
          <Link href={storyHref(digest.id, toRead[0])}>
            <span className="shrink-0 self-start md:self-auto" onClick={() => mark(toRead[0].id)}>
              <PressButton variant="primary" icon={<ArrowRight className="h-4 w-4" strokeWidth={2} />}>Start reading</PressButton>
            </span>
          </Link>
        )}
      </header>

      {isLoading ? (
        <div className="space-y-2">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-[88px] rounded-2xl" />)}</div>
      ) : failed ? (
        <div role="alert" className="rounded-[20px] bg-paper-raised px-6 py-12 text-center">
          <Croc mood="worried" pose="card" className="mx-auto w-28 mb-4" />
          <h2 className="t-h3 text-ink">Couldn’t load your reading list</h2>
          <p className="t-body-sm mt-2">Your kept stories are safe. Try again in a moment.</p>
          <PressButton variant="primary" size="sm" className="mt-5" onClick={() => refetch()}>Try again</PressButton>
        </div>
      ) : kept.length === 0 ? (
        <div className="rounded-[20px] bg-paper-raised px-6 py-12 text-center">
          <Croc mood="curious" pose="card" className="mx-auto w-28 mb-4" />
          <h2 className="t-h3 text-ink">Nothing kept yet</h2>
          <p className="t-body-sm mt-2 max-w-[44ch] mx-auto">
            {unsorted > 0 ? `Sort today’s briefing and the stories you keep land here. ${unsorted} still to sort.` : "Stories you keep while sorting land here."}
          </p>
          <Link href="/"><span><PressButton variant="primary" size="sm" className="mt-5">Sort today’s briefing</PressButton></span></Link>
        </div>
      ) : (
        <>
          {toRead.length === 0 ? (
            <div role="status" className="mb-6 flex items-center gap-4 rounded-[20px] bg-sage-soft px-6 py-4">
              <Croc mood="proud" className="w-14 shrink-0" />
              <div>
                <div className="t-label text-ink">All read</div>
                <div className="t-caption">You’ve read everything you kept today.</div>
              </div>
            </div>
          ) : (
            <ul className="rounded-[20px] bg-paper-raised p-2">
              {toRead.map((s) => <Row key={s.id} story={s} digestId={digest!.id} onOpen={() => mark(s.id)} />)}
            </ul>
          )}
          {done.length > 0 && (
            <>
              <h2 className="t-label text-ink-2 mt-10 mb-3">Read · {done.length}</h2>
              <ul className="rounded-[20px] bg-paper-raised p-2">
                {done.map((s) => <Row key={s.id} story={s} digestId={digest!.id} read />)}
              </ul>
            </>
          )}
          {unsorted > 0 && (
            <p className="t-caption mt-6">
              {unsorted} {unsorted === 1 ? "story" : "stories"} still to sort ·{" "}
              <Link href="/"><span className="underline underline-offset-2 hover:text-ink cursor-pointer">Back to Today</span></Link>
            </p>
          )}
        </>
      )}
    </div>
  );
}

function Row({ story, digestId, read, onOpen }: { story: EditionStory; digestId: number; read?: boolean; onOpen?: () => void }) {
  return (
    <li>
      <Link href={storyHref(digestId, story)}>
        <div onClick={onOpen} className={cn("group flex items-center gap-4 px-4 py-3 rounded-xl cursor-pointer hover:bg-paper-sunk transition-colors", read && "opacity-60")}>
          <SourceAvatar name={story.sourceName} className="h-9 w-9 text-[14px]" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 mb-1">
              <SectionKicker story={story} />
            </div>
            <div className="t-label text-ink">{story.headline}</div>
            <div className="t-caption truncate">{story.sourceName} · {readMinutes(story)} min read</div>
          </div>
          {read ? <Check className="h-4 w-4 text-ink-3 shrink-0" strokeWidth={1.75} /> : <ArrowRight className="h-4 w-4 text-ink-3 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" strokeWidth={1.75} />}
        </div>
      </Link>
    </li>
  );
}
