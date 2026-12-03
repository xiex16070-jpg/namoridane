import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { siteDeployment } from './lib/site-deployment.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const env = { ...process.env, NAMORI_DEPLOY_TARGET: 'cloudflare' }
const deployment = siteDeployment(env)
const dist = path.join(root, deployment.outDir)
const cache = path.join(root, '.cache')
fs.mkdirSync(cache, { recursive: true })
const stage = fs.mkdtempSync(path.join(cache, 'cloudflare-build-'))
env.NAMORI_CLOUDFLARE_STAGE = stage

function run(script, ...args) {
  const result = spawnSync(process.execPath, [script, ...args], { cwd: root, env, stdio: 'inherit' })
  if (result.error) throw result.error
  if (result.status !== 0) throw new Error(`${script} exited with ${result.signal ?? result.status}`)
}

function checkAssets() {
  let count = 0
  let bytes = 0
  let largest = { name: '', size: 0 }
  for (const name of fs.readdirSync(dist, { recursive: true })) {
    const file = fs.statSync(path.join(dist, name))
    if (!file.isFile()) continue
    count++
    bytes += file.size
    if (file.size > largest.size) largest = { name, size: file.size }
    if (file.size > 25 * 1024 ** 2) throw new Error(`Pages 25 MiB asset limit exceeded: ${name}`)
  }
  if (count > 20_000) throw new Error(`Pages Free limit of 20,000 files exceeded (${count})`)
  const readItems = (name) => JSON.parse(fs.readFileSync(path.join(dist, 'data', name), 'utf8')).items
  const diaries = readItems('index.json')
  const illustrations = readItems('extras.json')
  if (!diaries.length || !illustrations.length) throw new Error('Empty public diary or illustration index')
  const requiredFiles = [
    ...diaries.flatMap((item) => [item.thumb, item.large, item.original, `item/${item.id}/index.html`]),
    ...illustrations.flatMap((item) => [item.thumb, item.large]),
  ]
  for (const file of requiredFiles) {
    if (!fs.statSync(path.join(dist, file), { throwIfNoEntry: false })?.isFile()) throw new Error(`Missing public asset: ${file}`)
  }
  const mib = (size) => (size / 1024 ** 2).toFixed(2)
  console.log(`[cloudflare] ${count.toLocaleString('en-US')} files, ${mib(bytes)} MiB. Largest: ${largest.name} (${mib(largest.size)} MiB).`)
}

try {
  run('node_modules/typescript/bin/tsc', '-b')
  // Start with authored static assets. All generated data and diary imagery are
  // recreated from the public classification in an isolated directory.
  const source = path.join(root, 'public')
  const generated = new Set(['data', 'images', path.join('extras', 'ig')])
  fs.cpSync(source, path.join(stage, 'public'), {
    recursive: true,
    filter: (file) => !generated.has(path.relative(source, file)),
  })
  run('scripts/build-index.mjs', '--mode=public')
  run('node_modules/vite/bin/vite.js', 'build', '--mode', 'public')
  run('scripts/build-static-pages.mjs')

  fs.copyFileSync(path.join(root, 'cloudflare', '_headers'), path.join(dist, '_headers'))
  fs.copyFileSync(path.join(root, 'cloudflare', '_redirects'), path.join(dist, '_redirects'))
  checkAssets()
} finally {
  if (path.dirname(stage) === cache && path.basename(stage).startsWith('cloudflare-build-')) {
    fs.rmSync(stage, { recursive: true, force: true })
  }
}
