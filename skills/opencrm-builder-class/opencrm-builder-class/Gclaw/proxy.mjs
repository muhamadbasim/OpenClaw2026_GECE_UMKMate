#!/usr/bin/env node
import fs from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import path from 'node:path';
import { readProgress, setService, stateDir } from './lib/progress-store.mjs';

const env = process.env;
const proxyHost = env.OPENCRM_GCLAW_PROXY_HOST || '127.0.0.1';
const proxyPort = Number(env.OPENCRM_GCLAW_PROXY_PORT || 8080);
const frontendDomain = normalizeHost(env.OPENCRM_FRONTEND_DOMAIN || '');
const backendDomain = normalizeHost(env.OPENCRM_BACKEND_DOMAIN || '');
const socketDomain = normalizeHost(env.OPENCRM_SOCKET_DOMAIN || env.OPENCRM_FRONTEND_DOMAIN || '');
const socketPublicPath = normalizePath(env.OPENCRM_SOCKET_PUBLIC_PATH || '/socket-io');
const socketUpstreamPath = normalizePath(env.OPENCRM_SOCKET_UPSTREAM_PATH || '/socket.io');
const frontendPort = Number(env.OPENCRM_FRONTEND_PORT || 3005);
const backendPort = Number(env.OPENCRM_BACKEND_PORT || 3010);
const socketPort = Number(env.OPENCRM_SOCKET_PORT || 3011);
const runDir = path.join(stateDir(env), 'run');

fs.mkdirSync(runDir, { recursive: true });

const server = http.createServer((req, res) => {
  if (isProgressRequest(req.url)) {
    serveProgress(req, res);
    return;
  }

  const target = resolveTarget(req);
  if (!target) {
    serveProgress(req, res);
    return;
  }

  proxyHttp(req, res, target);
});

server.on('upgrade', (req, socket, head) => {
  const target = resolveTarget(req);
  if (!target) {
    socket.destroy();
    return;
  }
  proxyUpgrade(req, socket, head, target);
});

server.listen(proxyPort, proxyHost, () => {
  fs.writeFileSync(path.join(runDir, 'proxy.pid'), `${process.pid}\n`);
  setService('proxy', {
    status: 'running',
    url: `http://${proxyHost}:${proxyPort}`,
    pid: process.pid,
  });
  console.log(`GCLAW proxy listening on http://${proxyHost}:${proxyPort}`);
});

function resolveTarget(req) {
  const reqHost = normalizeHost(req.headers.host || '');
  const url = req.url || '/';

  if (socketDomain && reqHost === socketDomain && pathMatches(url, socketPublicPath)) {
    return {
      kind: 'socket',
      hostname: '127.0.0.1',
      port: socketPort,
      rewritePath: rewritePrefix(url, socketPublicPath, socketUpstreamPath),
    };
  }

  if (backendDomain && reqHost === backendDomain) {
    return {
      kind: 'backend',
      hostname: '127.0.0.1',
      port: backendPort,
      rewritePath: url,
    };
  }

  if (frontendDomain && reqHost === frontendDomain) {
    return {
      kind: 'frontend',
      hostname: '127.0.0.1',
      port: frontendPort,
      rewritePath: url,
    };
  }

  return null;
}

function proxyHttp(req, res, target) {
  const headers = cleanHeaders(req.headers);
  headers.host = `${target.hostname}:${target.port}`;
  headers['x-forwarded-host'] = req.headers.host || '';
  headers['x-forwarded-proto'] = req.headers['x-forwarded-proto'] || 'https';
  headers['x-opencrm-gclaw-proxy'] = '1';

  const upstream = http.request(
    {
      hostname: target.hostname,
      port: target.port,
      method: req.method,
      path: target.rewritePath,
      headers,
    },
    (upstreamRes) => {
      const responseHeaders = cleanHeaders(upstreamRes.headers);
      res.writeHead(upstreamRes.statusCode || 502, responseHeaders);
      upstreamRes.pipe(res);
    },
  );

  upstream.on('error', (error) => {
    if (res.headersSent) {
      res.destroy(error);
      return;
    }
    res.writeHead(502, { 'content-type': 'text/html; charset=utf-8' });
    res.end(renderUnavailable(target, error));
  });

  req.pipe(upstream);
}

