// Cameras the booth controls itself, next to the webcams the page finds on its own: live view comes in as JPEG
// frames, and a photo is taken with the camera's own shutter (and flash) and arrives as the camera's full-resolution
// JPEG. The camera makers' SDKs (Sony's and Nikon's so far) run in camera-helper (camera-helper/main.cpp), a program of
// its own, so a crash or hang in one can't take the booth down: when it crashes or stops answering, it's restarted and
// the camera opened again.
// Two of them run: 'sdk' with the makers' SDKs (and the simulated camera), 'gphoto' with libgphoto2 (macOS; Canon EOS,
// Nikon DSLRs, older Sony). libgphoto2 goes over every USB device itself, and in one process with the makers' SDKs it
// crashed the helper for a Nikon Z that Nikon's SDK controls. So it has a process to itself, and it isn't asked at
// all while a maker's SDK has a camera.
// BOOTH_SIM_CAMERA=<photo.jpg> adds a simulated camera showing that photo, for development and tests.
const { app, nativeImage } = require('electron')
const { spawn } = require('node:child_process')
const fs = require('node:fs/promises')
const os = require('node:os')
const path = require('node:path')

const sleep = ms => new Promise(r => setTimeout(r, ms))
const EXE = process.platform === 'win32' ? 'camera-helper.exe' : 'camera-helper'
const bin = () => path.join(...(app.isPackaged ? [process.resourcesPath, 'camera-helper'] : [__dirname, 'camera-helper', 'build', process.platform === 'win32' ? 'win' : 'mac']), 'bin', EXE)
const TIMEOUT = Number(process.env.BOOTH_CAMERA_TIMEOUT) || 15000 // for any answer, a shot included
// Looking for cameras is the SDKs' slow step (nearly 2 s with nothing plugged in, more on a busy computer), so a
// shortened TIMEOUT doesn't apply to it: a list cut short would come back empty.
const LOOK = Math.max(TIMEOUT, 15000)
const dir = path.join(os.tmpdir(), `booth-camera-${process.pid}`) // the camera's photos, until the page has them

const helpers = {}, calls = new Map() // the running helper of each kind; the commands waiting for an answer
let seq = 0, gphotoFails = 0
let want = null // the camera the page has open: { id, frame, state, ready }
const kindOf = id => (id.startsWith('tether:gphoto:') ? 'gphoto' : 'sdk') // the helper a camera is in
const mine = kind => !!want && kindOf(want.id) === kind

// The simulated camera's pictures: its live view at 1024 px wide, and photos at 20 megapixels. Made once.
let simmed
const simFiles = () => (simmed ??= makeSimFiles())
async function makeSimFiles() {
  const img = nativeImage.createFromPath(process.env.BOOTH_SIM_CAMERA), { width, height } = img.getSize()
  if (img.isEmpty()) throw new Error(`BOOTH_SIM_CAMERA: can't read ${process.env.BOOTH_SIM_CAMERA}`)
  const k = Math.sqrt(20e6 / (width * height)), live = path.join(dir, 'sim-live.jpg'), photo = path.join(dir, 'sim-photo.jpg')
  await fs.writeFile(live, img.resize({ width: 1024 }).toJPEG(80))
  await fs.writeFile(photo, img.resize({ width: Math.round(width * k), height: Math.round(height * k) }).toJPEG(90))
  return [live, photo]
}

async function start(kind) {
  if (helpers[kind]) return helpers[kind]
  await fs.mkdir(dir, { recursive: true })
  const args = ['--dir', dir, ...(kind === 'gphoto' ? ['--gphoto'] : process.env.BOOTH_SIM_CAMERA ? ['--sim', ...(await simFiles())] : [])]
  if (helpers[kind]) return helpers[kind] // started meanwhile
  const p = (helpers[kind] = spawn(bin(), args, { stdio: ['pipe', 'pipe', 'inherit'] }))
  let buf = Buffer.alloc(0)
  p.stdout.on('data', d => {
    buf = Buffer.concat([buf, d])
    while (buf.length >= 5 && buf.length >= 5 + buf.readUInt32BE(0)) {
      const n = buf.readUInt32BE(0), type = buf[4], body = buf.subarray(5, 5 + n)
      buf = buf.subarray(5 + n)
      if (type === 1) { if (want?.ready && mine(kind)) want.frame(body) } else message(JSON.parse(body), kind)
    }
  })
  p.on('error', () => {}) // not built (or not for this platform): 'exit' follows
  p.on('exit', () => {
    if (helpers[kind] === p) helpers[kind] = null
    for (const [id, c] of calls) if (c.p === p) { calls.delete(id); clearTimeout(c.timer); c.reject(new Error('camera-helper stopped')) }
    if (mine(kind)) lost()
  })
  p.stdin.on('error', () => {})
  return p
}

