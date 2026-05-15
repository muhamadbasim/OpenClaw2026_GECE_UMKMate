#!/usr/bin/env node
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  addNote,
  defaultAppDir,
  ensureDirs,
  mergePublicConfig,
  setMilestone,
  setService,
  stateDir,
} from './lib/progress-store.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '..');
const env = process.env;
const appDir = defaultAppDir(env);
const gclawDir = ensureDirs(env);
const binDir = path.join(gclawDir, 'bin');
const runDir = path.join(gclawDir, 'run');
const logsDir = path.join(gclawDir, 'logs');
const downloadsDir = path.join(gclawDir, 'downloads');
const mambaRoot = path.join(gclawDir, 'micromamba');
const mambaEnv = path.join(mambaRoot, 'envs', 'opencrm');

const config = {
  frontendDomain: env.OPENCRM_FRONTEND_DOMAIN || '',
  backendDomain: env.OPENCRM_BACKEND_DOMAIN || '',
  socketDomain: env.OPENCRM_SOCKET_DOMAIN || env.OPENCRM_FRONTEND_DOMAIN || '',
  socketPublicPath: env.OPENCRM_SOCKET_PUBLIC_PATH || '/socket-io',
  tunnelToken: env.OPENCRM_CLOUDFLARE_TUNNEL_TOKEN || '',
  proxyPort: Number(env.OPENCRM_GCLAW_PROXY_PORT || 8080),
  frontendPort: Number(env.OPENCRM_FRONTEND_PORT || 3005),
  backendPort: Number(env.OPENCRM_BACKEND_PORT || 3010),
  socketPort: Number(env.OPENCRM_SOCKET_PORT || 3011),
  pgPort: Number(env.PGPORT || 5432),
  redisPort: Number(redisPortFromUrl(env.REDIS_URL) || 6379),
};

const runtimeEnv = {
  ...env,
  OPENCRM_BUILDER_CLASS: env.OPENCRM_BUILDER_CLASS || repoRoot,
  OPENCRM_APP: appDir,
  OPENCRM_GCLAW_STATE_DIR: gclawDir,
  OPENCRM_FRONTEND_DOMAIN: config.frontendDomain,
  OPENCRM_BACKEND_DOMAIN: config.backendDomain,
  OPENCRM_SOCKET_DOMAIN: config.socketDomain,
  OPENCRM_SOCKET_PUBLIC_PATH: config.socketPublicPath,
  OPENCRM_GCLAW_PROXY_PORT: String(config.proxyPort),
  OPENCRM_FRONTEND_PORT: String(config.frontendPort),
  OPENCRM_BACKEND_PORT: String(config.backendPort),
  OPENCRM_SOCKET_PORT: String(config.socketPort),
  PATH: `${binDir}:${path.join(mambaEnv, 'bin')}:${env.PATH || ''}`,
};

main().catch((error) => {
  console.error(`\nGCLAW installer blocked: ${error.message}`);
  addNote(`Installer blocked: ${error.message}`, runtimeEnv);
  process.exit(1);
});

async function main() {
  fs.mkdirSync(appDir, { recursive: true });
  mergePublicConfig(
    {
      frontendDomain: config.frontendDomain,
      backendDomain: config.backendDomain,
      socketDomain: config.socketDomain,
      socketPublicPath: config.socketPublicPath,
      proxyUrl: `http://127.0.0.1:${config.proxyPort}`,
    },
    runtimeEnv,
  );

  banner('OpenCRM GCLAW rootless installer');
  await validateEnv();
  await startProxy();
  await ensureMicromambaAndServices();
  await startTunnel();
  await writeEnvFiles();

  setMilestone('openclaw-toolchain', 'done', 'GCLAW rootless service toolchain is available.', {}, runtimeEnv);
  addNote('GCLAW installer finished. Continue OpenClaw build gates in OPENCRM_APP.', runtimeEnv);

  console.log('\nGCLAW is ready.');
  console.log(`Public progress: https://${config.frontendDomain}/__gclaw`);
  console.log(`Backend progress: https://${config.backendDomain}/__gclaw`);
  console.log(`Local progress:  http://127.0.0.1:${config.proxyPort}/__gclaw`);
  console.log(`Workspace:       ${appDir}`);
}

