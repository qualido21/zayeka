const WEEKDAY_MONTH_DAY = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric" });

/** Client-side "Weekday, Month Day" formatting for slot/confirmation display (mirrors, but does not
 *  import, agent-core's server-side formatDateLabel — agent-core drags in server-only code). */
export function formatSlotDate(date: string): string {
  const [year, month, day] = date.split("-").map(Number);
  return WEEKDAY_MONTH_DAY.format(new Date(year, month - 1, day, 12, 0, 0));
}

/** Client-side "h:mm AM/PM" formatting (no "IST" suffix — callers append it where needed). */
export function formatSlotTime(time: string): string {
  const [hours, minutes] = time.split(":").map(Number);
  const period = hours >= 12 ? "PM" : "AM";
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${hour12}:${String(minutes).padStart(2, "0")} ${period}`;
}
