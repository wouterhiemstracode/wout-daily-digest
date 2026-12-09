/**
 * The app icon follows the time of day: lily pad in the morning, beach towel in the
 * afternoon, night edition after dark (local time). Each slot's files are in public/icons/.
 *
 * What it can change: the browser tab's icon (live, re-checked every minute) and the
 * Add to Home Screen icon for someone who installs now. An icon already on a home
 * screen is the one the phone saved when it was added; a web app can't swap it later.
 */
export type TimeSlot = "morning" | "afternoon" | "night";

/** The files in public/icons/ for each slot (512 and 192 also feed the manifest). */
const base = import.meta.env.BASE_URL + "icons/";
export const ICON_FILES: Record<TimeSlot, { big: string; touch: string; tab: string }> = {
  morning: { big: base + "morning-512.png", touch: base + "morning-180.png", tab: base + "tab-morning.png" },
  afternoon: { big: base + "afternoon-512.png", touch: base + "afternoon-180.png", tab: base + "tab-afternoon.png" },
  night: { big: base + "night-512.png", touch: base + "night-180.png", tab: base + "tab-night.png" },
};

export const SLOTS: { id: TimeSlot; name: string; hours: string; from: number }[] = [
  { id: "morning", name: "Lily pad", hours: "5am to noon", from: 5 },
  { id: "afternoon", name: "Beach towel", hours: "Noon to 6pm", from: 12 },
  { id: "night", name: "Night edition", hours: "6pm to 5am", from: 18 },
];

export function timeSlot(d: Date): TimeSlot {
  const h = d.getHours();
  if (h >= 5 && h < 12) return "morning";
  if (h >= 12 && h < 18) return "afternoon";
  return "night";
}

function setLink(rel: string, href: string, type?: string) {
  let el = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement("link");
    el.rel = rel;
    document.head.appendChild(el);
  }
  if (type) el.type = type;
  if (el.getAttribute("href") !== href) el.href = href;
}

export function startTimeIcon() {
  const apply = () => {
    const files = ICON_FILES[timeSlot(new Date())];
    setLink("icon", files.tab, "image/png");
    setLink("apple-touch-icon", files.touch);
  };
  apply();
  window.setInterval(apply, 60_000);
}
