import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { config, rootDir, uploadsDir } from './config.mjs';
import { readContent, writeContent } from './content-store.mjs';
import { clearSessionCookie, createSession, sessionCookie, sessionFrom, verifyCredentials } from './auth.mjs';

const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.webp': 'image/webp' };
const json = (res, status, body, headers = {}) => { res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers }); res.end(JSON.stringify(body)); };
async function bodyJson(req, limit = 1024 * 1024) {
  let raw = ''; for await (const chunk of req) { raw += chunk; if (Buffer.byteLength(raw) > limit) throw Object.assign(new Error('Request body is too large.'), { status: 413 }); }
  try { return JSON.parse(raw || '{}'); } catch { throw Object.assign(new Error('Request body must be valid JSON.'), { status: 400 }); }
}
function validUrl(value, allowRelative = false) {
  if (!value) return true;
  try {
    const parsed = allowRelative ? new URL(value, 'http://portfolio.local') : new URL(value);
    return ['http:', 'https:', 'mailto:'].includes(parsed.protocol) && (!allowRelative || parsed.origin === 'http://portfolio.local' || /^https?:\/\//i.test(value) || /^mailto:/i.test(value));
  } catch { return false; }
}
function validateContent(value) {
  if (!value || typeof value !== 'object' || !value.profile || typeof value.profile !== 'object' || !['experience', 'certifications', 'skills', 'projects', 'education'].every(key => Array.isArray(value[key]))) return 'Content must include profile, skills, projects, experience, education, and certifications.';
  if (typeof value.typedSubtitle !== 'string') return 'Animated subtitle must be text.';
  for (const key of ['github', 'linkedin']) if (!validUrl(value.profile[key])) return `Profile ${key} must be a valid http, https, or mailto URL.`;
  if (!validUrl(value.profile.photoUrl, true)) return 'Profile photoUrl must be a valid http, https, or local URL.';
  for (const [kind, keys] of [['experience', ['role', 'company', 'location', 'period', 'description']], ['certifications', ['name', 'issuer', 'date', 'description', 'url']]]) {
    if (value[kind].length > 100) return `Too many ${kind} entries.`;
    for (const item of value[kind]) {
      if (!item || typeof item !== 'object' || keys.some(key => typeof (item[key] ?? '') !== 'string')) return `Invalid ${kind} entry.`;
      if (kind === 'certifications' && !validUrl(item.url)) return 'Certification URL must be a valid http, https, or mailto URL.';
    }
  }
  for (const skill of value.skills) {
    if (!skill || ['category', 'title', 'icon'].some(key => typeof (skill[key] ?? '') !== 'string') || !Array.isArray(skill.items) || skill.items.some(item => typeof item !== 'string')) return 'Invalid skill group.';
  }
  for (const project of value.projects) {
    if (!project || ['title', 'category', 'githubUrl', 'liveUrl'].some(key => typeof (project[key] ?? '') !== 'string') || !Array.isArray(project.highlights) || project.highlights.some(item => typeof item !== 'string') || !Array.isArray(project.technologies) || project.technologies.some(item => typeof item !== 'string')) return 'Invalid project.';
    if (!validUrl(project.githubUrl) || !validUrl(project.liveUrl)) return 'Project links must be valid http or https URLs.';
  }
  for (const item of value.education) if (!item || ['degree', 'institution', 'details'].some(key => typeof (item[key] ?? '') !== 'string')) return 'Invalid education entry.';
  for (const cert of value.certifications) if (cert.courses && (!Array.isArray(cert.courses) || cert.courses.some(course => !course || typeof course.name !== 'string' || typeof course.url !== 'string' || !validUrl(course.url)))) return 'Invalid certification course link.';
  return null;
}
async function serveFile(res, filePath) {
  try { const data = await fs.readFile(filePath); res.writeHead(200, { 'Content-Type': mime[path.extname(filePath).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff' }); res.end(data); }
  catch { json(res, 404, { error: 'Not found.' }); }
}
const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    if (req.method === 'GET' && url.pathname === '/api/health') return json(res, 200, { ok: true });
    if (req.method === 'GET' && url.pathname === '/api/portfolio') return json(res, 200, await readContent(), { 'Cache-Control': 'no-store, max-age=0' });
    if (url.pathname.startsWith('/api/admin/')) {
      const token = sessionFrom(req, config.sessionSecret);
      if (req.method === 'GET' && url.pathname === '/api/admin/session') return json(res, 200, { authenticated: !!token });
      if (req.method === 'POST' && url.pathname === '/api/admin/login') {
        const credentials = await bodyJson(req, 16 * 1024);
        if (!config.adminEmail || !config.adminPassword || !config.sessionSecret) return json(res, 503, { error: 'Admin setup is incomplete. Configure ADMIN_EMAIL, ADMIN_PASSWORD, and SESSION_SECRET in .env.' });
        if (!verifyCredentials(credentials.email, credentials.password, config)) return json(res, 401, { error: 'Email or password is incorrect.' });
        const session = createSession(config.sessionSecret); return json(res, 200, { ok: true }, { 'Set-Cookie': sessionCookie(session, req.headers['x-forwarded-proto'] === 'https') });
      }
      if (req.method === 'POST' && url.pathname === '/api/admin/logout') return json(res, 200, { ok: true }, { 'Set-Cookie': clearSessionCookie(req.headers['x-forwarded-proto'] === 'https') });
      if (!token) return json(res, 401, { error: 'Sign in to continue.' });
      if (req.method === 'PUT' && url.pathname === '/api/admin/portfolio') {
        const content = await bodyJson(req, 1024 * 1024);
        content.profile ||= {};
        content.profile.name = (await readContent()).profile.name;
        const problem = validateContent(content); if (problem) return json(res, 400, { error: problem });
        content.updatedAt = new Date().toISOString(); await writeContent(content); return json(res, 200, { ok: true, updatedAt: content.updatedAt });
      }
      if (req.method === 'POST' && url.pathname === '/api/admin/upload') {
        const { name, type, data } = await bodyJson(req, 8 * 1024 * 1024);
        if (!/^image\/(jpeg|png|webp|gif)$/.test(type || '') || typeof data !== 'string') return json(res, 400, { error: 'Upload a PNG, JPEG, WebP, or GIF image.' });
        const bytes = Buffer.from(data, 'base64'); if (!bytes.length || bytes.length > 5 * 1024 * 1024) return json(res, 413, { error: 'Image must be smaller than 5 MB.' });
        const ext = ({ 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif' })[type];
        const file = `${crypto.randomUUID()}${ext}`; await fs.mkdir(uploadsDir, { recursive: true }); await fs.writeFile(path.join(uploadsDir, file), bytes, { flag: 'wx' });
        return json(res, 201, { url: `/uploads/${file}` });
      }
      return json(res, 404, { error: 'Admin endpoint not found.' });
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') return json(res, 405, { error: 'Method not allowed.' });
    if (url.pathname.startsWith('/uploads/')) {
      const name = path.basename(url.pathname); if (name !== url.pathname.slice('/uploads/'.length)) return json(res, 400, { error: 'Invalid file path.' });
      return serveFile(res, path.join(uploadsDir, name));
    }
    const normalized = url.pathname === '/' ? '/portfolio.html' : url.pathname === '/admin' ? '/admin.html' : url.pathname;
    const target = path.resolve(rootDir, `.${normalized}`);
    if (!target.startsWith(`${rootDir}${path.sep}`)) return json(res, 403, { error: 'Forbidden.' });
    return serveFile(res, target);
  } catch (error) { return json(res, error.status || 500, { error: error.message || 'Internal server error.' }); }
});

server.listen(config.port, () => console.log(`Portfolio running at http://localhost:${config.port}`));