async function validateEnv() {
  setMilestone('gclaw-env', 'running', 'Checking GCLAW required environment.', {}, runtimeEnv);
  const missing = [];
  if (!config.frontendDomain) missing.push('OPENCRM_FRONTEND_DOMAIN');
  if (!config.backendDomain) missing.push('OPENCRM_BACKEND_DOMAIN');
  if (!config.tunnelToken) missing.push('OPENCRM_CLOUDFLARE_TUNNEL_TOKEN');

  if (missing.length) {
    setMilestone('gclaw-env', 'blocked', `Missing required env: ${missing.join(', ')}`, {}, runtimeEnv);
    throw new Error(`Missing required env: ${missing.join(', ')}`);
  }

  setMilestone(
    'gclaw-env',
    'done',
    `frontend=${config.frontendDomain}, backend=${config.backendDomain}, socket=${config.socketDomain}${config.socketPublicPath}`,
    {},
    runtimeEnv,
  );
}

async function startProxy() {
  setMilestone('gclaw-proxy', 'running', 'Starting rootless progress/reverse proxy.', {}, runtimeEnv);
  const proxyUrl = `http://127.0.0.1:${config.proxyPort}/__gclaw/progress`;

  if (await waitForHttp(proxyUrl, 700)) {
    setMilestone('gclaw-proxy', 'done', `Already listening at ${proxyUrl}`, {}, runtimeEnv);
    setService('proxy', { status: 'running', url: `http://127.0.0.1:${config.proxyPort}` }, runtimeEnv);
    return;
  }

  spawnDetached(
    process.execPath,
    [path.join(__dirname, 'proxy.mjs')],
    'proxy',
    runtimeEnv,
  );

  if (!(await waitForHttp(proxyUrl, 8000))) {
    setMilestone('gclaw-proxy', 'blocked', `Proxy did not respond at ${proxyUrl}`, {}, runtimeEnv);
    throw new Error(`Proxy did not respond at ${proxyUrl}`);
  }

  setMilestone('gclaw-proxy', 'done', `Proxy listening at http://127.0.0.1:${config.proxyPort}`, {}, runtimeEnv);
  setService('proxy', { status: 'running', url: `http://127.0.0.1:${config.proxyPort}` }, runtimeEnv);
}

async function ensureMicromambaAndServices() {
  if (env.OPENCRM_GCLAW_SKIP_LOCAL_SERVICES === '1') {
    setMilestone('gclaw-micromamba', 'skipped', 'OPENCRM_GCLAW_SKIP_LOCAL_SERVICES=1', {}, runtimeEnv);
    await verifyExternalServicesOrBlock(null, { needDatabase: true, needRedis: true });
    return;
  }

  try {
    setMilestone('gclaw-micromamba', 'running', 'Preparing micromamba + conda-forge environment.', {}, runtimeEnv);
    const micromamba = await ensureMicromamba();
    await ensureMambaEnv(micromamba);
    setMilestone('gclaw-micromamba', 'done', `Environment ready at ${mambaEnv}`, {}, runtimeEnv);
  } catch (error) {
    setMilestone('gclaw-micromamba', 'blocked', error.message, {}, runtimeEnv);
    await verifyExternalServicesOrBlock(error, { needDatabase: true, needRedis: true });
    return;
  }

  let postgresError = null;
  let redisError = null;

  try {
    await ensurePostgres();
  } catch (error) {
    postgresError = error;
    setMilestone('gclaw-postgres', 'blocked', error.message, {}, runtimeEnv);
  }

  try {
    await ensureRedis();
  } catch (error) {
    redisError = error;
    setMilestone('gclaw-redis', 'blocked', error.message, {}, runtimeEnv);
  }

  if (postgresError || redisError) {
    const detail = [postgresError?.message, redisError?.message].filter(Boolean).join(' | ');
    await verifyExternalServicesOrBlock(new Error(detail), {
      needDatabase: Boolean(postgresError),
      needRedis: Boolean(redisError),
    });
  }
}

