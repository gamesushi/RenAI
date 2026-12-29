import { readFileSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { fileURLToPath } from 'node:url'
process.chdir(fileURLToPath(new URL('.', import.meta.url)))
const page = readFileSync('index.html', 'utf8')
  .replace(
    '<link rel="stylesheet" href="style.css">',
    () => '<style>' + readFileSync('style.css', 'utf8') + '</style>',
  )
  .replace(
    /<script src="(\w+.js)"><\/script>/g,
    (_, src) => '<script>' + readFileSync(src, 'utf8') + '</script>',
  )
writeFileSync('月落洼·时珞庄案.html', page)
if (process.argv.includes('--serve'))
  createServer((req, res) => {
    if (req.url.split('?')[0] !== '/') {
      res.writeHead(404)
      res.end()
      return
    }
    res.writeHead(200, { 'Content-Type': 'text/html;charset=utf-8', 'Cache-Control': 'no-store' })
    res.end(readFileSync('月落洼·时珞庄案.html'))
  }).listen(4194, '127.0.0.1', () => console.log('http://127.0.0.1:4194/'))
