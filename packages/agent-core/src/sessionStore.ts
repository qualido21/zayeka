import { randomUUID } from "node:crypto";
import type { Content } from "@saffron-table/ai-clients";
import { storage } from "./storage";
import type { SessionState } from "./types";

// PRD §11 minimal retention: session transcripts live 24h, enforced via KV TTL.
const SESSION_TTL_SECONDS = 24 * 60 * 60;

export type SessionPatch = Partial<Omit<SessionState, "sessionId" | "createdAt" | "slots">> & {
  slots?: Partial<SessionState["slots"]>;
};

function key(sessionId: string): string {
  return `session:${sessionId}`;
}

export class SessionStore {
  async create(): Promise<SessionState> {
    const now = Date.now();
    const session: SessionState = {
      sessionId: randomUUID(),
      slots: {},
      turnCount: 0,
      history: [],
      createdAt: now,
      updatedAt: now,
    };
    await storage.set(key(session.sessionId), JSON.stringify(session), { ttlSeconds: SESSION_TTL_SECONDS });
    return session;
  }

  async get(sessionId: string): Promise<SessionState | undefined> {
    const raw = await storage.get(key(sessionId));
    return raw ? (JSON.parse(raw) as SessionState) : undefined;
  }

  async update(sessionId: string, patch: SessionPatch): Promise<SessionState> {
    const existing = await this.get(sessionId);
    if (!existing) {
      throw new Error(`SessionStore: session ${sessionId} not found`);
    }
    const updated: SessionState = {
      ...existing,
      ...patch,
      slots: patch.slots ? { ...existing.slots, ...patch.slots } : existing.slots,
      updatedAt: Date.now(),
    };
    await storage.set(key(sessionId), JSON.stringify(updated), { ttlSeconds: SESSION_TTL_SECONDS });
    return updated;
  }

  async incrementTurn(sessionId: string): Promise<SessionState> {
    const existing = await this.get(sessionId);
    if (!existing) {
      throw new Error(`SessionStore: session ${sessionId} not found`);
    }
    return this.update(sessionId, { turnCount: existing.turnCount + 1 });
  }

  async appendHistory(sessionId: string, ...contents: Content[]): Promise<SessionState> {
    const existing = await this.get(sessionId);
    if (!existing) {
      throw new Error(`SessionStore: session ${sessionId} not found`);
    }
    return this.update(sessionId, { history: [...existing.history, ...contents] });
  }
}

export const sessionStore = new SessionStore();
