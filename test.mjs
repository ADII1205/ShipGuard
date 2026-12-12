import assert from 'node:assert/strict'
import {review} from './lib/review.js'
import {publicAddress} from './lib/transport.js'
let count=0,mode=200
const mock=async(url,opts)=>{
 count++
 assert.equal(url,'https://demo.example/')
 assert.equal(opts.redirect,'manual')
 assert.equal(opts.credentials,'omit')
 return new Response('',{status:mode,headers:{'Content-Type':'text/html','Set-Cookie':'sid=PRIVATE; HttpOnly; Secure','Content-Security-Policy':"default-src 'self'; frame-ancestors 'none'",'Location':'https://www.demo.example/private?key=PRIVATE'}})
}
const request=(site,auth='authorized')=>review(new Request('https://app.example/api/review',{method:'POST',headers:{Origin:'https://app.example','X-Site':site,'X-ShipGuard':auth}}),mock)
for(const s of ['https://127.0.0.1','https://foo.internal','http://demo.example','https://demo.example/private','https://demo.example?key=1','https://app.example'])assert.equal((await request(s)).status,400)
assert.equal((await request('https://demo.example','no')).status,403)
assert.equal(count,0)
let result=await (await request('https://demo.example')).json()
assert.equal(result.items.length,11)
assert.equal(result.items.filter(x=>x.state==='Observed').length,5)
assert.ok(!JSON.stringify(result).includes('PRIVATE'))
mode=301
assert.equal((await (await request('https://demo.example')).json()).destination,'https://www.demo.example')
assert.equal(count,2)
mode=403
assert.equal((await request('https://demo.example')).status,422)
console.log('Passed checks for permissions, destination validation, report, redaction, redirects and error states')

for (const ip of ['127.0.0.1','169.254.169.254','::1','10.0.0.1','172.20.0.1','192.168.1.1','100.64.0.1','0.0.0.0']) assert.equal(publicAddress(ip),false)
assert.equal(publicAddress('1.1.1.1'),true)
