import crypto from 'node:crypto';
import { createSession, clearSessionCookie, sessionCookie, sessionFrom, verifyCredentials } from './auth.mjs';
import { defaultContent } from './content-store.mjs';

const config = () => ({
  url: (process.env.SUPABASE_URL || '').replace(/\/$/, ''),
  key: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
  adminId: process.env.ADMIN_ID || process.env.ADMIN_EMAIL || '',
  adminPassword: process.env.ADMIN_PASSWORD || '',
  sessionSecret: process.env.SESSION_SECRET || ''
});
const send = (res, status, value, headers = {}) => {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers });
  res.end(JSON.stringify(value));
};
export const ok = (res, value, headers) => send(res, 200, value, headers);
export const fail = (res, status, message) => send(res, status, { error: message });
export const methodNotAllowed = res => fail(res, 405, 'Method not allowed.');
export const bodyOf = req => {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') { try { return JSON.parse(req.body); } catch {} }
  return {};
};
export const authSettings = () => config();
export const hasSession = req => {
  const cfg = config();
  return !!cfg.sessionSecret && !!sessionFrom(req, cfg.sessionSecret);
};
export const login = (req, res) => {
  const cfg = config();
  if (!cfg.adminId || !cfg.adminPassword || !cfg.sessionSecret) return fail(res, 503, 'Admin login is not configured in Vercel environment variables.');
  const input = bodyOf(req);
  if (!verifyCredentials(input.email, input.password, { adminEmail: cfg.adminId, adminPassword: cfg.adminPassword })) return fail(res, 401, 'Admin ID or password is incorrect.');
  const token = createSession(cfg.sessionSecret);
  return ok(res, { ok: true }, { 'Set-Cookie': sessionCookie(token, req.headers['x-forwarded-proto'] === 'https') });
};
export const logout = (req, res) => ok(res, { ok: true }, { 'Set-Cookie': clearSessionCookie(req.headers['x-forwarded-proto'] === 'https') });

function requireStorage() {
  const cfg = config();
  if (!cfg.url || !cfg.key) throw Object.assign(new Error('Portfolio storage is not configured. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Vercel project settings.'), { status: 503 });
  return cfg;
}
async function supabase(path, options = {}) {
  const cfg = requireStorage();
  const response = await fetch(`${cfg.url}${path}`, {
    ...options,
    headers: { apikey: cfg.key, Authorization: `Bearer ${cfg.key}`, ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...options.headers }
  });
  const text = await response.text();
  if (!response.ok) throw Object.assign(new Error(`Portfolio storage returned ${response.status}: ${text.slice(0, 300)}`), { status: response.status >= 500 ? 502 : response.status });
  return text ? JSON.parse(text) : null;
}
export async function readPortfolio() {
  const rows = await supabase('/rest/v1/portfolio_content?id=eq.1&select=content');
  if (rows?.[0]?.content) return rows[0].content;
  await savePortfolio(defaultContent);
  return defaultContent;
}
export async function savePortfolio(content) {
  await supabase('/rest/v1/portfolio_content?on_conflict=id', {
    method: 'POST',
    headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify({ id: 1, content, updated_at: new Date().toISOString() })
  });
}
export async function readPortfolioHandler(req, res) {
  try { return ok(res, await readPortfolio()); }
  catch (error) {
    // Vercel has no persistent local disk. Until Supabase is configured, keep
    // the public portfolio usable from the checked-in defaults instead of
    // returning an error that leaves dynamic sections blank.
    const cfg = config();
    if (error.status === 503 && (!cfg.url || !cfg.key)) return ok(res, defaultContent);
    return fail(res, error.status || 500, error.message || 'Could not load portfolio content.');
  }
}

