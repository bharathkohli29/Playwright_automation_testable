/**
 * Runs fn over items with at most `limit` calls at the same time and returns the results in the SAME order as items.
 * A rejected call rejects the whole map (like Promise.all) — wrap fn in try/catch to keep going past one failure.
 */
export async function mapLimit<T, R>(items: readonly T[], limit: number, fn: (item: T, index: number) => Promise<R>): Promise<R[]> {
  const out = new Array<R>(items.length);
  let next = 0;
  const worker = async () => { while (next < items.length) { const i = next++; out[i] = await fn(items[i], i); } };
  await Promise.all(Array.from({ length: Math.max(1, Math.min(limit, items.length)) }, worker));
  return out;
}

/** S3_CONCURRENCY in .env (default 16, 1 = the old one-by-one behaviour). */
export const s3Concurrency = () => { const n = parseInt(process.env.S3_CONCURRENCY || '', 10); return Number.isFinite(n) && n > 0 ? Math.min(n, 64) : 16; };
