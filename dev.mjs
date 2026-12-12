import http from 'node:http'
import {readFile} from 'node:fs/promises'
import handler from './api/review.js'
http.createServer(async (req,res) => {
  if (req.url === '/api/review') return handler(req,res)
  const path = req.url === '/' ? '/index.html' : req.url
  if (!/^\/(index\.html|(app|data|workspace|policy)\.js)$/.test(path)) return res.writeHead(404).end()
  res.setHeader('Content-Type',path.endsWith('.js')?'text/javascript':'text/html; charset=utf-8')
  res.end(await readFile('public'+path))
}).listen(3000,'localhost',()=>console.log('ShipGuard at http://localhost:3000'))
