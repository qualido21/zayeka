/** Minimal structured logging (PRD §13 observability): one JSON line per event to stdout, so any
 *  log collector (or plain `grep saffron.`) can filter and parse without a logging framework.
 *  No PII exists in the system by design, so events can safely log everything they're given. */
export function logEvent(event: string, fields: Record<string, unknown> = {}): void {
  console.log(JSON.stringify({ ts: new Date().toISOString(), event: `saffron.${event}`, ...fields }));
}