function proxyUpgrade(req, socket, head, target) {
  const headers = cleanHeaders(req.headers);
  headers.host = `${target.hostname}:${target.port}`;
  headers['x-forwarded-host'] = req.headers.host || '';
  headers['x-forwarded-proto'] = req.headers['x-forwarded-proto'] || 'https';

  const upstream = net.connect(target.port, target.hostname, () => {
    upstream.write(`${req.method} ${target.rewritePath} HTTP/${req.httpVersion}\r\n`);
    for (const [key, value] of Object.entries(headers)) {
      if (Array.isArray(value)) {
        for (const item of value) upstream.write(`${key}: ${item}\r\n`);
      } else if (value !== undefined) {
        upstream.write(`${key}: ${value}\r\n`);
      }
    }
    upstream.write('\r\n');
    if (head?.length) upstream.write(head);
    upstream.pipe(socket);
    socket.pipe(upstream);
  });

  upstream.on('error', () => socket.destroy());
  socket.on('error', () => upstream.destroy());
}

function serveProgress(req, res) {
  const progress = readProgress(env);
  if ((req.url || '').startsWith('/__gclaw/progress')) {
    res.writeHead(200, {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
    });
    res.end(`${JSON.stringify(progress, null, 2)}\n`);
    return;
  }

  res.writeHead(200, {
    'content-type': 'text/html; charset=utf-8',
    'cache-control': 'no-store',
  });
  res.end(renderProgress(progress));
}

function renderProgress(progress) {
  const groups = new Map();
  for (const milestone of progress.milestones || []) {
    const group = milestone.group || 'Other';
    if (!groups.has(group)) groups.set(group, []);
    groups.get(group).push(milestone);
  }

  const services = Object.entries(progress.services || {})
    .map(([name, service]) => `<tr><td>${escapeHtml(name)}</td><td>${escapeHtml(service.status || '')}</td><td>${escapeHtml(service.url || service.detail || '')}</td></tr>`)
    .join('');

  const groupHtml = [...groups.entries()]
    .map(([group, milestones]) => `
      <section>
        <h2>${escapeHtml(group)}</h2>
        <ol>
          ${milestones
            .map(
              (milestone) => `
                <li class="milestone ${escapeHtml(milestone.status)}">
                  <span class="badge">${escapeHtml(milestone.status)}</span>
                  <div>
                    <strong>${escapeHtml(milestone.label)}</strong>
                    <p>${escapeHtml(milestone.detail || '')}</p>
                    <small>${escapeHtml(milestone.id)} · ${escapeHtml(milestone.updatedAt || '')}</small>
                  </div>
                </li>
              `,
            )
            .join('')}
        </ol>
      </section>
    `)
    .join('');

  const notes = (progress.notes || [])
    .slice()
    .reverse()
    .map((note) => `<li><span>${escapeHtml(note.createdAt || '')}</span>${escapeHtml(note.message || '')}</li>`)
    .join('');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="refresh" content="10">
  <title>OpenCRM GCLAW Progress</title>
  <style>
    :root {
      color-scheme: light;
      --bg: #f7f8fb;
      --panel: #ffffff;
      --ink: #17202a;
      --muted: #5f6b7a;
      --line: #dfe4ec;
      --done: #137a4a;
      --running: #075a9c;
      --blocked: #a9352a;
      --warn: #8a5a00;
      --pending: #667085;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      background: var(--bg);
      color: var(--ink);
      font: 14px/1.5 ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }
    main {
      width: min(1120px, calc(100vw - 32px));
      margin: 0 auto;
      padding: 28px 0 48px;
    }
    header {
      display: flex;
      justify-content: space-between;
      gap: 16px;
      align-items: flex-start;
      padding-bottom: 18px;
      border-bottom: 1px solid var(--line);
    }
    h1, h2 { margin: 0; letter-spacing: 0; }
    h1 { font-size: 34px; line-height: 1.08; }
    h2 { font-size: 16px; margin: 24px 0 10px; }
    p { margin: 4px 0 0; color: var(--muted); }
    small { color: var(--muted); }
    .summary {
      text-align: right;
      min-width: 240px;
    }
    .summary code {
      display: inline-block;
      padding: 2px 6px;
      border: 1px solid var(--line);
      border-radius: 6px;
      background: var(--panel);
      color: var(--ink);
    }
    ol {
      list-style: none;
      margin: 0;
      padding: 0;
      display: grid;
      gap: 8px;
    }
    .milestone {
      display: grid;
      grid-template-columns: 88px 1fr;
      gap: 12px;
      align-items: start;
      padding: 12px;
      background: var(--panel);
      border: 1px solid var(--line);
      border-radius: 8px;
    }
    .badge {
      display: inline-flex;
      justify-content: center;
      min-width: 76px;
      padding: 3px 8px;
      border-radius: 999px;
      color: white;
      background: var(--pending);
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
    }
    .done .badge { background: var(--done); }
    .running .badge { background: var(--running); }
    .blocked .badge { background: var(--blocked); }
    .warn .badge { background: var(--warn); }
    .skipped .badge { background: var(--muted); }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 18px;
      background: var(--panel);
      border: 1px solid var(--line);
      border-radius: 8px;
      overflow: hidden;
    }
    td, th {
      padding: 9px 12px;
      border-bottom: 1px solid var(--line);
      text-align: left;
      vertical-align: top;
    }
    th { color: var(--muted); font-weight: 700; }
    tr:last-child td { border-bottom: 0; }
    .notes {
      margin: 10px 0 0;
      padding: 0;
      list-style: none;
      display: grid;
      gap: 6px;
    }
    .notes li {
      display: grid;
      grid-template-columns: 180px 1fr;
      gap: 10px;
      padding: 8px 0;
      border-bottom: 1px solid var(--line);
    }
    .notes span { color: var(--muted); }
    @media (max-width: 720px) {
      header { display: block; }
      h1 { font-size: 26px; }
      .summary { text-align: left; margin-top: 12px; min-width: 0; }
      .milestone { grid-template-columns: 1fr; }
      .notes li { grid-template-columns: 1fr; }
    }
  </style>
