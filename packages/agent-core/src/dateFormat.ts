const IST_LABEL_FORMATTER = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
});

/** Formats an ISO date (YYYY-MM-DD) as "Weekday, Month Day" for spoken/written confirmation copy. */
export function formatDateLabel(date: string): string {
  const [year, month, day] = date.split("-").map(Number);
  const noonLocal = new Date(year, month - 1, day, 12, 0, 0);
  return IST_LABEL_FORMATTER.format(noonLocal);
}

/** Formats "HH:mm" 24-hour time as "h:mm AM/PM IST". */
export function formatTimeLabel(time: string): string {
  const [hours, minutes] = time.split(":").map(Number);
  const period = hours >= 12 ? "PM" : "AM";
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${hour12}:${String(minutes).padStart(2, "0")} ${period} IST`;
}
