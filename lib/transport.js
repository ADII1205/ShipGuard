import { resolve4 } from 'node:dns/promises'
import { get } from 'node:https'
import { isIPv4, BlockList } from 'node:net'

const reserved = new BlockList()
for (const range of [
  '0.0.0.0/8','10.0.0.0/8','100.64.0.0/10','127.0.0.0/8','169.254.0.0/16',
  '172.16.0.0/12','192.0.0.0/24','192.0.2.0/24','192.88.99.0/24','192.168.0.0/16',
  '198.18.0.0/15','198.51.100.0/24','203.0.113.0/24','224.0.0.0/3','168.63.129.16/32'
]) {
  const [ip, bits] = range.split('/')
  reserved.addSubnet(ip, Number(bits))
}
export function publicAddress(ip) {
  return isIPv4(ip) && !reserved.check(ip)
}

export async function homepage(url, {signal}) {
  const {hostname} = new URL(url)
  const addresses = await resolve4(hostname)
  if (!addresses.length || !addresses.every(publicAddress)) throw new Error('Destination refused')
  // Connect only to a validated address. Keep the hostname for TLS and virtual hosting.
  return new Promise((resolve, reject) => {
    get({
      hostname: addresses[0], servername: hostname, port: 443, path: '/',
      headers: {Host: hostname, Accept: 'text/html'}, agent: false, signal
    }, res => {
      const headers = new Headers()
      for (let i = 0; i < res.rawHeaders.length; i += 2) {
        headers.append(res.rawHeaders[i], res.rawHeaders[i+1])
      }
      const status = res.statusCode
      res.destroy()
      resolve({status, ok: status >= 200 && status < 300, headers})
    }).on('error', reject)
  })
}
