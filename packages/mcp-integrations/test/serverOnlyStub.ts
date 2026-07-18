// Vitest runs outside Next.js's build pipeline, where the real "server-only" package
// always throws (it detects server/client via a Next.js-specific webpack condition).
// Aliased in vitest.config.ts so unit tests can still exercise server-only modules.
export {};
