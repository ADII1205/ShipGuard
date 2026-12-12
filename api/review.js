import { review } from '../lib/review.js'

const windows = new Map()
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  const local = !process.env.VERCEL && req.headers.host === 'localhost:3000'
  const origin = (local ? 'http://' : 'https://') + req.headers.host
  if (req.method !== 'POST' || req.headers.origin !== origin) {
    return res.status(403).json({error:'Open ShipGuard to start a review.'})
  }
  const client = req.headers['x-vercel-forwarded-for'] || req.socket?.remoteAddress || 'local'
  const now = Date.now()
  for (const [key, slot] of windows) if (slot.until <= now) windows.delete(key)
  const slot = windows.get(client) || {until: now + 60000, count: 0}
  if (++slot.count > 10 || windows.size >= 5000) {
    return res.status(429).json({error:'Please wait a minute before checking again.'})
  }
  windows.set(client, slot)
  const response = await review(new Request(origin + '/api/review', {
    method:'POST', headers:{Origin:origin, 'X-Site':req.headers['x-site'] || '',
      'X-ShipGuard':req.headers['x-shipguard'] || ''}
  }))
  return res.status(response.status).json(await response.json())
}
