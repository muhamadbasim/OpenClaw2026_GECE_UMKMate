import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const STATUS = new Set(['pending', 'running', 'done', 'blocked', 'skipped', 'warn']);

export const DEFAULT_MILESTONES = [
  {
    id: 'gclaw-env',
    group: 'GCLAW runtime',
    label: 'GCLAW environment validated',
    detail: 'Required domains, tunnel token, and workspace paths are known.',
  },
  {
    id: 'gclaw-proxy',
    group: 'GCLAW runtime',
    label: 'Rootless OpenCRM proxy online',
    detail: 'Proxy listens on 127.0.0.1:8080 and serves public progress.',
  },
  {
    id: 'gclaw-tunnel',
    group: 'GCLAW runtime',
    label: 'Cloudflare Tunnel online',
    detail: 'Tunnel token connects public hostnames to the rootless proxy.',
  },
  {
    id: 'gclaw-micromamba',
    group: 'GCLAW runtime',
    label: 'Micromamba toolchain ready',
    detail: 'Workspace-local conda-forge environment is available.',
  },
  {
    id: 'gclaw-postgres',
    group: 'GCLAW runtime',
    label: 'PostgreSQL 18 with pgvector ready',
    detail: 'Local rootless PostgreSQL is preferred before external DATABASE_URL.',
  },
  {
    id: 'gclaw-redis',
    group: 'GCLAW runtime',
    label: 'Redis ready',
    detail: 'Local rootless Redis is preferred before external REDIS_URL.',
  },
  {
    id: 'gclaw-env-files',
    group: 'GCLAW runtime',
    label: 'OpenCRM env files prepared',
    detail: 'DATABASE_URL, REDIS_URL, public API, and socket env values are written.',
  },
  {
    id: 'openclaw-toolchain',
    group: 'OpenClaw build',
    label: 'Gate 1 - Toolchain verified',
    detail: 'Git, Node, npm/npx, Bun, PostgreSQL, pgvector, and Redis checks.',
  },
  {
    id: 'openclaw-docs',
    group: 'OpenClaw build',
    label: 'Gate 2 - OPENCLAW and folder references read',
    detail: 'Builder class docs/contracts have been read in priority order.',
  },
  {
    id: 'openclaw-scaffold',
    group: 'OpenClaw build',
    label: 'Gate 3 - App scaffold created',
    detail: 'Generated app is created under OPENCRM_APP, not the builder class.',
  },
  {
    id: 'openclaw-source-tree',
    group: 'OpenClaw build',
    label: 'Gate 4 - Source tree parity complete',
    detail: 'Required frontend/backend files from OPENCLAW.md section 8 exist.',
  },
  {
    id: 'openclaw-app-env',
    group: 'OpenClaw build',
    label: 'Gate 5 - App env filled',
    detail: 'Root, backend, and frontend env files contain GCLAW URLs and secrets.',
  },
  {
    id: 'openclaw-services',
    group: 'OpenClaw build',
    label: 'Gate 6 - PostgreSQL and Redis verified',
    detail: 'DATABASE_URL, pgvector, and REDIS_URL are accessible.',
  },
  {
    id: 'openclaw-db-import',
    group: 'OpenClaw build',
    label: 'Gate 7 - Database schema imported',
    detail: 'database/schema.sql or equivalent Prisma migration has been applied.',
  },
  {
    id: 'openclaw-prisma',
    group: 'OpenClaw build',
    label: 'Gate 8 - Prisma client generated',
    detail: 'Prisma client exists after schema import.',
  },
  {
    id: 'openclaw-seed',
    group: 'OpenClaw build',
    label: 'Gate 9 - Core seed executed',
    detail: 'Initial OpenCRM seed data has been loaded.',
  },
  {
    id: 'openclaw-auth',
    group: 'OpenClaw build',
    label: 'Gate 10 - Better Auth parity implemented',
    detail: 'Register, login, cookies, org context, and onboarding endpoints work.',
  },
  {
    id: 'openclaw-backend',
    group: 'OpenClaw build',
    label: 'Gate 11 - Backend API contract implemented',
    detail: 'Documented REST and /api/v1 mirrors are implemented.',
  },
  {
    id: 'openclaw-frontend',
    group: 'OpenClaw build',
    label: 'Gate 12 - Frontend screenshot scope implemented',
    detail: 'Navigation, pages, UI references, and API map match the builder class.',
  },
  {
    id: 'openclaw-realtime',
    group: 'OpenClaw build',
    label: 'Gate 13 - Realtime/state/pipeline parity reviewed',
    detail: 'Socket.IO, pipeline, workers, and state machines are aligned.',
  },
  {
    id: 'openclaw-verify',
    group: 'OpenClaw build',
    label: 'Gate 14 - Final lint/build/test/smoke',
    detail: 'Verification only starts after source parity and service gates pass.',
  },
];

export function defaultAppDir(env = process.env) {
  return env.OPENCRM_APP || path.join(os.homedir(), '.openclaw', 'workspace', 'opencrm-app');
}

