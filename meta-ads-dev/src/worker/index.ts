/**
 * Worker entrypoint. Boots pg-boss and registers placeholder handlers for
 * each queue defined in foundation. Real handlers land in phases 2+.
 */
import { buildFoundation } from "../00-foundation/index.js";
import { QUEUES, createQueue, type Queue } from "../00-foundation/queue/index.js";

async function registerPlaceholderHandlers(boss: Queue): Promise<void> {
  const noop = async (jobs: { id: string; name: string }[]) => {
    // pg-boss v10 hands handlers an array of jobs.
    // Real implementations land in phases 2+ (Ads Analysis, KIE, etc.).
    return jobs.map((j) => ({ acknowledged: true, queue: j.name, jobId: j.id }));
  };
  for (const name of Object.values(QUEUES)) {
    await boss.work(name, { batchSize: 1 }, noop);
  }
}

export async function startWorker(): Promise<void> {
  const { config, logger } = buildFoundation("meta-ads-worker");
  const log = logger.child({ component: "worker" });
  const boss = await createQueue({ databaseUrl: config.DATABASE_URL }, log);
  await registerPlaceholderHandlers(boss);
  log.info({ queues: Object.values(QUEUES) }, "worker ready");

  const shutdown = async (signal: string) => {
    log.info({ signal }, "worker shutting down");
    await boss.stop({ graceful: true, timeout: 10_000 });
    process.exit(0);
  };
  process.on("SIGINT", () => void shutdown("SIGINT"));
  process.on("SIGTERM", () => void shutdown("SIGTERM"));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  void startWorker();
}