const validUrl = value => {
  if (!value) return true;
  try { return ['http:', 'https:', 'mailto:'].includes(new URL(value).protocol); } catch { return false; }
};
export function validatePortfolio(content) {
  if (!content || typeof content !== 'object' || !content.profile || typeof content.profile !== 'object' || !['skills', 'projects', 'experience', 'education', 'certifications'].every(key => Array.isArray(content[key]))) return 'Content is missing one or more portfolio sections.';
  if (typeof content.typedSubtitle !== 'string') return 'Animated subtitle must be text.';
  for (const key of ['github', 'linkedin']) if (!validUrl(content.profile[key])) return `Profile ${key} must be a valid URL.`;
  if (content.profile.photoUrl && !validUrl(content.profile.photoUrl) && !/^(?:\/?uploads\/[\w-]+\.(?:png|jpe?g|webp|gif)|\/?[\w.-]+\.(?:png|jpe?g|webp|gif))$/i.test(content.profile.photoUrl)) return 'Profile photo URL is invalid.';
  for (const item of content.experience) if (!item || ['role', 'company', 'location', 'period', 'description'].some(key => typeof (item[key] ?? '') !== 'string')) return 'Invalid experience entry.';
  for (const item of content.education) if (!item || ['degree', 'institution', 'details'].some(key => typeof (item[key] ?? '') !== 'string')) return 'Invalid education entry.';
  for (const item of content.skills) if (!item || ['category', 'title'].some(key => typeof (item[key] ?? '') !== 'string') || !Array.isArray(item.items) || item.items.some(value => typeof value !== 'string')) return 'Invalid skill group.';
  for (const item of content.projects) if (!item || ['title', 'category', 'githubUrl', 'liveUrl'].some(key => typeof (item[key] ?? '') !== 'string') || !validUrl(item.githubUrl) || !validUrl(item.liveUrl) || !Array.isArray(item.highlights) || !Array.isArray(item.technologies)) return 'Invalid project entry.';
  for (const item of content.certifications) if (!item || ['name', 'issuer', 'date', 'description', 'url'].some(key => typeof (item[key] ?? '') !== 'string') || !validUrl(item.url) || (item.courses && (!Array.isArray(item.courses) || item.courses.some(course => !course || typeof course.name !== 'string' || typeof course.url !== 'string' || !validUrl(course.url))))) return 'Invalid certification entry.';
  return null;
}
export async function updatePortfolio(req, res) {
  if (!hasSession(req)) return fail(res, 401, 'Sign in to continue.');
  try {
    const content = bodyOf(req);
    const existing = await readPortfolio();
    content.profile ||= {};
    content.profile.name = existing.profile?.name || defaultContent.profile.name;
    const problem = validatePortfolio(content);
    if (problem) return fail(res, 400, problem);
    content.updatedAt = new Date().toISOString();
    await savePortfolio(content);
    return ok(res, { ok: true, updatedAt: content.updatedAt });
  } catch (error) { return fail(res, error.status || 500, error.message || 'Could not save portfolio content.'); }
}
export async function uploadPhoto(req, res) {
  if (!hasSession(req)) return fail(res, 401, 'Sign in to continue.');
  try {
    const input = bodyOf(req);
    if (!/^image\/(jpeg|png|webp|gif)$/.test(input.type || '') || typeof input.data !== 'string') return fail(res, 400, 'Upload a PNG, JPEG, WebP, or GIF image.');
    const bytes = Buffer.from(input.data, 'base64');
    if (!bytes.length || bytes.length > 3 * 1024 * 1024) return fail(res, 413, 'Image must be 3 MB or smaller for Vercel upload.');
    const cfg = requireStorage();
    const ext = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif' }[input.type];
    const path = `profile/${crypto.randomUUID()}.${ext}`;
    const response = await fetch(`${cfg.url}/storage/v1/object/portfolio/${path}`, {
      method: 'POST', headers: { apikey: cfg.key, Authorization: `Bearer ${cfg.key}`, 'Content-Type': input.type, 'x-upsert': 'false' }, body: bytes
    });
    if (!response.ok) throw Object.assign(new Error(`Photo storage returned ${response.status}: ${(await response.text()).slice(0, 250)}`), { status: response.status >= 500 ? 502 : response.status });
    return ok(res, { url: `${cfg.url}/storage/v1/object/public/portfolio/${path}` });
  } catch (error) { return fail(res, error.status || 500, error.message || 'Could not upload photo.'); }
}
