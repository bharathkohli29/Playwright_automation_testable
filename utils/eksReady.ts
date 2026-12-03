import { execFile } from 'child_process';
import { eksAutoEnabled, eksKubectl, eksContext } from './eksAnalyze';

/**
 * Waits until the QA EKS cluster answers, BEFORE the live collector is started.
 * The collector (utils/eksCollector.ts) asks the cluster ONCE when it starts and, if that single call times out, saves nothing for the whole run
 * ("cluster not reachable at start"), although the cluster is reachable a few seconds later. From this PC a call to the cluster API times out now and then
 * (about 1 in 8 in the check of 12 Nov 2026, each call 3 to 4 seconds), so one call is not a fair test. Here the test is tried up to 4 times, 15 seconds apart;
 * it costs nothing when the first call works. It never throws and never stops the run: the answer only says whether to expect cluster logs.
 */
export type Probe = () => Promise<boolean>;

export const kubectlProbe: Probe = () => new Promise((resolve) => {
  try {
    execFile(eksKubectl(), ['--context', eksContext(), '--request-timeout=15s', 'get', 'ns', '-o', 'name'], { timeout: 30_000, windowsHide: true }, (err, out) => resolve(!err && /namespace\//.test(String(out))));
  } catch { resolve(false); }
});

export async function waitForCluster(say: (m: string) => void = console.log, o: { tries?: number; gapMs?: number; probe?: Probe } = {}): Promise<boolean> {
  try {
    if (!eksAutoEnabled() && !o.probe) return false;
    const tries = o.tries ?? 4; const gap = o.gapMs ?? 15_000; const probe = o.probe ?? kubectlProbe;
    for (let i = 1; i <= tries; i++) {
      if (await probe()) { if (i > 1) say(`QA EKS cluster answered on try ${i}: the live log capture starts now`); return true; }
      if (i < tries) { say(`QA EKS cluster did not answer (try ${i} of ${tries}), trying again in ${Math.round(gap / 1000)} s`); await new Promise((r) => setTimeout(r, gap)); }
    }
    say(`QA EKS cluster did not answer after ${tries} tries: the capture starts anyway, the report will say the cluster was not reachable at the start`);
    return false;
  } catch { return false; }
}