async function ensureMicromamba() {
  const local = path.join(binDir, 'micromamba');
  if (fs.existsSync(local)) return local;

  const fromPath = await which('micromamba');
  if (fromPath) return fromPath;

  const platform = micromambaPlatform();
  const archive = path.join(downloadsDir, `micromamba-${platform}.tar.bz2`);
  const extractDir = path.join(downloadsDir, `micromamba-${platform}`);
  fs.mkdirSync(extractDir, { recursive: true });

  await run('curl', ['-L', `https://micro.mamba.pm/api/micromamba/${platform}/latest`, '-o', archive], {
    label: 'download micromamba',
    env: runtimeEnv,
  });
  await run('tar', ['-xjf', archive, '-C', extractDir], {
    label: 'extract micromamba',
    env: runtimeEnv,
  });

  const extracted = path.join(extractDir, 'bin', 'micromamba');
  if (!fs.existsSync(extracted)) throw new Error(`micromamba binary not found after extract: ${extracted}`);
  fs.copyFileSync(extracted, local);
  fs.chmodSync(local, 0o755);
  return local;
}

async function ensureMambaEnv(micromamba) {
  const pgCtl = path.join(mambaEnv, 'bin', 'pg_ctl');
  const redisServer = path.join(mambaEnv, 'bin', 'redis-server');
  if (fs.existsSync(pgCtl) && fs.existsSync(redisServer)) return;

  fs.mkdirSync(mambaRoot, { recursive: true });
  await run(
    micromamba,
    [
      'create',
      '-y',
      '-p',
      mambaEnv,
      '-c',
      'conda-forge',
      'postgresql=18',
      'pgvector',
      'redis',
    ],
    {
      label: 'create GCLAW micromamba env',
      env: {
        ...runtimeEnv,
        MAMBA_ROOT_PREFIX: mambaRoot,
      },
      timeoutMs: 30 * 60 * 1000,
    },
  );
}

async function ensurePostgres() {
  setMilestone('gclaw-postgres', 'running', 'Starting workspace-local PostgreSQL 18.', {}, runtimeEnv);

  const pgData = path.join(gclawDir, 'postgres', 'data');
  const pgRun = path.join(gclawDir, 'postgres', 'run');
  const pgLog = path.join(logsDir, 'postgres.log');
  const pgBin = path.join(mambaEnv, 'bin');
  const pgCtl = path.join(pgBin, 'pg_ctl');
  const initdb = path.join(pgBin, 'initdb');
  const createdb = path.join(pgBin, 'createdb');
  const psql = path.join(pgBin, 'psql');
  const pgIsReady = path.join(pgBin, 'pg_isready');

  for (const required of [pgCtl, initdb, createdb, psql, pgIsReady]) {
    if (!fs.existsSync(required)) throw new Error(`PostgreSQL tool missing from micromamba env: ${required}`);
  }

  fs.mkdirSync(pgRun, { recursive: true });
  if (!fs.existsSync(path.join(pgData, 'PG_VERSION'))) {
    await run(initdb, ['-D', pgData, '-U', 'postgres', '--auth-local=trust', '--auth-host=trust'], {
      label: 'initdb',
      env: runtimeEnv,
    });
    fs.appendFileSync(path.join(pgData, 'postgresql.conf'), [
      '',
      "listen_addresses = '127.0.0.1'",
      `port = ${config.pgPort}`,
      `unix_socket_directories = '${pgRun.replaceAll("'", "''")}'`,
      '',
    ].join('\n'));
  }

  const ready = await runOk(pgIsReady, ['-h', '127.0.0.1', '-p', String(config.pgPort), '-U', 'postgres'], {
    env: runtimeEnv,
  });
  if (!ready) {
    await run(pgCtl, ['-D', pgData, '-l', pgLog, '-o', `-p ${config.pgPort} -k ${pgRun}`, 'start'], {
      label: 'start postgres',
      env: runtimeEnv,
    });
    await waitForCommand(pgIsReady, ['-h', '127.0.0.1', '-p', String(config.pgPort), '-U', 'postgres'], 12000);
  }

  const databaseUrl = `postgresql://postgres@127.0.0.1:${config.pgPort}/opencrm_db`;
  await runOk(createdb, ['-h', '127.0.0.1', '-p', String(config.pgPort), '-U', 'postgres', 'opencrm_db'], {
    env: runtimeEnv,
  });

  await ensurePgvector(psql, databaseUrl);
  runtimeEnv.DATABASE_URL = databaseUrl;
  runtimeEnv.PGHOST = '127.0.0.1';
  runtimeEnv.PGPORT = String(config.pgPort);
  runtimeEnv.PGDATABASE = 'opencrm_db';
  runtimeEnv.PGUSER = 'postgres';
  setService('postgres', { status: 'running', url: databaseUrl, dataDir: pgData }, runtimeEnv);
  setMilestone('gclaw-postgres', 'done', `PostgreSQL ready at ${databaseUrl}`, {}, runtimeEnv);
}

