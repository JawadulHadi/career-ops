// Preload file for unit tests: replace globalThis.fetch with one that
// rejects any outbound network request. Tests that need a live response
// should use runSearchFixture() from helpers.ts (which starts a local server)
// instead of importing this preload.
globalThis.fetch = (_input: RequestInfo | URL, _init?: RequestInit): Promise<Response> => {
  throw new Error("Network access is disabled in unit tests. Use runSearchFixture() for fixture-backed tests.")
}
