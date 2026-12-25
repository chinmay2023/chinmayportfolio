import { logout, methodNotAllowed } from '../../server/vercel-api.mjs';
export default function handler(req, res) {
  if (req.method !== 'POST') return methodNotAllowed(res);
  return logout(req, res);
}
