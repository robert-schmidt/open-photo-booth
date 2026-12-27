// The Nikon side of camera-helper against a stand-in for Nikon's module (nikon-module.cpp). It needs macOS and the SDK's
// headers in drivers/, which aren't in git: elsewhere there's nothing to test. Run: npm test
import assert from 'node:assert'
import { execFile, spawn } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const root = path.join(import.meta.dirname, '..'), headers = path.join(process.env.BOOTH_DRIVERS || path.join(root, 'drivers'), 'nikon', 'z', 'Module', 'Mac', 'HeaderFile')
if (process.platform !== 'darwin' || !fs.existsSync(headers)) {
  console.log("(Nikon's SDK is not here: its cameras are not checked)")
  process.exit(0)
}
const tmp = fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()), 'booth-nikon-')), helper = path.join(tmp, 'camera-helper')
const module = path.join(tmp, 'TypeCommon Module.bundle', 'Contents')
fs.mkdirSync(path.join(module, 'MacOS'), { recursive: true })
fs.writeFileSync(path.join(module, 'Info.plist'), '<plist version="1.0"><dict><key>CFBundleExecutable</key><string>module</string><key>CFBundlePackageType</key><string>BNDL</string></dict></plist>')
const clang = (...args) => new Promise((res, rej) => execFile('clang++', ['-std=c++17', '-isystem', headers, ...args], (e, _out, err) => (e ? rej(new Error(err)) : res())))

// One camera, with an empty folder for its photos and a home for the module's settings files.
function camera(name, saves) {
  const at = path.join(tmp, name), dir = path.join(at, 'photos'), live = path.join(at, 'live')
  fs.mkdirSync(dir, { recursive: true })
  return { dir, live, env: { ...process.env, HOME: at, NIKON_CAMERA: at, NIKON_SAVES: saves } }
}
// The helper as the app runs it (cameras.js): one command after the other, then stdin closes, as when the booth quits.
async function serve({ dir, env }, ...ops) {
  const p = spawn(helper, ['--dir', dir], { env, stdio: ['pipe', 'pipe', 'inherit'] }), answers = []
  const exit = new Promise(res => p.on('exit', res))
  let buf = Buffer.alloc(0), next
  p.stdout.on('data', d => {
    buf = Buffer.concat([buf, d])
    while (buf.length >= 5 && buf.length >= 5 + buf.readUInt32BE(0)) {
      const n = buf.readUInt32BE(0), body = buf.subarray(5, 5 + n), json = buf[4] === 0
      buf = buf.subarray(5 + n)
      if (json) next(JSON.parse(body))
    }
  })
  for (const [i, op] of ops.entries()) {
    const answer = new Promise(res => { next = res })
    p.stdin.write(`${i} ${op}\n`)
    answers.push(await answer)
  }
  p.stdin.end()
  assert.equal(await exit, 0)
  return answers
}

try {
  await Promise.all([
    clang('-DHAVE_NIKON', path.join(root, 'camera-helper', 'main.cpp'), path.join(root, 'camera-helper', 'nikon.cpp'), '-framework', 'CoreFoundation', '-o', helper),
    clang('-bundle', path.join(root, 'test', 'nikon-module.cpp'), '-framework', 'CoreFoundation', '-o', path.join(module, 'MacOS', 'module')),
  ])
  await Promise.all([
    async () => {
      const c = camera('jpg', 'jpg'), took = await serve(c, 'open nikon:Z 7_2', 'live 1', 'focus', 'shoot', 'shoot')
      assert.deepEqual(took.map(a => a.message ?? a.ok), [true, true, true, true, true])
      assert.deepEqual(took.slice(3).map(a => fs.readFileSync(a.file, 'utf8')), ['a full-size jpg', 'a full-size jpg'], 'the photo is where the helper says')
      assert.ok(!fs.existsSync(c.live), 'live view is off again when the booth quits')
    },
    async () => {
      const c = camera('left-on', 'jpg')
      fs.writeFileSync(c.live, 'on') // by a booth that was cut off
      const said = await new Promise(res => execFile(helper, ['probe', '--dir', c.dir], { env: c.env }, (_e, _out, err) => res(err)))
      assert.match(said, /Live view: [1-9]\d* frames[^]*Photo: .*SImage\.001\.jpg/)
    },
    async () => {
      const c = camera('both', 'jpg nef'), took = await serve(c, 'open nikon:Z 7_2', 'shoot', 'shoot')
      assert.deepEqual(took.slice(1).map(a => fs.readFileSync(a.file, 'utf8')), ['a full-size jpg', 'a full-size jpg'])
      assert.ok(fs.readdirSync(c.dir).filter(f => f.endsWith('.nef')).length < 2, 'RAW files do not pile up')
    },
    async () => {
      const c = camera('raw', 'nef'), took = await serve(c, 'open nikon:Z 7_2', 'shoot')
      assert.equal(took[1].error, 'raw_only')
      assert.deepEqual(fs.readdirSync(c.dir), [])
    },
  ].map(async (test, i) => { try { await test() } catch (e) { console.error(`Nikon test ${i + 1}: ${e.message}`); process.exitCode = 1 } }))
  if (!process.exitCode) console.log('Nikon ok')
} finally {
  fs.rmSync(tmp, { recursive: true, force: true })
}
