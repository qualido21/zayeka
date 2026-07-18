import { randomUUID } from "node:crypto";
import type { Content } from "@saffron-table/ai-clients";
import type { SessionState } from "./types";

export type SessionPatch = Partial<Omit<SessionState, "sessionId" | "createdAt" | "slots">> & {
  slots?: Partial<SessionState["slots"]>;
};

export class SessionStore {
  constructor(private sessions: Map<string, SessionState> = new Map()) {}

  create(): SessionState {
    const now = Date.now();
    const session: SessionState = {
      sessionId: randomUUID(),
      slots: {},
      turnCount: 0,
      history: [],
      createdAt: now,
      updatedAt: now,
    };
    this.sessions.set(session.sessionId, session);
    return session;
  }

  get(sessionId: string): SessionState | undefined {
    return this.sessions.get(sessionId);
  }

  update(sessionId: string, patch: SessionPatch): SessionState {
    const existing = this.sessions.get(sessionId);
    if (!existing) {
      throw new Error(`SessionStore: session ${sessionId} not found`);
    }
    const updated: SessionState = {
      ...existing,
      ...patch,
      slots: patch.slots ? { ...existing.slots, ...patch.slots } : existing.slots,
      updatedAt: Date.now(),
    };
    this.sessions.set(sessionId, updated);
    return updated;
  }

  incrementTurn(sessionId: string): SessionState {
    const existing = this.get(sessionId);
    if (!existing) {
      throw new Error(`SessionStore: session ${sessionId} not found`);
    }
    return this.update(sessionId, { turnCount: existing.turnCount + 1 });
  }

  appendHistory(sessionId: string, ...contents: Content[]): SessionState {
    const existing = this.get(sessionId);
    if (!existing) {
      throw new Error(`SessionStore: session ${sessionId} not found`);
    }
    return this.update(sessionId, { history: [...existing.history, ...contents] });
  }
}

// Cached on globalThis so the in-memory store survives Next.js dev-server HMR reloads.
const globalForAgentCore = globalThis as unknown as { __agentCoreSessionStore?: SessionStore };

export const sessionStore = globalForAgentCore.__agentCoreSessionStore ?? new SessionStore();

if (process.env.NODE_ENV !== "production") {
  globalForAgentCore.__agentCoreSessionStore = sessionStore;
}
