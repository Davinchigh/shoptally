/** Day labels and receipt clocks. Sales are stored as UTC, so clocks use UTC too. */

/** Today's date as YYYY-MM-DD, in the same form the date input uses. */
export const todayIso = () => new Date().toISOString().slice(0, 10);

/** Receipt time, always shown in UTC so a sale does not jump a day on the phone. */
export const clock = (iso: string) =>
  new Date(iso.endsWith("Z") ? iso : iso + "Z").toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  });

/** "Today", or a long weekday date for any other day. */
export function dayLabel(day: string): string {
  return day === todayIso()
    ? "Today"
    : new Date(day + "T12:00:00").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
}