async function ensurePgvector(psql, databaseUrl) {
  const vectorOk = await runOk(psql, [databaseUrl, '-c', 'CREATE EXTENSION IF NOT EXISTS vector;'], {
    env: runtimeEnv,
  });
  const pgvectorOk = vectorOk || (await runOk(psql, [databaseUrl, '-c', 'CREATE EXTENSION IF NOT EXISTS pgvector;'], {
    env: runtimeEnv,
  }));

  if (!pgvectorOk) {
    throw new Error('pgvector extension is unavailable in local PostgreSQL. Provide DATABASE_URL with pgvector enabled.');
  }
}

async function ensureRedis() {
  setMilestone('gclaw-redis', 'running', 'Starting workspace-local Redis.', {}, runtimeEnv);

  const redisServer = path.join(mambaEnv, 'bin', 'redis-server');
  const redisCli = path.join(mambaEnv, 'bin', 'redis-cli');
  if (!fs.existsSync(redisServer) || !fs.existsSync(redisCli)) {
    throw new Error('Redis tools missing from micromamba env.');
  }

  const redisDir = path.join(gclawDir, 'redis');
  const redisLog = path.join(logsDir, 'redis.log');
  const redisPid = path.join(runDir, 'redis.pid');
  const redisUrl = `redis://127.0.0.1:${config.redisPort}`;
  fs.mkdirSync(redisDir, { recursive: true });

  if (!(await runOk(redisCli, ['-u', redisUrl, 'ping'], { env: runtimeEnv }))) {
    await run(redisServer, [
      '--bind', '127.0.0.1',
      '--port', String(config.redisPort),
      '--dir', redisDir,
      '--daemonize', 'yes',
      '--pidfile', redisPid,
      '--logfile', redisLog,
      '--save', '',
      '--appendonly', 'no',
    ], {
      label: 'start redis',
      env: runtimeEnv,
    });
    await waitForCommand(redisCli, ['-u', redisUrl, 'ping'], 12000);
  }

  runtimeEnv.REDIS_URL = redisUrl;
  setService('redis', { status: 'running', url: redisUrl, dataDir: redisDir }, runtimeEnv);
  setMilestone('gclaw-redis', 'done', `Redis ready at ${redisUrl}`, {}, runtimeEnv);
}