function message(m, kind) {
  if (m.event === 'lost') return mine(kind) && lost()
  const c = calls.get(m.id)
  if (!c) return
  calls.delete(m.id)
  clearTimeout(c.timer)
  if (m.ok) c.resolve(m)
  else c.reject(Object.assign(new Error(m.message), { code: m.error }))
}

// One command to the helper of that kind. One that isn't answered in time means the helper is stuck: it's stopped (and
// started again on the next call).
async function call(kind, op, arg = '', ms = TIMEOUT) {
  const p = await start(kind)
  return new Promise((resolve, reject) => {
    const id = ++seq
    const timer = setTimeout(() => { calls.delete(id); reject(new Error(`camera-helper didn't answer ${op}`)); p.kill('SIGKILL') }, ms)
    calls.set(id, { resolve, reject, timer, p })
    p.stdin.write(`${id} ${op} ${arg}\n`)
  })
}
// One command for the camera that is open.
const cam = (op, arg) => call(kindOf(want.id), op, arg)

// The camera went away (cable, battery, helper crash). The page uses the webcam meanwhile; every 2 s the booth looks
// for the camera again and opens it once it's back.
async function lost() {
  if (!want?.ready) return
  const w = want, kind = kindOf(w.id)
  w.ready = false
  w.state('lost')
  while (want === w) {
    await sleep(2000)
    if (want !== w) return
    try {
      const { cameras } = await call(kind, 'list', '', LOOK)
      if (!cameras.some(c => `tether:${c.id}` === w.id)) continue
      await call(kind, 'open', w.id.slice(7))
      await call(kind, 'live', '1')
      if (want !== w) return call(kind, 'close').catch(() => {})
      w.ready = true
      return w.state('ready')
    } catch {}
  }
}

// The cameras plugged in. libgphoto2 is asked only while the makers' SDKs have none (or its own camera is the open
// one): it sees their cameras too, and would reach for one that an SDK holds. After failing twice in a row (a crash,
// no answer) it isn't asked again until the app is restarted, so a USB device it can't cope with doesn't cost a crash
// every time someone looks.
async function list() {
  const cameras = await call('sdk', 'list', '', LOOK).then(r => r.cameras, () => []) // none: no helper on this platform
  if (process.platform === 'darwin' && gphotoFails < 2 && (mine('gphoto') || !cameras.some(c => /^(sony|nikon):/.test(c.id)))) {
    await call('gphoto', 'list', '', LOOK).then(r => { gphotoFails = 0; cameras.push(...r.cameras) }, () => gphotoFails++)
  }
  return cameras.map(c => ({ id: `tether:${c.id}`, name: c.name }))
}

// Starts live view. frame(jpeg) gets each frame; state(s) hears 'lost' when the camera goes away and 'ready' when it's back.
async function open(id, frame, state) {
  await close()
  if (!id.startsWith('tether:')) throw new Error('camera not found')
  await call(kindOf(id), 'open', id.slice(7))
  await call(kindOf(id), 'live', '1')
  want = { id, frame, state, ready: true }
}

async function close() {
  if (!want) return
  const kind = kindOf(want.id)
  want = null
  await call(kind, 'close').catch(() => {})
}

async function shoot() {
  if (!want?.ready) throw new Error('camera not connected')
  const { file } = await cam('shoot')
  try { return await fs.readFile(file) } finally { fs.rm(file, { force: true }) }
}

const ready = () => { if (!want?.ready) throw new Error('camera not connected') }
async function focus() { ready(); await cam('focus') }
async function live(on) { ready(); await cam('live', on ? '1' : '0') }
// The open camera's name and battery ("AC", "80%" or "").
async function status() { ready(); const { name, battery } = await cam('status'); return { name, battery } }

// The open camera's own settings (Prop in camera-helper/helper.h) and its flash: "ready", "charging", "none" or "".
async function props() { ready(); const { props, flash } = await cam('props'); return { props, flash } }
// Changes one to the index-th value the camera offers. Checked here: the command goes to the helper as a line of text.
async function set(key, index) {
  ready()
  if (!/^\w+$/.test(key) || !Number.isInteger(index) || index < 0) throw new Error('not a camera setting')
  await cam('set', `${key} ${index}`)
}

// Tests only (the simulated camera): unplug, plug, crash or hang.
const sim = what => call('sdk', 'sim', what)

app.on('will-quit', () => { for (const p of Object.values(helpers)) p?.stdin.end(); fs.rm(dir, { recursive: true, force: true }) }) // the helpers let go of the camera and exit

module.exports = { list, open, close, shoot, focus, live, status, props, set, sim }