export function stateDir(env = process.env) {
  return env.OPENCRM_GCLAW_STATE_DIR || path.join(defaultAppDir(env), '.gclaw');
}

export function progressPath(env = process.env) {
  return path.join(stateDir(env), 'progress.json');
}

export function ensureDirs(env = process.env) {
  const dir = stateDir(env);
  for (const child of ['', 'bin', 'downloads', 'logs', 'micromamba', 'postgres', 'redis', 'run']) {
    fs.mkdirSync(path.join(dir, child), { recursive: true });
  }
  return dir;
}

export function defaultProgress(env = process.env) {
  const now = new Date().toISOString();
  return {
    schemaVersion: 1,
    mode: 'gclaw',
    status: 'pending',
    createdAt: now,
    updatedAt: now,
    appDir: defaultAppDir(env),
    stateDir: stateDir(env),
    public: {
      frontendDomain: env.OPENCRM_FRONTEND_DOMAIN || '',
      backendDomain: env.OPENCRM_BACKEND_DOMAIN || '',
      socketDomain: env.OPENCRM_SOCKET_DOMAIN || env.OPENCRM_FRONTEND_DOMAIN || '',
      socketPublicPath: env.OPENCRM_SOCKET_PUBLIC_PATH || '/socket-io',
      proxyUrl: `http://127.0.0.1:${env.OPENCRM_GCLAW_PROXY_PORT || '8080'}`,
    },
    services: {},
    notes: [],
    milestones: DEFAULT_MILESTONES.map((milestone) => ({
      ...milestone,
      status: 'pending',
      updatedAt: now,
    })),
  };
}

export function readProgress(env = process.env) {
  ensureDirs(env);
  const file = progressPath(env);
  if (!fs.existsSync(file)) {
    const initial = defaultProgress(env);
    writeProgress(initial, env);
    return initial;
  }

  const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
  return normalizeProgress(parsed, env);
}

export function writeProgress(progress, env = process.env) {
  ensureDirs(env);
  const file = progressPath(env);
  const next = normalizeProgress(progress, env);
  next.updatedAt = new Date().toISOString();
  const tmp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, `${JSON.stringify(next, null, 2)}\n`);
  fs.renameSync(tmp, file);
  return next;
}

export function normalizeProgress(progress, env = process.env) {
  const now = new Date().toISOString();
  const byId = new Map((progress.milestones || []).map((milestone) => [milestone.id, milestone]));
  const milestones = DEFAULT_MILESTONES.map((template) => ({
    ...template,
    ...(byId.get(template.id) || {}),
    updatedAt: byId.get(template.id)?.updatedAt || now,
  }));

  for (const milestone of progress.milestones || []) {
    if (!DEFAULT_MILESTONES.some((template) => template.id === milestone.id)) {
      milestones.push(milestone);
    }
  }

  return {
    ...defaultProgress(env),
    ...progress,
    public: {
      ...defaultProgress(env).public,
      ...(progress.public || {}),
    },
    services: progress.services || {},
    notes: Array.isArray(progress.notes) ? progress.notes.slice(-100) : [],
    milestones,
  };
}

export function setMilestone(id, status, detail = '', extra = {}, env = process.env) {
  if (!STATUS.has(status)) {
    throw new Error(`Unknown progress status "${status}". Use one of: ${Array.from(STATUS).join(', ')}`);
  }

  const progress = readProgress(env);
  const now = new Date().toISOString();
  let found = false;
  progress.milestones = progress.milestones.map((milestone) => {
    if (milestone.id !== id) return milestone;
    found = true;
    return {
      ...milestone,
      ...extra,
      status,
      detail: detail || milestone.detail,
      updatedAt: now,
    };
  });

  if (!found) {
    progress.milestones.push({
      id,
      group: extra.group || 'Custom',
      label: extra.label || id,
      detail,
      status,
      updatedAt: now,
    });
  }

  progress.status = summarizeStatus(progress);
  return writeProgress(progress, env);
}

export function setService(name, data, env = process.env) {
  const progress = readProgress(env);
  progress.services = {
    ...(progress.services || {}),
    [name]: {
      ...(progress.services?.[name] || {}),
      ...data,
      updatedAt: new Date().toISOString(),
    },
  };
  return writeProgress(progress, env);
}

export function mergePublicConfig(config, env = process.env) {
  const progress = readProgress(env);
  progress.public = {
    ...(progress.public || {}),
    ...config,
  };
  return writeProgress(progress, env);
}

export function addNote(message, env = process.env) {
  const progress = readProgress(env);
  progress.notes = [
    ...(progress.notes || []),
    {
      message,
      createdAt: new Date().toISOString(),
    },
  ].slice(-100);
  return writeProgress(progress, env);
}

function summarizeStatus(progress) {
  const statuses = new Set((progress.milestones || []).map((milestone) => milestone.status));
  if (statuses.has('blocked')) return 'blocked';
  if (statuses.has('running')) return 'running';
  if ([...(progress.milestones || [])].every((milestone) => ['done', 'skipped'].includes(milestone.status))) {
    return 'done';
  }
  if (statuses.has('warn')) return 'warn';
  return 'pending';
}