async function verifyExternalServicesOrBlock(cause, needs = { needDatabase: true, needRedis: true }) {
  const databaseUrl = env.DATABASE_URL || runtimeEnv.DATABASE_URL;
  const redisUrl = env.REDIS_URL || runtimeEnv.REDIS_URL;
  const missing = [];

  if (needs.needDatabase && !databaseUrl) missing.push('DATABASE_URL');
  if (needs.needRedis && !redisUrl) missing.push('REDIS_URL');
  if (missing.length) {
    setMilestone(
      needs.needDatabase ? 'gclaw-postgres' : 'gclaw-redis',
      'blocked',
      `Local fallback failed${cause ? `: ${cause.message}` : ''}. Provide ${missing.join(' and ')}.`,
      {},
      runtimeEnv,
    );
    throw new Error(`Local service fallback failed. Provide ${missing.join(' and ')}.`);
  }

  if (needs.needDatabase) {
    const psql = await which('psql', runtimeEnv.PATH);
    if (!psql) throw new Error('DATABASE_URL was provided, but psql is unavailable to verify it.');

    const externalPgvectorOk = (await runOk(psql, [databaseUrl, '-c', 'CREATE EXTENSION IF NOT EXISTS vector;'], {
      label: 'verify external pgvector',
      env: runtimeEnv,
    })) || (await runOk(psql, [databaseUrl, '-c', 'CREATE EXTENSION IF NOT EXISTS pgvector;'], {
      label: 'verify external pgvector',
      env: runtimeEnv,
    }));
    if (!externalPgvectorOk) {
      throw new Error('DATABASE_URL was provided, but pgvector could not be enabled.');
    }

    runtimeEnv.DATABASE_URL = databaseUrl;
    setMilestone('gclaw-postgres', 'done', 'Using provided DATABASE_URL with pgvector.', {}, runtimeEnv);
  }

  if (needs.needRedis) {
    const redisCli = await which('redis-cli', runtimeEnv.PATH);
    if (!redisCli) throw new Error('REDIS_URL was provided, but redis-cli is unavailable to verify it.');
    await run(redisCli, ['-u', redisUrl, 'ping'], {
      label: 'verify external redis',
      env: runtimeEnv,
    });

    runtimeEnv.REDIS_URL = redisUrl;
    setMilestone('gclaw-redis', 'done', 'Using provided REDIS_URL.', {}, runtimeEnv);
  }
}

async function startTunnel() {
  setMilestone('gclaw-tunnel', 'running', 'Starting cloudflared token tunnel.', {}, runtimeEnv);

  const cloudflared = await ensureCloudflared();
  if (!cloudflared || !fs.existsSync(cloudflared)) {
    setMilestone('gclaw-tunnel', 'blocked', 'cloudflared not found. micromamba package install may have failed.', {}, runtimeEnv);
    throw new Error('cloudflared not found.');
  }

  const existingPid = readPid('cloudflared.pid');
  if (existingPid && processAlive(existingPid)) {
    setMilestone('gclaw-tunnel', 'done', `cloudflared already running with pid ${existingPid}`, {}, runtimeEnv);
    setService('cloudflared', { status: 'running', pid: existingPid }, runtimeEnv);
    return;
  }

  spawnDetached(cloudflared, ['tunnel', '--no-autoupdate', 'run', '--token', config.tunnelToken], 'cloudflared', runtimeEnv);
  const pid = readPid('cloudflared.pid');
  setMilestone('gclaw-tunnel', 'done', `cloudflared started${pid ? ` with pid ${pid}` : ''}`, {}, runtimeEnv);
  setService('cloudflared', {
    status: 'running',
    pid,
    frontend: `https://${config.frontendDomain}`,
    backend: `https://${config.backendDomain}`,
  }, runtimeEnv);
}

async function ensureCloudflared() {
  const fromPath = await which('cloudflared', runtimeEnv.PATH);
  if (fromPath) return fromPath;

  const local = path.join(mambaEnv, 'bin', 'cloudflared');
  if (fs.existsSync(local)) return local;

  const micromamba = (await which('micromamba', runtimeEnv.PATH)) || path.join(binDir, 'micromamba');
  if (fs.existsSync(micromamba)) {
    try {
      await run(micromamba, ['install', '-y', '-p', mambaEnv, '-c', 'conda-forge', 'cloudflared'], {
        label: 'install cloudflared',
        env: {
          ...runtimeEnv,
          MAMBA_ROOT_PREFIX: mambaRoot,
        },
        timeoutMs: 10 * 60 * 1000,
      });
      if (fs.existsSync(local)) return local;
    } catch (error) {
      addNote(`cloudflared conda install failed: ${error.message}`, runtimeEnv);
    }
  }

  if (os.platform() === 'linux') {
    const direct = path.join(binDir, 'cloudflared');
    const arch = os.arch() === 'arm64' ? 'arm64' : 'amd64';
    await run('curl', ['-L', `https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-${arch}`, '-o', direct], {
      label: 'download cloudflared',
      env: runtimeEnv,
      timeoutMs: 5 * 60 * 1000,
    });
    fs.chmodSync(direct, 0o755);
    return direct;
  }

  return null;
}

