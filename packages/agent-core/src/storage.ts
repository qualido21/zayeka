/**
 * Minimal async KV storage behind the in-memory stores, so sessions/reservations/booked slots
 * survive serverless instance churn (demonstrated failing on Vercel: "Session not found" when a
 * follow-up request landed on a different instance — see docs/TEST_PLAN.md production finding).
 *
 * Backend selection (per process, decided once):
 *  - KV_REST_API_URL + KV_REST_API_TOKEN (Vercel Marketplace Upstash) or
 *    UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN set  -> Upstash Redis over REST
 *  - otherwise                                              -> in-memory Map (single-process only)
 *
 * The REST protocol is used directly via fetch (POST https://<host>/pipeline with ["CMD", ...]
 * arrays) — no client dependency, and REST is the serverless-safe transport (no TCP pooling).
 */

export interface KVStorage {
  get(key: string): Promise<string | null>;
  /** ttlSeconds omitted = persist until deleted. */
  set(key: string, value: string, opts?: { ttlSeconds?: number }): Promise<void>;
  del(key: string): Promise<void>;
  exists(key: string): Promise<boolean>;
}

class MemoryStorage implements KVStorage {
  private data = new Map<string, { value: string; expiresAt?: number }>();

  private live(key: string): { value: string; expiresAt?: number } | undefined {
    const entry = this.data.get(key);
    if (entry?.expiresAt !== undefined && entry.expiresAt <= Date.now()) {
      this.data.delete(key);
      return undefined;
    }
    return entry;
  }

  async get(key: string): Promise<string | null> {
    return this.live(key)?.value ?? null;
  }

  async set(key: string, value: string, opts?: { ttlSeconds?: number }): Promise<void> {
    this.data.set(key, {
      value,
      expiresAt: opts?.ttlSeconds !== undefined ? Date.now() + opts.ttlSeconds * 1000 : undefined,
    });
  }

  async del(key: string): Promise<void> {
    this.data.delete(key);
  }

  async exists(key: string): Promise<boolean> {
    return this.live(key) !== undefined;
  }
}

class UpstashRedisStorage implements KVStorage {
  constructor(
    private url: string,
    private token: string
  ) {}

  private async command<T>(cmd: (string | number)[]): Promise<T> {
    const res = await fetch(this.url, {
      method: "POST",
      headers: { Authorization: `Bearer ${this.token}`, "Content-Type": "application/json" },
      body: JSON.stringify(cmd),
    });
    if (!res.ok) {
      throw new Error(`Redis REST error ${res.status}: ${(await res.text()).slice(0, 200)}`);
    }
    const data = (await res.json()) as { result?: T; error?: string };
    if (data.error) throw new Error(`Redis error: ${data.error}`);
    return data.result as T;
  }

  async get(key: string): Promise<string | null> {
    return this.command<string | null>(["GET", key]);
  }

  async set(key: string, value: string, opts?: { ttlSeconds?: number }): Promise<void> {
    await this.command(
      opts?.ttlSeconds !== undefined ? ["SET", key, value, "EX", opts.ttlSeconds] : ["SET", key, value]
    );
  }

  async del(key: string): Promise<void> {
    await this.command(["DEL", key]);
  }

  async exists(key: string): Promise<boolean> {
    return (await this.command<number>(["EXISTS", key])) === 1;
  }
}

function createStorage(): KVStorage {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) {
    return new UpstashRedisStorage(url, token);
  }
  if (process.env.NODE_ENV === "production") {
    console.warn(
      "[storage] No Redis env vars (KV_REST_API_URL/KV_REST_API_TOKEN) — using in-memory storage. " +
        "On serverless platforms sessions and reservations will NOT survive across instances."
    );
  }
  return new MemoryStorage();
}

// Cached on globalThis so the memory backend survives Next.js dev-server HMR reloads.
const globalForStorage = globalThis as unknown as { __agentCoreStorage?: KVStorage };

export const storage: KVStorage = globalForStorage.__agentCoreStorage ?? createStorage();

if (process.env.NODE_ENV !== "production") {
  globalForStorage.__agentCoreStorage = storage;
}
