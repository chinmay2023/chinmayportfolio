import { uploadPhoto, methodNotAllowed } from '../../server/vercel-api.mjs';
export default async function handler(req, res) {
  if (req.method !== 'POST') return methodNotAllowed(res);
  return uploadPhoto(req, res);
}