async function writeEnvFiles() {
  setMilestone('gclaw-env-files', 'running', 'Writing GCLAW env values into OPENCRM_APP.', {}, runtimeEnv);
  const databaseUrl = runtimeEnv.DATABASE_URL || env.DATABASE_URL;
  const redisUrl = runtimeEnv.REDIS_URL || env.REDIS_URL;
  if (!databaseUrl || !redisUrl) {
    setMilestone('gclaw-env-files', 'blocked', 'DATABASE_URL or REDIS_URL missing after service setup.', {}, runtimeEnv);
    throw new Error('DATABASE_URL or REDIS_URL missing after service setup.');
  }

  const baseValues = {
    DATABASE_URL: databaseUrl,
    REDIS_URL: redisUrl,
    PORT: String(config.backendPort),
    SOCKET_PORT: String(config.socketPort),
    FRONTEND_URL: `https://${config.frontendDomain}`,
    BACKEND_URL: `https://${config.backendDomain}`,
    API_PUBLIC_URL: `https://${config.backendDomain}`,
    VITE_API_URL: `https://${config.backendDomain}`,
    VITE_SOCKET_URL: `https://${config.socketDomain}`,
    OPENCRM_SOCKET_PUBLIC_PATH: config.socketPublicPath,
    SOCKET_IO_PATH: config.socketPublicPath,
  };

  writeEnvFile(path.join(appDir, '.env.gclaw'), baseValues);
  writeEnvFile(path.join(appDir, '.env'), baseValues);

  const backendEnv = path.join(appDir, 'apps', 'backend', '.env');
  if (fs.existsSync(path.dirname(backendEnv))) {
    writeEnvFile(backendEnv, {
      DATABASE_URL: databaseUrl,
      REDIS_URL: redisUrl,
      PORT: String(config.backendPort),
      SOCKET_PORT: String(config.socketPort),
      FRONTEND_URL: `https://${config.frontendDomain}`,
      BACKEND_URL: `https://${config.backendDomain}`,
      API_PUBLIC_URL: `https://${config.backendDomain}`,
      SOCKET_IO_PATH: config.socketPublicPath,
    });
  }

  const frontendEnv = path.join(appDir, 'apps', 'frontend', '.env');
  if (fs.existsSync(path.dirname(frontendEnv))) {
    writeEnvFile(frontendEnv, {
      VITE_API_URL: `https://${config.backendDomain}`,
      VITE_SOCKET_URL: `https://${config.socketDomain}`,
      VITE_SOCKET_PATH: config.socketPublicPath,
    });
  }

  setMilestone('gclaw-env-files', 'done', 'Env files prepared for GCLAW public routing.', {}, runtimeEnv);
}

function writeEnvFile(file, values) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const existing = fs.existsSync(file) ? fs.readFileSync(file, 'utf8').split(/\r?\n/) : [];
  const keys = new Set(Object.keys(values));
  const next = [];
  const seen = new Set();

  for (const line of existing) {
    const match = line.match(/^([A-Za-z_][A-Za-z0-9_]*)=/);
    if (!match || !keys.has(match[1])) {
      if (line.trim() !== '') next.push(line);
      continue;
    }
    next.push(`${match[1]}=${quoteEnv(values[match[1]])}`);
    seen.add(match[1]);
  }

  for (const [key, value] of Object.entries(values)) {
    if (!seen.has(key)) next.push(`${key}=${quoteEnv(value)}`);
  }

  fs.writeFileSync(file, `${next.join('\n')}\n`);
}

function quoteEnv(value) {
  const text = String(value);
  if (/^[A-Za-z0-9_./:@-]+$/.test(text)) return text;
  return JSON.stringify(text);
}

