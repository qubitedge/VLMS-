type Rule = { max: number; windowMs: number };

/**
 * Counts calls per key in fixed windows. `hit` returns 0 when the call is allowed,
 * otherwise the seconds until the next one is.
 */
export function createLimiter({ max, windowMs }: Rule) {
  const windows = new Map<string, { count: number; resetAt: number }>();
  return function hit(key: string, now = Date.now()): number {
    if (windows.size > 5000) for (const [k, w] of windows) if (w.resetAt <= now) windows.delete(k);
    const w = windows.get(key);
    if (!w || w.resetAt <= now) {
      windows.set(key, { count: 1, resetAt: now + windowMs });
      return 0;
    }
    if (w.count >= max) return Math.ceil((w.resetAt - now) / 1000);
    w.count++;
    return 0;
  };
}

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

// A whole lab often shares one college IP address, so the per-address limits leave room for a class
// ponytail: counted in memory, so each server instance has its own count and a restart clears it.
// If someone still gets through, move the counts to a shared store or add a Vercel Firewall rule.
const perMinute = createLimiter({ max: 20, windowMs: MINUTE });
const perDay = createLimiter({ max: 400, windowMs: DAY });
const everyone = createLimiter({ max: 3000, windowMs: DAY });

/** Message to show instead of an answer, or null when the question may go to Groq. */
export function chatLimitMessage(ip: string, now = Date.now()): string | null {
  const wait = perMinute(ip, now);
  if (wait) return `That's a lot of questions at once. Please try again in ${wait} seconds.`;
  if (perDay(ip, now) || everyone("all", now))
    return "The assistant has reached its question limit for today. Please try again tomorrow.";
  return null;
}

/** Drops the oldest messages once the conversation passes `maxChars`; always keeps the last one. */
export function recentMessages<T extends { content: string }>(
  messages: T[],
  maxChars = 12_000,
): T[] {
  let total = 0;
  let start = messages.length;
  while (start > 0 && (total += messages[start - 1].content.length) <= maxChars) start--;
  return messages.slice(Math.min(start, messages.length - 1));
}
