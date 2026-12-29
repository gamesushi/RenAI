// 只监听本机。浏览器不能指定服务地址或读取密钥。
import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
const path = fileURLToPath(new URL('立绘工坊.html', import.meta.url))
async function receive(stream, max) {
  const parts = []
  let n = 0
  for await (const part of stream) {
    n += part.length
    if (n > max) throw Error('limit')
    parts.push(part)
  }
  return JSON.parse(Buffer.concat(parts).toString('utf8'))
}
const validImage = /^data:image\/(png|jpeg|webp);base64,([a-zA-Z0-9+/]+={0,2})$/
export function studio({ url, key, model } = {}) {
  const gateway = url ? new URL(url) : null
  if (
    gateway &&
    gateway.protocol !== 'https:' &&
    !(gateway.protocol === 'http:' && ['127.0.0.1', 'localhost'].includes(gateway.hostname))
  )
    throw Error('绘图服务须用 HTTPS 或本地回环地址')
  let busy = false
  return createServer(async (req, res) => {
    const host = '127.0.0.1:' + req.socket.localPort
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:; connect-src 'self' data:; frame-ancestors 'none'; base-uri 'none'",
    )
    const reply = (code, data) => {
      res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify(data))
    }
    if (req.headers.host !== host) return reply(403, { error: '仅允许本机访问' })
    if (req.method === 'GET' && req.url === '/') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
      res.end(readFileSync(path))
      return
    }
    if (req.method === 'GET' && req.url === '/capabilities')
      return reply(200, { host: gateway?.host || null })
    if (req.method !== 'POST' || req.url !== '/render') return reply(404, {})
    if (
      req.headers.origin !== 'http://' + host ||
      req.headers['content-type'] !== 'application/json'
    )
      return reply(403, { error: '请在工坊本页操作' })
    if (!gateway) return reply(503, { error: '未配置绘图服务' })
    if (busy) return reply(429, { error: '请等待上一张图生成完毕' })
    busy = true
    try {
      const { image, prompt } = await receive(req, 18000000)
      const match = typeof image === 'string' && validImage.exec(image)
      if (!match || typeof prompt !== 'string' || !prompt.trim() || prompt.length > 4500)
        return reply(400, { error: '请检查参考图和提示词' })
      const form = new FormData()
      form.set(
        'image',
        new Blob([Buffer.from(match[2], 'base64')], { type: 'image/' + match[1] }),
        'reference.' + match[1],
      )
      form.set('prompt', prompt)
      if (model) form.set('model', model)
      form.set('background', 'transparent')
      form.set('size', '1024x1024')
      form.set('output_format', 'png')
      const result = await fetch(gateway, {
        method: 'POST',
        body: form,
        redirect: 'error',
        signal: AbortSignal.timeout(300000),
        headers: key ? { Authorization: 'Bearer ' + key } : {},
      })
      if (!result.ok)
        return reply(502, { error: '绘图服务返回 ' + result.status + '，请核对模型、权限和余额。' })
      const b64 = (await receive(result.body, 18000000)).data?.[0]?.b64_json
      if (
        typeof b64 !== 'string' ||
        !b64.startsWith('iVBORw0KGgo') ||
        !/^[a-zA-Z0-9+/=]+$/.test(b64)
      )
        throw Error('invalid image')
      reply(200, { image: 'data:image/png;base64,' + b64 })
    } catch {
      reply(502, { error: '绘图失败，请检查服务地址和返回的透明 PNG 格式。原稿已保留。' })
    } finally {
      busy = false
    }
  })
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  studio({
    url: process.env.PORTRAIT_RENDER_URL,
    key: process.env.PORTRAIT_RENDER_KEY,
    model: process.env.PORTRAIT_RENDER_MODEL,
  }).listen(4195, '127.0.0.1', () => console.log('http://127.0.0.1:4195/'))
}