</head>
<body>
  <main>
    <header>
      <div>
        <h1>OpenCRM GCLAW Progress</h1>
        <p>Public rebuild status for rootless OpenClaw sessions.</p>
      </div>
      <div class="summary">
        <strong>${escapeHtml(progress.status || 'pending')}</strong>
        <p>Updated ${escapeHtml(progress.updatedAt || '')}</p>
        <p><code>${escapeHtml(progress.appDir || '')}</code></p>
      </div>
    </header>
    <table>
      <thead><tr><th>Service</th><th>Status</th><th>Info</th></tr></thead>
      <tbody>${services || '<tr><td colspan="3">No services reported yet.</td></tr>'}</tbody>
    </table>
    ${groupHtml}
    <section>
      <h2>Notes</h2>
      <ul class="notes">${notes || '<li><span>-</span>No notes yet.</li>'}</ul>
    </section>
  </main>
  <script>
    setTimeout(() => location.reload(), 5000);
  </script>
</body>
</html>`;
}

function renderUnavailable(target, error) {
  const progress = readProgress(env);
  return `<!doctype html><html><head><meta charset="utf-8"><title>OpenCRM upstream pending</title></head><body style="font-family:system-ui;padding:32px;line-height:1.5"><h1>${escapeHtml(target.kind)} is not ready yet</h1><p>The GCLAW proxy is alive, but ${escapeHtml(target.kind)} at 127.0.0.1:${target.port} did not respond.</p><p>${escapeHtml(error.message)}</p><p><a href="/__gclaw">View public progress</a></p><pre>${escapeHtml(JSON.stringify(progress.services || {}, null, 2))}</pre></body></html>`;
}

function cleanHeaders(headers) {
  const blocked = new Set([
    'connection',
    'keep-alive',
    'proxy-authenticate',
    'proxy-authorization',
    'te',
    'trailer',
    'transfer-encoding',
    'upgrade',
  ]);
  const next = {};
  for (const [key, value] of Object.entries(headers)) {
    if (!blocked.has(key.toLowerCase())) next[key] = value;
  }
  return next;
}

function isProgressRequest(url = '/') {
  return url === '/__gclaw' || url.startsWith('/__gclaw/');
}

function normalizeHost(value) {
  return String(value).toLowerCase().split(':')[0].trim();
}

function normalizePath(value) {
  const text = String(value || '/').trim();
  return text.startsWith('/') ? text.replace(/\/+$/, '') || '/' : `/${text.replace(/\/+$/, '')}`;
}

function pathMatches(url, prefix) {
  return url === prefix || url.startsWith(`${prefix}/`) || url.startsWith(`${prefix}?`);
}

function rewritePrefix(url, fromPrefix, toPrefix) {
  if (url === fromPrefix) return toPrefix;
  if (url.startsWith(`${fromPrefix}?`)) return `${toPrefix}${url.slice(fromPrefix.length)}`;
  return `${toPrefix}${url.slice(fromPrefix.length)}`;
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