function spawnDetached(command, args, name, childEnv) {
  const stdout = fs.openSync(path.join(logsDir, `${name}.log`), 'a');
  const stderr = fs.openSync(path.join(logsDir, `${name}.err.log`), 'a');
  const child = spawn(command, args, {
    detached: true,
    stdio: ['ignore', stdout, stderr],
    env: childEnv,
  });
  child.unref();
  fs.writeFileSync(path.join(runDir, `${name}.pid`), `${child.pid}\n`);
  setService(name, { status: 'running', pid: child.pid, log: path.join(logsDir, `${name}.log`) }, childEnv);
  return child.pid;
}

async function run(command, args, options = {}) {
  const label = options.label || command;
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      env: options.env || runtimeEnv,
      cwd: options.cwd || repoRoot,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let stdout = '';
    let stderr = '';
    const timeout = options.timeoutMs
      ? setTimeout(() => {
          child.kill('SIGTERM');
          reject(new Error(`${label} timed out after ${options.timeoutMs}ms`));
        }, options.timeoutMs)
      : null;

    child.stdout.on('data', (chunk) => {
      stdout += chunk.toString();
      process.stdout.write(chunk);
    });
    child.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
      process.stderr.write(chunk);
    });
    child.on('error', (error) => {
      if (timeout) clearTimeout(timeout);
      reject(error);
    });
    child.on('close', (code) => {
      if (timeout) clearTimeout(timeout);
      if (code === 0) resolve({ stdout, stderr });
      else reject(new Error(`${label} exited with ${code}${stderr ? `: ${stderr.slice(-500)}` : ''}`));
    });
  });
}

async function runOk(command, args, options = {}) {
  try {
    await run(command, args, { ...options, label: options.label || command });
    return true;
  } catch {
    return false;
  }
}

async function waitForCommand(command, args, timeoutMs) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    if (await runOk(command, args, { env: runtimeEnv })) return true;
    await sleep(500);
  }
  throw new Error(`${command} did not become ready within ${timeoutMs}ms`);
}

async function waitForHttp(url, timeoutMs) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    if (await httpOk(url)) return true;
    await sleep(300);
  }
  return false;
}

function httpOk(url) {
  return new Promise((resolve) => {
    const req = http.get(url, { timeout: 500 }, (res) => {
      res.resume();
      resolve(Boolean(res.statusCode && res.statusCode >= 200 && res.statusCode < 500));
    });
    req.on('timeout', () => {
      req.destroy();
      resolve(false);
    });
    req.on('error', () => resolve(false));
  });
}

async function which(command, pathValue = env.PATH || '') {
  const paths = pathValue.split(path.delimiter).filter(Boolean);
  for (const dir of paths) {
    const candidate = path.join(dir, command);
    if (fs.existsSync(candidate)) return candidate;
  }
  return null;
}

function micromambaPlatform() {
  const platform = os.platform();
  const arch = os.arch();
  if (platform === 'linux' && arch === 'x64') return 'linux-64';
  if (platform === 'linux' && arch === 'arm64') return 'linux-aarch64';
  if (platform === 'darwin' && arch === 'x64') return 'osx-64';
  if (platform === 'darwin' && arch === 'arm64') return 'osx-arm64';
  throw new Error(`Unsupported micromamba platform: ${platform}/${arch}`);
}

function redisPortFromUrl(value) {
  if (!value) return 6379;
  try {
    return new URL(value).port || 6379;
  } catch {
    const match = String(value).match(/:(\d+)(?:\/|$)/);
    return match ? match[1] : 6379;
  }
}

function readPid(fileName) {
  const file = path.join(runDir, fileName);
  if (!fs.existsSync(file)) return null;
  const pid = Number(fs.readFileSync(file, 'utf8').trim());
  return Number.isFinite(pid) ? pid : null;
}

function processAlive(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function banner(message) {
  console.log(`\n${message}`);
  console.log('='.repeat(message.length));
  console.log(`Builder class: ${repoRoot}`);
  console.log(`OPENCRM_APP:   ${appDir}`);
  console.log(`GCLAW state:   ${stateDir(runtimeEnv)}`);
}
