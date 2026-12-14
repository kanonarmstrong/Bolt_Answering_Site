/* AFMBP-2776 (owner, Claude Design handoff 12-09; "How Bolt works rebuild approved"): the How Bolt works section's
   spin phone. One 3D phone, the site's own (three-phone.js: PHONE_LOOK with the hero phone's thinner frame,
   AFMBP-2741), spins four full turns to each of four app screens (Calls -> Call detail -> Schedule -> Customers);
   after each landing the screen's elements animate in and hand-drawn marker call-outs (arrow, then words) write
   on, hold, then wipe. Wind, dust, sparkles and a breathing floor shadow play around it.

   A port of the handoff's prototype (prototype/app.js), direction B (the light board, black ink, blue emphasis),
   the one the owner iterated and Claude Design rendered (reference/light-B-reference-render.mp4). Its control
   bar, the navy direction, the alternative font and the effects the prototype left off (spin arc, drifting
   chalk dust) are not ported. Every frame is a pure function of loop time t (4 x 5.8 s = 23.2 s): the same t
   always draws the same frame.

   The site's parts: it starts building only as the section nears the screen (its screen images load then),
   animates only while the section is on screen and the tab is visible, and draws one still frame (the first
   screen, its call-outs written) for anyone who asks for reduced motion. Screens are DOM laid on the display
   with a perspective transform (matrix3d), as hero-phone.js does. The section's words for screen readers and
   search are the heading and the hidden feature list in index.html; everything drawn here is decoration. */
import { THREE, clamp, buildPhone, createRenderer, PHONE_LOOK, faceAspectForScreen } from "./three-phone.js?v=3"
import { SCREEN_W, SCREEN_H, SCREENS, CALLOUTS, T } from "./spin-phone-spec.js?v=2"
import { ANIM } from "./spin-phone-anim.js?v=1"

const sec = document.querySelector(".howitworks")
const stage = sec && sec.querySelector(".hiw-stage")
if (stage) whenNear(stage, start)

function whenNear(el, fn) {
  if (!("IntersectionObserver" in window)) return fn()
  const io = new IntersectionObserver((es) => {
    if (es.some((e) => e.isIntersecting)) { io.disconnect(); fn() }
  }, { rootMargin: "800px 0px" })
  io.observe(el)
}

