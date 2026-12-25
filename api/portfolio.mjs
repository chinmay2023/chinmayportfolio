import { readPortfolioHandler, methodNotAllowed } from '../server/vercel-api.mjs';
export default async function handler(req, res) {
  if (req.method !== 'GET') return methodNotAllowed(res);
  return readPortfolioHandler(req, res);
}
