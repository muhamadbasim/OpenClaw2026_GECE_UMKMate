/**
 * pg-boss bootstrap. Single shared instance per process.
 * Per TECHSTACK §Background jobs: pg-boss avoids Redis on the 2 vCPU server.
 */
import PgBoss from "pg-boss";
import type { Logger } from "../logging/index.js";

export interface QueueOptions {
  databaseUrl: string;
  schema?: string;
  /** Worker concurrency cap per job — keep modest for 2 vCPU. */
  defaultConcurrency?: number;
}

export type Queue = PgBoss;

export async function createQueue(opts: QueueOptions, logger: Logger): Promise<Queue> {
  const boss = new PgBoss({
    connectionString: opts.databaseUrl,
    schema: opts.schema ?? "pgboss",
    retentionDays: 14,
    archiveCompletedAfterSeconds: 24 * 60 * 60,
  });

  boss.on("error", (err) => logger.error({ err }, "pg-boss error"));
  await boss.start();
  logger.info({ schema: opts.schema ?? "pgboss" }, "pg-boss started");
  return boss;
}

/** Queue names used across modules. Keep centralized. */
export const QUEUES = {
  metaSyncCampaigns: "meta.sync.campaigns",
  metaSyncAdsets: "meta.sync.adsets",
  metaSyncAds: "meta.sync.ads",
  metaSyncInsights: "meta.sync.insights",
  kieTaskPoll: "kie.task.poll",
  kieCallbackProcess: "kie.callback.process",
} as const;

export type QueueName = (typeof QUEUES)[keyof typeof QUEUES];
