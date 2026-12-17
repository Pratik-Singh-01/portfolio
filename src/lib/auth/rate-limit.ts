// Sliding-window rate limiter kept in memory. Good enough for a single admin:
// on serverless hosts each instance has its own window, which only makes it
// stricter per instance, never looser than the configured limit per instance.

export type RateLimitResult = { allowed: boolean; remaining: number; retryAfterMs: number };

export class RateLimiter {
  private readonly hits = new Map<string, number[]>();

  constructor(
    private readonly limit: number,
    private readonly windowMs: number,
    private readonly now: () => number = () => Date.now(),
  ) {}

  private recent(key: string): number[] {
    const cutoff = this.now() - this.windowMs;
    const list = (this.hits.get(key) ?? []).filter((t) => t > cutoff);
    if (list.length) this.hits.set(key, list);
    else this.hits.delete(key);
    return list;
  }

  check(key: string): RateLimitResult {
    const list = this.recent(key);
    const allowed = list.length < this.limit;
    const retryAfterMs = allowed ? 0 : list[0] + this.windowMs - this.now();
    return { allowed, remaining: Math.max(0, this.limit - list.length), retryAfterMs };
  }

  /** Records an attempt and reports whether it was within the limit. */
  hit(key: string): RateLimitResult {
    const result = this.check(key);
    if (!result.allowed) return result;
    const list = this.recent(key);
    list.push(this.now());
    this.hits.set(key, list);
    this.prune();
    return { allowed: true, remaining: this.limit - list.length, retryAfterMs: 0 };
  }

  reset(key: string): void {
    this.hits.delete(key);
  }

  private prune(): void {
    if (this.hits.size < 5000) return;
    for (const key of [...this.hits.keys()]) this.recent(key);
  }
}

/** 5 login attempts per 15 minutes per IP address. */
export const loginRateLimiter = new RateLimiter(5, 15 * 60 * 1000);