function start() {
  const NS = "http://www.w3.org/2000/svg"
  const rad = THREE.MathUtils.degToRad
  const LOOP = T.cycle * 4
  const LEAN = 16.656
  const qa = /(^|[?&])bolt_qa=1(&|$)/.test(location.search)
  const rmq = window.matchMedia ? matchMedia("(prefers-reduced-motion: reduce)") : null
  const state = { t: 1, rm: !!(rmq && rmq.matches), visible: false, hold: false }

  /* ---------- the stage's layers ---------- */
  const mk = (tag, cls) => { const e = document.createElement(tag); if (cls) e.className = cls; return e }
  const svg = (cls) => { const e = document.createElementNS(NS, "svg"); e.setAttribute("class", cls); e.setAttribute("aria-hidden", "true"); e.setAttribute("focusable", "false"); return e }
  const floor = mk("div", "hiw-floor")
  let glCanvas = mk("canvas", "hiw-gl")
  const scrBox = mk("div", "hiw-scr")
  const ambSvg = svg("hiw-ov hiw-amb"), chalkSvg = svg("hiw-ov hiw-chalk")
  stage.append(floor, glCanvas, scrBox, ambSvg, chalkSvg)

  /* ---------- the phone (the hero's look: half the shared frame) ---------- */
  const CFG = Object.assign({}, PHONE_LOOK, {
    screenAspect: SCREEN_H / SCREEN_W, fov: 26,
    bevelPercent: PHONE_LOOK.bevelPercent / 2, bezelPercent: PHONE_LOOK.bezelPercent / 2,
  })
  CFG.faceAspect = faceAspectForScreen(CFG, CFG.screenAspect)
  const POSE = { rx: 2, ry: 5.188, dist: 24.102 }
  let scene, camera, poseGroup, spinG, phone, renderer, geomCtx = null, glReady = false, lost = false, disposed = false
  function buildGL() {
    scene = new THREE.Scene()
    camera = new THREE.PerspectiveCamera(CFG.fov, 1, 0.1, 400)
    poseGroup = new THREE.Group(); spinG = new THREE.Group(); phone = new THREE.Group()
    phone.rotation.z = Math.PI / 2
    spinG.add(phone); poseGroup.add(spinG); scene.add(poseGroup)
    renderer = createRenderer(glCanvas)
    let logoFixed = false
    const built = buildPhone(scene, phone, renderer, CFG, () => disposed, () => {
      // The logo is drawn for the lying How It Works phone; turned to read upright on this standing one.
      const m = phone.children.find((c) => c.isMesh && c.geometry.type === "PlaneGeometry" && c.material.map)
      if (m && !logoFixed) {
        logoFixed = true
        const pivot = new THREE.Group(); pivot.position.copy(m.position); m.position.set(0, 0, 0)
        phone.add(pivot); pivot.add(m); pivot.rotation.z = Math.PI / 2
      }
      glReady = true
      if (state.rm || !state.visible) draw(state.t)
    })
    geomCtx = built.geomCtx
  }
  try { buildGL() } catch (e) {
    // No WebGL here: the section keeps its title, without the phone.
    sec.classList.add("howitworks--flat")
    stage.hidden = true
    return
  }
  function watchContext(cv) {
    cv.addEventListener("webglcontextlost", () => {
      if (cv !== glCanvas) return
      lost = true; stopLoop()
      scrEls.forEach((d) => { d.style.display = "none" })
    })
    cv.addEventListener("webglcontextrestored", () => {
      if (cv !== glCanvas || !lost) return
      // A fresh canvas and phone: the environment map and textures lived in the old context.
      const fresh = mk("canvas", "hiw-gl")
      cv.replaceWith(fresh); glCanvas = fresh
      try { renderer.dispose() } catch (e) {}
      try { buildGL() } catch (e) { return }
      watchContext(glCanvas)
      lost = false
      relayout(); syncLoop()
    })
  }
  watchContext(glCanvas)

  /* ---------- screens (DOM on the display) ---------- */
  const fullImgs = SCREENS.map((s) => { const im = new Image(); im.src = s.full; return im })
  const darkImg = new Image(); darkImg.src = "assets/spin-phone/call-detail-dark.webp"
  const SPR = {} // per screen: the lifted-off elements that animate on landing
  function mkSprite(d, s, rect, clipTop) {
    const [x0, y0, x1, y1] = rect
    const w = mk("div", "hiw-sp")
    if (clipTop != null) w.style.clipPath = `inset(${clipTop}px 0 0 0)`
    const i = mk("div", "hiw-spi"); i.style.backgroundImage = `url(${s.full})`
    i.style.clipPath = `inset(${y0}px ${402 - x1}px ${874 - y1}px ${x0}px)`
    i.style.transformOrigin = `${(x0 + x1) / 2}px ${(y0 + y1) / 2}px`
    w.appendChild(i); d.appendChild(w); return { w, i, rect }
  }
  function mkBand(d, s, rect) { // a full-width strip drawn three times side by side, so it can spin in like a carousel
    const [, y0, , y1] = rect
    const w = mk("div", "hiw-sp"); w.style.clipPath = `inset(${y0}px 0 ${874 - y1}px 0)`
    const is = [-1, 0, 1].map(() => { const i = mk("div", "hiw-spi"); i.style.backgroundImage = `url(${s.full})`; i.style.clipPath = `inset(${y0}px 0 ${874 - y1}px 0)`; w.appendChild(i); return i })
    d.appendChild(w); return { w, is, rect }
  }
  function mkPlayer(d, wv) {
    const w = mk("div", "hiw-sp")
    const i = mk("div", "hiw-spi"); i.style.backgroundImage = `url(${darkImg.src})`
    w.appendChild(i); d.appendChild(w)
    const t = mk("div", "hiw-elapsed"); d.appendChild(t)
    return { w, i, t, wv }
  }
  function mkTyped(d, s, lines, left) {
    const ls = lines.map((l) => { const sp = mkSprite(d, s, [left, l.y[0], 402 - 14, l.y[1]]); return { ...sp, cuts: l.cuts, y: l.y } })
    const caret = mk("div", "hiw-caret"); d.appendChild(caret)
    return { ls, caret, left, total: lines.reduce((n, l) => n + l.cuts.length, 0) }
  }
  const scrEls = SCREENS.map((s) => {
    const d = mk("div", "hiw-s"); d.dataset.s = s.id
    const im = new Image(); im.src = s.img; im.alt = ""; im.decoding = "async"
    d.appendChild(im); scrBox.appendChild(d)
    const A = ANIM[s.id] || {}, sp = (SPR[s.id] = {})
    if (A.rows) sp.rows = A.rows.map((r) => mkSprite(d, s, r, 272))
    if (A.events) sp.events = A.events.map((r) => mkSprite(d, s, r))
    if (A.pills) sp.pills = A.pills.map((r) => mkSprite(d, s, r))
    if (A.urgent) sp.urgent = mkSprite(d, s, A.urgent)
    if (A.phone) sp.phone = mkSprite(d, s, A.phone)
    if (A.speech) sp.speech = mkSprite(d, s, A.speech)
    if (A.months) sp.months = mkBand(d, s, A.months)
    if (A.dates) sp.dates = mkBand(d, s, A.dates)
    if (A.wave) sp.player = mkPlayer(d, A.wave)
    if (A.summary) sp.summary = mkTyped(d, s, A.summary, 24)
    if (A.reply) sp.reply = mkTyped(d, s, A.reply, 43)
    return d
  })
  function homography(w, h, q) { // square -> quad (TL, TR, BR, BL), Heckbert
    const [x0, y0] = q[0], [x1, y1] = q[1], [x2, y2] = q[2], [x3, y3] = q[3]
    const dx1 = x1 - x2, dx2 = x3 - x2, sx = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, sy = y0 - y1 + y2 - y3
    const det = dx1 * dy2 - dx2 * dy1, g = (sx * dy2 - dx2 * sy) / det, hh = (dx1 * sy - sx * dy1) / det
    const a = x1 - x0 + g * x1, b = x3 - x0 + hh * x3, c = x0, d = y1 - y0 + g * y1, e = y3 - y0 + hh * y3, f = y0
    return {
      css: "matrix3d(" + [a / w, d / w, 0, g / w, b / h, e / h, 0, hh / h, 0, 0, 1, 0, c, f, 0, 1].join(",") + ")",
      map(px, py) { const u = px / w, v = py / h, k = g * u + hh * v + 1; return [(a * u + b * v + c) / k, (d * u + e * v + f) / k] },
    }
  }
  const _v = new THREE.Vector3()
  function quad(W, H) {
    scene.updateMatrixWorld(true)
    const s = geomCtx.screenLocal
    const pr = (x, y) => { _v.set(x, y, s.z).applyMatrix4(phone.matrixWorld).project(camera); return [((_v.x + 1) / 2) * W, ((1 - _v.y) / 2) * H] }
    return [pr(s.x1, s.y1), pr(s.x1, s.y0), pr(s.x0, s.y0), pr(s.x0, s.y1)]
  }
  const area = (q) => (q[1][0] - q[0][0]) * (q[3][1] - q[0][1]) - (q[1][1] - q[0][1]) * (q[3][0] - q[0][0])

  /* ---------- layout (computers 1000px and wider: call-outs left and right of the phone; narrower: above and
     below it, two per screen) ---------- */
  let L = { W: 0, H: 0, Hp: 0, fs: 28, wide: true, zone: 0, zone0: 0 }, restH = null
  // AFMBP-2833: the leaning phone's body as drawn (its rounded corners' tips) reaches past the band of Hp it is
  // fitted to, 3.98% of Hp above it and PHONE_OVER_B below it (measured at 320 to 630 wide: the same fraction).
  const PHONE_OVER_B = 0.0322
  function computeLayout() {
    const W = Math.round(stage.clientWidth), wide = innerWidth >= 1000
    if (!W) return false
    let H, Hp, fs, zone = 0, zone0 = 0
    if (wide) { H = Math.round(clamp(W * 0.6, 560, 820)); Hp = Math.round(H * 0.9); fs = clamp(W * 0.035, 23, 67) }
    else {
      fs = clamp(W * 0.056, 17, 24); zone = zone0 = Math.round(fs * 5); Hp = Math.round(clamp(W * 1.12, 360, 600))
      // AFMBP-2833 (owner, 12-11: on mobile "reduce the margin between the bottom of the spinning phone and the pricing
      // section by 50%"): on phones (630px and narrower) the bands above and below the phone shrink so the space from
      // its body's bottom to the section's end (the pricing section's top) is half what it was; the call-outs keep their
      // places beside the phone (zone0, layoutPass). The space over it, under the line, halves too (AFMBP-2832: the
      // same cut plus the line's smaller bottom padding, how-it-works.css).
      if (innerWidth <= 630) zone = Math.round((zone0 + PHONE_OVER_B * Hp) / 2)
      H = Hp + 2 * zone
    }
    L = { W, H, Hp, fs, wide, zone, zone0 }
    stage.style.height = H + "px"
    renderer.setPixelRatio(clamp(window.devicePixelRatio || 1, 1, 2)); renderer.setSize(W, H, false)
    camera.aspect = W / H
    camera.fov = (2 * Math.atan((10 * H) / Hp / (2 * POSE.dist)) * 180) / Math.PI
    camera.updateProjectionMatrix()
    for (const el of [chalkSvg, ambSvg]) { el.setAttribute("viewBox", `0 0 ${W} ${H}`); el.setAttribute("width", W); el.setAttribute("height", H) }
    applyPose(0)
    restH = homography(SCREEN_W, SCREEN_H, quad(W, H))
    layoutChalk(); layoutAmbient()
    return true
  }
  function applyPose(theta) {
    poseGroup.rotation.set(rad(POSE.rx), rad(POSE.ry), rad(-LEAN)); spinG.rotation.y = theta
    camera.position.set(0, 0, POSE.dist); camera.lookAt(0, 0, 0)
  }

  /* ---------- choreography (pure functions of t) ---------- */
  function spinEase(p) { // turns (0 to 4): four full turns, eased in and out, with a tiny settle (about 4 degrees)
    const a = 0.5 - 0.5 * Math.cos(Math.PI * p)
    return 4 * a + 0.012 * Math.sin(Math.PI * clamp((p - 0.76) / 0.24, 0, 1))
  }
  function timeState(t) {
    if (state.rm) return { seg: 0, u: 4, theta: 0, show: 0, rm: true }
    t = ((t % LOOP) + LOOP) % LOOP
    const seg = Math.floor(t / T.cycle), u = t - seg * T.cycle
    const theta = u < T.spin[1] ? 2 * Math.PI * spinEase(u / T.spin[1]) : 0
    const show = u < T.spin[1] && theta < Math.PI ? (seg + 3) % 4 : seg
    return { seg, u, theta, show, rm: false }
  }

  /* ---------- the marker layer ---------- */
  const INK = "#000000", EM = "#2b7ffd"
  const PROT_ALPHA = 0.7 // the call-outs' white patch (the testimonials title's is 0.6; blue on purple needs more)
  // AFMBP-2801 (owner, 12-10): on phones (the stacked layout) each arrow is half its old length: the words move halfway
  // toward the point their arrow marks, over the phone if need be, on their patch.
  const ARROW_COMPACT = 0.5
  const el = (n, a, p) => { const e = document.createElementNS(NS, n); for (const k in a || {}) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e }
  let rng = 1
  const rand = () => { rng = (rng * 16807) % 2147483647; return (rng - 1) / 2147483646 }
  const seeded = (s) => { rng = s * 9301 + 49297 }
  const uid = "hiw" + Math.floor(Math.random() * 1e9).toString(36)
  const defs = el("defs", {}, chalkSvg)
  const wipeMask = el("mask", { id: uid + "-wipe", maskUnits: "userSpaceOnUse" }, defs)
  const wipeGrad = el("linearGradient", { id: uid + "-wipeg", x1: 0, x2: 1, y1: 0, y2: 0 }, defs)
  ;[["0", "#000"], ["0.5", "#000"], ["0.5", "#fff"], ["1", "#fff"]].forEach(([o, c]) => el("stop", { offset: o, "stop-color": c }, wipeGrad))
  const wipeRect = el("rect", { fill: `url(#${uid}-wipeg)`, y: -50 }, wipeMask)
  const wipeG = el("g", {}, chalkSvg)
  const COS = [] // every call-out, built once
  for (const sc of SCREENS) CALLOUTS[sc.id].forEach((c, i) => COS.push(makeCO(sc.id, c, i)))
  function makeCO(screenId, c, i) {
    const g = el("g", { "data-s": screenId, "data-co": c.id, style: "display:none" }, wipeG)
    const inner = el("g", {}, g)
    // AFMBP-2776 (over the owner's moving mosaic): a soft white patch behind the words, as the testimonials title has
    // (AFMBP-2789), so black and blue ink read over the purple too. Laid out with the words (layoutPass).
    const prot = el("rect", { class: "hiw-prot", fill: "#fff", "fill-opacity": PROT_ALPHA }, inner)
    const a1 = el("path", { fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round", pathLength: 100 }, inner)
    const head = el("path", { fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round", pathLength: 100 }, inner)
    const tg = el("g", {}, inner)
    return { id: c.id, c, screenId, g, inner, prot, a1, head, tg, lines: [], seed: 11 + i * 17 + screenId.length * 3 }
  }
  const parseText = (t, compact) => (compact ? t.replace(/\n/g, " ") : t).split("\n").map((ln) =>
    ln.split("|").map((s, k) => ({ s, em: k % 2 === 1 })).filter((x) => x.s))
  function layoutChalk() {
    for (const co of COS) co.yOver = null
    layoutPass()
    const groups = {}
    for (const co of COS) if (co.shown && (co.side === "left" || co.side === "right")) (groups[co.screenId + co.side] ||= []).push(co)
    const { H } = L
    for (const g of Object.values(groups)) {
      g.sort((p, q) => p.yc - q.yc)
      const y = g.map((c) => c.yc)
      for (let i = 1; i < g.length; i++) y[i] = Math.max(y[i], y[i - 1] + g[i - 1].h / 2 + g[i].h / 2 + 14)
      const over = y[y.length - 1] + g[g.length - 1].h / 2 - (H - 8)
      if (over > 0) for (let i = 0; i < y.length; i++) y[i] -= over
      for (let i = 0; i < g.length; i++) { const lo = g[i].h / 2 + 8; if (y[i] < lo) y[i] = lo; if (i && y[i] < y[i - 1] + g[i - 1].h / 2 + g[i].h / 2 + 14) y[i] = y[i - 1] + g[i - 1].h / 2 + g[i].h / 2 + 14 }
      g.forEach((c, i) => { c.yOver = y[i] })
    }
    layoutPass()
    for (const sc of SCREENS) {
      const list = COS.filter((c) => c.shown && c.screenId === sc.id).sort((p, q) => Math.abs(p.S[1] - q.S[1]) < 70 ? p.S[0] - q.S[0] : p.S[1] - q.S[1])
      let t = 0
      for (const c of list) { c.t0 = t; c.ld = c.lines.map((l) => Math.max(0.4, l.t.textContent.length * T.cps)); t += T.arrow + c.ld.reduce((x, y) => x + y, 0) + T.gap }
    }
    setInk()
  }
  function layoutPass() {
    const { W, H, fs, wide, zone, zone0 } = L
    const P = (x, y) => restH.map(x, y)
    for (const co of COS) {
      const lay = wide ? co.c.wide : co.c.compact
      co.shown = !!lay
      while (co.tg.firstChild) co.tg.removeChild(co.tg.firstChild)
      co.lines.forEach((l) => l.mask.remove())
      co.lines = []
      if (!lay) continue
      seeded(co.seed)
      const lines0 = parseText(co.c.text, !wide)
      let lines = lines0, n = lines.length
      const gapX = 20 // room for the arrow between the words and the phone
      let size = fs
      // word-wrap each authored line to the room beside the phone (computers only)
      const toWords = (segs) => { const ch = segs.flatMap((sg) => [...sg.s].map((c) => ({ c, em: sg.em }))), ws = []; let cur = []
        for (const x of ch) { if (x.c === " ") { if (cur.length) ws.push(cur); cur = [] } else cur.push(x) }
        if (cur.length) ws.push(cur); return ws }
      const toSegs = (words) => { const segs = []; const push = (c, em) => { const l = segs[segs.length - 1]; if (l && l.em === em) l.s += c; else segs.push({ s: c, em }) }
        words.forEach((w, i) => { if (i) push(" ", false); w.forEach((x) => push(x.c, x.em)) }); return segs }
      const measure = (words, sz) => { const t = el("text", { class: "hiw-chalk-text", "font-size": sz }, co.tg); t.textContent = words.map((w) => w.map((x) => x.c).join("")).join(" "); const w = t.getComputedTextLength(); t.remove(); return w }
      const wrapAt = (sz, maxW) => { const out = []
        for (const segs of lines0) { let cur = []
          for (const w of toWords(segs)) { const tr = [...cur, w]; if (cur.length && measure(tr, sz) > maxW) { out.push(toSegs(cur)); cur = [w] } else cur = tr }
          if (cur.length) out.push(toSegs(cur)) }
        return out }
      let maxW = 1e9
      const build = (sz) => {
        while (co.tg.firstChild) co.tg.removeChild(co.tg.firstChild)
        if (wide) { lines = wrapAt(sz, maxW); n = lines.length }
        return lines.map((segs) => {
          const t = el("text", { class: "hiw-chalk-text", "font-size": sz, "text-anchor": lay.side === "left" ? "end" : lay.side === "right" ? "start" : "middle" }, co.tg)
          segs.forEach((sg) => { const ts = el("tspan", { "data-em": sg.em ? 1 : 0 }, t); ts.textContent = sg.s })
          return t
        })
      }
      // anchor + fit
      let ax, yc, avail
      if (lay.side === "left") { const p = P(0, lay.y); ax = p[0] - lay.gap - gapX; yc = p[1]; avail = ax - 10 }
      else if (lay.side === "right") { const p = P(SCREEN_W, lay.y); ax = p[0] + lay.gap + gapX; yc = p[1]; avail = W - 10 - ax }
      else { const p = P(lay.x, 0); ax = p[0]; avail = W - 20 }
      maxW = avail
      let texts = build(size)
      if (co.yOver != null) yc = co.yOver
      const fit = () => Math.max(...texts.map((t) => t.getComputedTextLength()))
      let tw = fit()
      while (tw > avail && size > 12) { size *= 0.94; texts = build(size); tw = fit() }
      const lh = size * 0.9
      co.h = n * lh; co.yc = yc; co.side = lay.side
      let base0
      if (lay.side === "top") { ax = clamp(ax, tw / 2 + 10, W - tw / 2 - 10); base0 = zone - zone0 * 0.66 + size * 0.35 }
      else if (lay.side === "bottom") { ax = clamp(P(lay.x, SCREEN_H)[0], tw / 2 + 10, W - tw / 2 - 10); base0 = H - zone + zone0 * 0.66 + size * 0.35 }
      else base0 = yc - ((n - 1) * lh) / 2 + size * 0.35
      // AFMBP-2801: phones: from where the arrow used to start (S0), the words and the arrow's start move toward the
      // point it marks (at rest) until the arrow is ARROW_COMPACT of its old length; the words stay inside the stage.
      let S0 = null, S1 = null
      if (lay.side === "top" || lay.side === "bottom") {
        S0 = lay.side === "top" ? [ax, base0 + (n - 1) * lh + size * 0.5] : [ax, base0 - size * 1.05]
        const tg0 = lay.target || co.c.target, T = P(tg0[0], tg0[1]), k = 1 - ARROW_COMPACT
        const dx = (T[0] - S0[0]) * k, dy = (T[1] - S0[1]) * k
        S1 = [S0[0] + dx, S0[1] + dy]
        ax = clamp(ax + dx, tw / 2 + 10, W - tw / 2 - 10); base0 += dy
      }
      const rot = (rand() - 0.5) * 4.4
      co.tg.setAttribute("transform", `rotate(${rot.toFixed(2)} ${ax.toFixed(1)} ${(base0).toFixed(1)})`)
      texts.forEach((t, k) => { t.setAttribute("x", ax.toFixed(1)); t.setAttribute("y", (base0 + k * lh).toFixed(1)) })
      // each line written by a "pen": a scribble through every letter in reading order, used as the line's mask
      co.lines = texts.map((t, k) => {
        const b = t.getBBox(), pad = size * 0.25, mid = `${uid}-m-${co.id}-${k}`
        const grp = el("g", { mask: `url(#${mid})` }); t.parentNode.insertBefore(grp, t); grp.appendChild(t)
        const m = el("mask", { id: mid, maskUnits: "userSpaceOnUse", x: b.x - pad, y: b.y - pad, width: b.width + pad * 2, height: b.height + pad * 2 }, defs)
        let d = ""; const str = t.textContent
        for (let c = 0; c < str.length; c++) {
          if (str[c] === " ") continue
          const e = t.getExtentOfChar(c), yt = e.y + e.height * 0.18, yb = e.y + e.height * 0.82, f = (v) => v.toFixed(1)
          d += (d ? "L" : "M") + f(e.x + e.width * 0.1) + " " + f(yt) + "L" + f(e.x + e.width * 0.35) + " " + f(yb) + "L" + f(e.x + e.width * 0.6) + " " + f(yt) + "L" + f(e.x + e.width * 0.85) + " " + f(yb)
        }
        const pen = el("path", { d, fill: "none", stroke: "#fff", "stroke-width": (size * 0.42).toFixed(1), "stroke-linecap": "round", "stroke-linejoin": "round", pathLength: 100, "stroke-dasharray": "100 100", "stroke-dashoffset": 100 }, m)
        const solid = el("rect", { x: b.x - pad, y: b.y - pad, height: b.height + pad * 2, width: 0, fill: "#fff" }, m)
        return { t, b: { x: b.x - pad, w: b.width + pad * 2 }, solid, pen, mask: m }
      })
      co.box = co.tg.getBBox()
      {
        const px = size * 0.42, py = size * 0.26, b = co.box, fid = `${uid}-p-${co.id}`
        let f = defs.querySelector(`#${fid}`)
        if (!f) { f = el("filter", { id: fid, x: "-50%", y: "-80%", width: "200%", height: "260%" }, defs); el("feGaussianBlur", { stdDeviation: 1 }, f) }
        f.firstChild.setAttribute("stdDeviation", (size * 0.2).toFixed(2))
        co.prot.setAttribute("x", (b.x - px).toFixed(1)); co.prot.setAttribute("y", (b.y - py).toFixed(1))
        co.prot.setAttribute("width", (b.width + 2 * px).toFixed(1)); co.prot.setAttribute("height", (b.height + 2 * py).toFixed(1))
        co.prot.setAttribute("rx", (size * 0.5).toFixed(1)); co.prot.setAttribute("filter", `url(#${fid})`)
        co.prot.setAttribute("transform", co.tg.getAttribute("transform"))
      }
      // the arrow starts at the label's edge nearest the phone
      let S
      if (lay.side === "left") S = [ax + 14, yc + 2]
      else if (lay.side === "right") S = [ax - 14, yc + 2]
      else S = S1 // phones: the exact point, even where the words were kept inside the stage
      co.S = S; co.S0 = S0; co.size = size; co.lay = lay; co.rot = rot; co.k = clamp(size / 24, 0.9, 1.15)
      rand() // the prototype's unused seedA draw, kept so the arrows' jitter and barbs match the reference
      co.jit = [rand() - 0.5, rand() - 0.5, rand() - 0.5, rand() - 0.5]
      co.barbs = [28 + rand() * 8, 26 + rand() * 8, 17 + rand() * 6, 15 + rand() * 6]
    }
  }
  // Direction B: the arrow points at the feature itself.
  const tgt = (co) => co.lay.target || co.c.target
  function arrowPaths(co, map) {
    const tg = tgt(co), S = co.S, T0 = map(tg[0], tg[1])
    const dx = T0[0] - S[0], dy = T0[1] - S[1], len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len
    const E = [T0[0] - ux * 3, T0[1] - uy * 3], ex = E[0] - S[0], ey = E[1] - S[1], el_ = Math.hypot(ex, ey) || 1
    const n = [-ey / el_, ex / el_], b = co.lay.bend * el_, j = co.jit
    const P1 = [S[0] + ex * 0.33 + n[0] * b + j[0] * el_ * 0.05, S[1] + ey * 0.33 + n[1] * b + j[1] * el_ * 0.05]
    const P2 = [S[0] + ex * 0.68 + n[0] * b * 0.8 + j[2] * el_ * 0.05, S[1] + ey * 0.68 + n[1] * b * 0.8 + j[3] * el_ * 0.05]
    const f = (p) => p[0].toFixed(1) + " " + p[1].toFixed(1)
    const d1 = `M${f(S)} C${f(P1)} ${f(P2)} ${f(E)}`
    const tx = E[0] - P2[0], ty = E[1] - P2[1], tl = Math.hypot(tx, ty) || 1, dux = tx / tl, duy = ty / tl
    const rot = (a, x, y) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]
    const [a1, a2, l1, l2] = co.barbs, k = co.k
    const r1 = rot(rad(a1), dux, duy), r2 = rot(-rad(a2), dux, duy)
    const B1 = [E[0] - r1[0] * l1 * k, E[1] - r1[1] * l1 * k], B2 = [E[0] - r2[0] * l2 * k, E[1] - r2[1] * l2 * k]
    const tip = [E[0] + dux * 2.5, E[1] + duy * 2.5]
    return { d1, dh: `M${f(B1)} L${f(tip)} L${f(B2)}` }
  }
  function setInk() {
    for (const co of COS) {
      for (const p of [co.a1, co.head]) { p.setAttribute("stroke", INK); p.setAttribute("stroke-width", (10.8 * (co.k || 1)).toFixed(2)) }
      co.tg.querySelectorAll("text").forEach((t) => t.setAttribute("fill", INK))
      co.tg.querySelectorAll("tspan").forEach((t) => t.setAttribute("fill", t.getAttribute("data-em") === "1" ? EM : INK))
    }
  }
  function dash(p, v) { v = clamp(v, 0, 1); p.setAttribute("stroke-dasharray", "100 100"); p.setAttribute("stroke-dashoffset", (100 * (1 - v)).toFixed(2)); p.style.opacity = v <= 0.001 ? 0 : "" }

  /* ---------- on-screen animation after each landing (the marker layer stays above it) ---------- */
  const spring = (p, k = 6, w = 9) => (p <= 0 ? 0 : p >= 1 ? 1 : 1 - Math.exp(-k * p) * Math.cos(w * p))
  function dropIn(sp, p, D) { // falls from above into its row, lands, softly bounces
    if (p <= 0) { sp.i.style.opacity = 0; sp.i.style.transform = ""; return }
    sp.i.style.opacity = Math.min(1, p / 0.25)
    sp.i.style.transform = p >= 1 ? "" : `translateY(${(-D * (1 - spring(p, 5.5, 8.5))).toFixed(2)}px)`
  }
  function growIn(sp, p, k, w) { // grows from its centre, overshoots a little, settles
    if (p <= 0) { sp.i.style.opacity = 0; sp.i.style.transform = "scale(0)"; return }
    sp.i.style.opacity = Math.min(1, p / 0.12)
    sp.i.style.transform = p >= 1 ? "" : `scale(${Math.max(0.001, spring(p, k, w)).toFixed(4)})`
  }
  function spinIn(b, p, D) { // carousel: whips in from the right, decelerates, overshoots a little, settles
    const x = p <= 0 ? D : p >= 1 ? 0 : D * (1 - spring(p, 6.5, 7.5))
    b.is.forEach((i, k) => { i.style.transform = x === 0 && k === 1 ? "" : `translateX(${(x + (k - 1) * 402).toFixed(2)}px)`; i.style.opacity = k === 1 || x !== 0 ? 1 : 0 })
  }
  const AUDIO = { from: 28, total: 121 } // seconds of audio shown on the player
  function playIn(pl, tl) { // the waveform fills bar by bar and the time counts up; it finishes as the screen leaves
    const wv = pl.wv, p0 = T.spin[1] + 0.2, secs = AUDIO.from + (AUDIO.total - AUDIO.from) * clamp((tl - p0) / (T.cycle - p0), 0, 1)
    const x = wv.x0 + (secs / AUDIO.total) * (wv.cuts[wv.cuts.length - 1] - wv.x0)
    let n = 0; while (n < wv.cuts.length && wv.cuts[n] - 1.5 <= x) n++
    const xr = n > 0 ? wv.cuts[n - 1] + 0.7 : wv.rect[0]
    pl.i.style.clipPath = `inset(${wv.rect[1]}px ${402 - xr}px ${874 - wv.rect[3]}px ${wv.rect[0]}px)`
    const m = Math.floor(secs / 60), ss = Math.floor(secs % 60)
    pl.t.textContent = m + ":" + String(ss).padStart(2, "0")
  }
  function typeIn(blk, tl0, cps) { // one glyph at a time, with a caret
    const n = tl0 < 0 ? 0 : Math.floor(tl0 * cps), done = blk.total / cps
    let left = n, cl = null
    blk.ls.forEach((l, k) => {
      const c = l.cuts.length, rev = clamp(left, 0, c); left -= c
      const xr = rev > 0 ? l.cuts[rev - 1] + 0.7 : l.rect[0]
      l.i.style.clipPath = rev > 0 ? `inset(${l.rect[1]}px ${402 - xr}px ${874 - l.rect[3]}px ${l.rect[0]}px)` : "inset(0 402px 874px 0)"
      if (!cl && (rev < c || k === blk.ls.length - 1)) cl = { x: xr, l }
    })
    const showCaret = tl0 >= 0 && (n < blk.total || (tl0 - done < 0.8 && Math.floor((tl0 - done) / 0.2) % 2 === 0))
    blk.caret.style.display = showCaret ? "block" : "none"
    if (showCaret && cl) { blk.caret.style.left = cl.x + 1 + "px"; blk.caret.style.top = cl.l.y[0] + 1 + "px"; blk.caret.style.height = cl.l.y[1] - cl.l.y[0] - 2 + "px" }
  }
  function paintScreen(ts) {
    const sid = SCREENS[ts.show].id, S = T.spin[1], sp = SPR[sid]
    const tl = ts.rm || ts.show !== ts.seg ? 99 : ts.u // the leaving screen stays as it was; the arriving one starts blank
    if (sp.rows) sp.rows.forEach((r, i) => dropIn(r, (tl - (S + i * 0.35)) / 0.7, 26))
    if (sp.events) sp.events.forEach((r, i) => growIn(r, (tl - (S + i * 0.15)) / 0.6, 7, 8))
    if (sp.pills) sp.pills.forEach((r, i) => growIn(r, (tl - (S + i * 0.12)) / 0.6, 6, 9))
    if (sp.urgent) growIn(sp.urgent, (tl - S) / 0.6, 6, 9)
    if (sp.phone) growIn(sp.phone, (tl - (S + 0.15)) / 0.6, 6, 9)
    if (sp.speech) growIn(sp.speech, (tl - (S + 0.3)) / 0.6, 6, 9)
    if (sp.months) spinIn(sp.months, (tl - S) / 1.1, 260)
    if (sp.dates) spinIn(sp.dates, (tl - (S + 0.08)) / 1.1, 330)
    if (sp.player) playIn(sp.player, ts.rm ? T.hold[1] - 1 : ts.show !== ts.seg ? T.cycle + ts.u : ts.u)
    if (sp.summary) typeIn(sp.summary, tl - (S + 0.1), 70)
    if (sp.reply) typeIn(sp.reply, tl - (S + 0.1 + sp.summary.total / 70 + 0.25), 70)
  }
  function paintChalk(ts, map) {
    const { u, seg, rm } = ts
    const cur = SCREENS[seg].id
    const wipeP = rm ? 0 : clamp((u - T.wipe[0]) / (T.wipe[1] - T.wipe[0]), 0, 1)
    for (const co of COS) {
      const on = co.shown && co.screenId === cur
      co.g.style.display = on ? "" : "none"
      if (!on) continue
      // one pair at a time, top to bottom (left before right on a row): the arrow, then the words line by line
      const s0 = T.chalk[0] + (co.t0 || 0), el0 = u - s0 - T.arrow
      const pa = rm ? 1 : clamp((u - s0) / T.arrow, 0, 1)
      const g = arrowPaths(co, map)
      co.prot.style.opacity = pa.toFixed(3)
      co.a1.setAttribute("d", g.d1); co.head.setAttribute("d", g.dh)
      dash(co.a1, pa / 0.8); dash(co.head, (pa - 0.8) / 0.2)
      let acc = 0
      co.lines.forEach((ln, k) => {
        const dk = co.ld ? co.ld[k] : 0.3
        const lp = rm ? 1 : clamp((el0 - acc) / dk, 0, 1); acc += dk
        ln.pen.style.display = lp <= 0 ? "none" : ""; ln.pen.setAttribute("stroke-dashoffset", (100 * (1 - lp)).toFixed(2))
        ln.solid.setAttribute("width", lp >= 1 ? ln.b.w.toFixed(1) : "0") // once written, the whole line shows
      })
    }
    // the wipe: a hard-edged sweep left to right
    if (wipeP > 0) {
      const W = L.W, H = L.H
      wipeRect.setAttribute("x", (-2 * W * (1 - wipeP)).toFixed(1)); wipeRect.setAttribute("width", W * 3); wipeRect.setAttribute("height", H + 100)
      wipeMask.setAttribute("x", -W); wipeMask.setAttribute("y", -50); wipeMask.setAttribute("width", W * 3); wipeMask.setAttribute("height", H + 100)
      wipeG.setAttribute("mask", `url(#${uid}-wipe)`)
    } else wipeG.removeAttribute("mask")
  }

  /* ---------- ambient: floor shadow, sparkles, wind and dust (all pure functions of t) ---------- */
  const PIX = 3 // sparkle pixel size, px
  const SPARK = [["#FCBD11", "#FFD255", "#FCBD11", "#4936A6"], ["#9D64ED", "#765DE4", "#4936A6", "#2D185B"]]
  const WIND = { g: "#9AA6D8", blob: ["#9CA9D8", "#B9C3E8", "#8493C6"], shard: ["#5E6B98", "#8A95C0", "#FFE6A0"] }
  const windG = el("g", { fill: "none", "stroke-linecap": "round" }, ambSvg), tdustG = el("g", {}, ambSvg)
  const sparkG = el("g", {}, ambSvg)
  const GU = [], TD = [], SP = []
  function layoutAmbient() {
    while (sparkG.firstChild) sparkG.removeChild(sparkG.firstChild)
    SP.length = 0
    const { W, H, Hp } = L; seeded(5)
    const cx = W / 2, cy = H / 2
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + rand() * 0.6, rx = Hp * (0.37 + rand() * 0.06), ry = Hp * (0.5 + rand() * 0.04)
      const g = el("g", { "shape-rendering": "crispEdges" }, sparkG)
      const px = []; for (let r = 0; r < 17; r++) px.push(el("rect", { width: PIX, height: PIX }, g))
      SP.push({ g, px, x: Math.round((cx + Math.sin(a) * rx) / PIX) * PIX, y: Math.round((cy - Math.cos(a) * ry) / PIX) * PIX, arm: i % 3 === 0 ? 3 : 2, k: i / 7, alt: i % 2 })
    }
    // the phone is the tornado: only the wind around it and the dust it kicks up
    while (windG.firstChild) windG.removeChild(windG.firstChild); while (tdustG.firstChild) tdustG.removeChild(tdustG.firstChild)
    GU.length = 0; TD.length = 0; seeded(9)
    for (let i = 0; i < 12; i++) GU.push({ p: el("path", {}, windG), yo: (rand() - 0.42) * Hp * 0.42, rx: Hp * (0.36 + rand() * 0.26), ry: Hp * (0.03 + rand() * 0.05), ph: rand(), sp: 0.8 + rand() * 0.5, len: 0.26 + rand() * 0.18, w: 3.4 + rand() * 3.6, o: 0.6 + rand() * 0.35 })
    // flat cartoon dust: rounded puffs and little angular shards, no outlines
    const u = Hp / 738
    for (let i = 0; i < 150; i++) {
      rand() // (the prototype draws a size class here and never uses it)
      const blob = i % 5 < 2, g = el("g", {}, tdustG)
      if (blob) {
        const r = (11 + rand() * 20) * u
        el("circle", { cx: 0, cy: 0, r }, g); el("circle", { cx: r * 0.8, cy: -r * 0.25, r: r * 0.66 }, g); el("circle", { cx: -r * 0.7, cy: r * 0.12, r: r * 0.55 }, g)
      } else {
        const s = (7 + rand() * 12) * u, j = () => (rand() - 0.5) * s * 0.5
        el("polygon", { points: `${-s + j()},${-s * 0.3 + j()} ${s * 0.2 + j()},${-s * 0.7 + j()} ${s + j()},${s * 0.2 + j()} ${-s * 0.2 + j()},${s * 0.55 + j()}` }, g)
      }
      TD.push({ g, blob, life: 1 + rand() * 0.7, d: rand() * 0.45, side: i % 2 ? 1 : -1, ox: 0.15 + rand() * 0.5, vx: (240 + rand() * 520) * u, vy: (120 + rand() * 230) * u, gr: (160 + rand() * 160) * u, ci: Math.floor(rand() * 3), wob: rand() * 6.28, rot0: rand() * 360, spin: (rand() - 0.5) * 500 })
    }
  }
  // the wind rises as the phone spins and calms after it lands
  function paintWind(ts, t, rm) {
    const on = !rm
    windG.style.display = on ? "" : "none"; tdustG.style.display = on ? "" : "none"
    if (!on) return
    const { W, H, Hp } = L, cx = W / 2, cy = H / 2, TAU = 0.9
    const K = 2 / (TAU * (1 - Math.exp(-T.cycle / TAU)))
    const S = T.spin[1], amp = ts.u < 0 ? 0 : ts.u <= S ? 1 : Math.pow(Math.max(0, 1 - (ts.u - S) / 1.2), 2)
    if (amp <= 0.01) { windG.style.display = "none"; tdustG.style.display = "none"; return }
    const rev = (6 / LOOP) * t + K * TAU * (1 - Math.exp(-ts.u / TAU)) + ts.seg * K * TAU * (1 - Math.exp(-T.cycle / TAU))
    const tilt = -LEAN * 0.6, hw = Hp * 0.25
    windG.setAttribute("transform", `rotate(${tilt} ${cx} ${cy})`)
    for (const g of GU) {
      const a0 = rev * g.sp + g.ph; let d = "", pen = false
      for (let k = 0; k <= 18; k++) {
        const a = (a0 + (k / 18) * g.len) * Math.PI * 2, x = cx + Math.cos(a) * g.rx, y = cy + g.yo + Math.sin(a) * g.ry
        if (Math.abs(x - cx) < hw) { pen = false; continue }
        d += (pen ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1); pen = true
      }
      g.p.setAttribute("d", d); g.p.setAttribute("stroke", WIND.g); g.p.setAttribute("stroke-width", (g.w * (0.7 + 0.5 * amp)).toFixed(1)); g.p.style.opacity = (g.o * amp).toFixed(2)
    }
    const fx = cx + Hp * 0.03, fy = cy + Hp * 0.5, fw = Hp * 0.56
    TD.forEach((p) => {
      const age = (ts.u - p.d) / p.life
      if (age < 0 || age >= 1) { p.g.style.display = "none"; return }
      const s = age * p.life, tau = 0.9
      const x = fx + p.side * (p.ox * fw + p.vx * tau * (1 - Math.exp(-s / tau))), y = fy - p.vy * s + 0.5 * p.gr * s * s * 0.45 + Math.sin(s * 6 + p.wob) * 3
      const o = amp * (p.blob ? 0.9 * (1 - Math.pow(age, 1.6)) : 0.95 * (1 - Math.pow(age, 2.2))), sc = p.blob ? 0.45 + 0.9 * age : 1
      if (o <= 0.03) { p.g.style.display = "none"; return }
      p.g.style.display = ""
      p.g.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(p.blob ? 0 : p.rot0 + p.spin * s).toFixed(0)}) scale(${sc.toFixed(2)})`)
      p.g.setAttribute("fill", (p.blob ? WIND.blob : WIND.shard)[p.ci]); p.g.style.opacity = o.toFixed(2)
    })
  }
  function paintAmbient(ts, t) {
    const { W, H, Hp } = L, rm = ts.rm
    // the floor shadow breathes
    const br = rm ? 0 : Math.sin((t * 2 * Math.PI) / 3.6), w = Hp * 0.56 * (1 + 0.05 * br), h = Hp * 0.085 * (1 + 0.1 * br)
    floor.style.width = w + "px"; floor.style.height = h + "px"
    floor.style.transform = `translate(${W / 2 - w / 2 + Hp * 0.03}px, ${H / 2 + Hp * 0.5 - h * 0.35}px)`; floor.style.opacity = 0.9 + 0.1 * br
    // sparkles: pixel stars that grow and shrink in whole-pixel steps, only while the phone spins
    for (const s of SP) {
      const S = T.spin[1], age = (ts.u - s.k * 0.4 * S) / (0.6 * S)
      if (rm || age <= 0 || age >= 1) { s.g.style.display = "none"; continue }
      const k = Math.round(Math.sin(Math.PI * age) * s.arm)
      if (k < 0 || (k === 0 && age > 0.5)) { s.g.style.display = "none"; continue }
      const cols = SPARK[s.alt]
      const cells = [[0, 0, 0]]
      for (let j = 1; j <= k; j++) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) cells.push([dx * j, dy * j, j])
      if (k >= 2) for (const [dx, dy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) cells.push([dx, dy, 2])
      s.g.style.display = ""
      s.px.forEach((r, n) => {
        const c = cells[n]
        if (!c) { r.style.display = "none"; return }
        r.style.display = ""
        r.setAttribute("x", s.x + c[0] * PIX - PIX / 2); r.setAttribute("y", s.y + c[1] * PIX - PIX / 2)
        r.setAttribute("fill", cols[Math.min(c[2], cols.length - 1)])
      })
    }
    paintWind(ts, t, rm)
  }

  /* ---------- a frame ---------- */
  function draw(t) {
    if (!L.W || !geomCtx || lost) return
    const ts = timeState(t)
    applyPose(ts.theta)
    scene.updateMatrixWorld(true)
    renderer.render(scene, camera)
    const q = quad(L.W, L.H), Hm = homography(SCREEN_W, SCREEN_H, q), front = area(q) > 200
    scrEls.forEach((d, i) => { d.style.display = front && i === ts.show ? "block" : "none" })
    const cur = scrEls[ts.show]
    cur.style.transform = Hm.css
    const sh = geomCtx.screenRadius, shortSide = Math.min(geomCtx.screenLocal.x1 - geomCtx.screenLocal.x0, geomCtx.screenLocal.y1 - geomCtx.screenLocal.y0)
    cur.style.borderRadius = (sh / shortSide) * SCREEN_W + "px"
    paintScreen(ts)
    paintChalk(ts, Hm.map)
    paintAmbient(ts, t)
    stage.dataset.screen = SCREENS[ts.show].id
  }

  /* ---------- the clock: runs only while the section is on screen, the tab visible, motion allowed ---------- */
  let raf = 0, last = 0
  function tick(now) {
    raf = 0
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 0; last = now
    if (!state.hold) state.t = (state.t + dt) % LOOP
    draw(state.t)
    if (running()) raf = requestAnimationFrame(tick)
  }
  // AFMBP-2846: on the home page the stage shows after the section's title and line (reveal.js, .rv-body). Its story
  // waits for that, then starts from its beginning (the first frame's time), so a visitor sees all of it.
  const t0 = state.t
  let shown = !stage.classList.contains("rv-body") || stage.classList.contains("rv--in")
  stage.addEventListener("rv:in", () => { if (shown) return; shown = true; if (!state.hold) state.t = t0; syncLoop() })
  const running = () => shown && state.visible && !document.hidden && !state.rm && !state.hold && !lost && !disposed
  function syncLoop() {
    if (running()) { if (!raf) { last = 0; raf = requestAnimationFrame(tick) } }
    else { stopLoop(); draw(state.t) }
  }
  function stopLoop() { if (raf) cancelAnimationFrame(raf); raf = 0 }
  let relayoutQueued = false
  function relayout() { if (computeLayout()) draw(state.t) }
  new ResizeObserver(() => {
    if (relayoutQueued) return
    relayoutQueued = true
    requestAnimationFrame(() => { relayoutQueued = false; relayout() })
  }).observe(stage)
  new IntersectionObserver((es) => { state.visible = es[es.length - 1].isIntersecting; syncLoop() }).observe(stage)
  document.addEventListener("visibilitychange", syncLoop)
  if (rmq && rmq.addEventListener) rmq.addEventListener("change", () => { state.rm = rmq.matches; relayout(); syncLoop() })

  // The checks' handle (bolt_qa=1 only): set the loop time and hold it, so any t draws its frame.
  if (qa) window.__spinPhone = {
    setT(t) { state.hold = true; stopLoop(); state.t = t; draw(t) },
    play() { state.hold = false; syncLoop() },
    get running() { return !!raf }, get t() { return state.t }, get layout() { return Object.assign({}, L) },
    get ready() { return glReady && scrEls.every((d) => d.firstChild.complete) && fullImgs.every((i) => i.complete) && darkImg.complete && fontsReady },
    callouts() { return COS.filter((c) => c.shown).map((c) => ({ id: c.id, screen: c.screenId, side: c.side, box: c.box && { x: c.box.x, y: c.box.y, w: c.box.width, h: c.box.height }, rot: c.rot, font: c.size, S: c.S, S0: c.S0, arrow: c.a1.getAttribute("d") })) },
    quad() { applyPose(0); const q = quad(L.W, L.H); draw(state.t); return q },
  }
  let fontsReady = false
  const fontsLoaded = document.fonts && document.fonts.load ? Promise.all([document.fonts.load('32px "Permanent Marker"'), document.fonts.ready]).catch(() => {}) : Promise.resolve()
  fontsLoaded.then(() => { fontsReady = true; relayout(); syncLoop() })
}
