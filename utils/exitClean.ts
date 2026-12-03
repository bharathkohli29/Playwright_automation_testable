/**
 * Ends a start-step script (startGate, setupModel, preflight, sweepStart) without calling process.exit() at once.
 * On Windows with Node 22 an immediate process.exit() can crash while a child process or a network connection is still closing
 * ("Assertion failed: !(handle->flags & UV_HANDLE_CLOSING) ... async.c", exit code 3221226505). A non-zero code there stops the whole
 * "npm test" chain (the steps are joined with &&), even when every check passed.
 * So: set the exit code and let the open handles close by themselves; only when something still holds the process after 20 seconds
 * the exit is forced. The timer is unref'd, so it never keeps a finished process alive.
 */
export function finish(code = 0, backstopMs = 20_000): void {
  process.exitCode = code;
  const t = setTimeout(() => process.exit(code), backstopMs);
  t.unref();
}
