import { ok, hasSession, methodNotAllowed } from '../../server/vercel-api.mjs';
export default function handler(req, res) {
  if (req.method !== 'GET') return methodNotAllowed(res);
  return ok(res, { authenticated: hasSession(req) });
}
