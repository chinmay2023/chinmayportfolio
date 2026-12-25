import { updatePortfolio, methodNotAllowed } from '../../server/vercel-api.mjs';
export default async function handler(req, res) {
  if (req.method !== 'PUT') return methodNotAllowed(res);
  return updatePortfolio(req, res);
}
