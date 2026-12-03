import { s3Root, TEST_ENV } from './env';

/**
 * Where ONE platform run is stored in S3. The two environments lay their folders out differently:
 *   qa : <root><tenant>/<project>/<repository>/<branch_id>/<branch>/<commit>/<run>/                      (root cells/cell-001/qa/cell-001/)
 *   dev: <root><tenant>/wb/artifacts/<project>/<repository>/<branch_id>/<branch>/<commit>/<run>/         (root cells/cell-001/)
 * The part between the tenant and the project (dev: "wb/artifacts/") is S3_TENANT_SUFFIX in .env; an empty value means none.
 */
export const s3TenantSuffix = (): string => {
  const raw = process.env.S3_TENANT_SUFFIX ?? (TEST_ENV === 'dev' ? 'wb/artifacts/' : '');
  const t = raw.trim().replace(/^\/+|\/+$/g, '');
  return t ? `${t}/` : '';
};

export interface RunIds { tenant_id: string; project_id: string; repository_id: string; branch_id: string; branch_name: string; commit_sha: string; run_id: string }

/** Pure: the same ids give the same folder (root and suffix are passed in so it can be tested for both environments). */
export const buildRunBase = (root: string, suffix: string, r: RunIds): string =>
  `${root}${r.tenant_id}/${suffix}${r.project_id}/${r.repository_id}/${r.branch_id}/${r.branch_name}/${r.commit_sha}/${r.run_id}/`;

/** The run's folder for the environment this process runs in (TEST_ENV). */
export const s3RunBase = (r: RunIds): string => buildRunBase(s3Root, s3TenantSuffix(), r);
