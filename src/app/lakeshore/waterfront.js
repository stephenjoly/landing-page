import { createFlock, roosting } from './gulls'
import { createFleet } from './sailboats'

// Keep the flock on its own transparent layer so actual rooftops and
// antennae can occlude a wing without repainting the buildings.
function mountFlock(g, scene) {
  const sample = createFlock()
  const layer = document.createElement('canvas')
  layer.width = scene.width
  layer.height = 462
  const air = layer.getContext('2d')
  air.scale(2, 2)
  air.lineJoin = air.lineCap = 'round'

  let x = 0,
    y = 0,
    w = 0,
    h = 0
  function copyPatch(target, source) {
    target.drawImage(source, 2 * x, 2 * y, 2 * w, 2 * h, x, y, w, h)
  }
  return (seconds, sun, city, ink, scale) => {
    // Restore only the previous flock's footprint, including its last frame.
    if (w) copyPatch(g, scene)
    w = 0
    if (!sun) return
    const birds = sample(seconds, sun.altitude, sun.east)
    if (!birds.length) return
    let right = 0,
      bottom = 0
    x = 1440
    y = 231
    for (const bird of birds) {
      x = Math.min(x, bird.x - 12)
      y = Math.min(y, bird.y - 12)
      right = Math.max(right, bird.x + 12)
      bottom = Math.max(bottom, bird.y + 12)
    }
    x = Math.max(0, Math.floor(x))
    y = Math.max(0, Math.floor(y))
    w = Math.min(1440, Math.ceil(right)) - x
    h = Math.min(231, Math.ceil(bottom)) - y
    if (!w || !h) return
    air.clearRect(x, y, w, h)
    air.strokeStyle = ink
    for (const { x, y, span, bank, lift } of birds) {
      air.save()
      air.translate(x, y)
      air.rotate(bank)
      air.scale(span * scale, span * scale)
      air.globalAlpha = 0.76
      air.lineWidth = 0.92 / span
      air.beginPath()
      air.moveTo(-1, lift)
      air.quadraticCurveTo(-0.34, -0.38, 0, 0.14)
      air.quadraticCurveTo(0.34, -0.38, 1, lift)
      air.stroke()
      air.restore()
    }
    air.globalCompositeOperation = 'destination-out'
    copyPatch(air, city)
    air.globalCompositeOperation = 'source-over'
    copyPatch(g, layer)
  }
}

// The skyline is drawn once per lighting change at 2x resolution.
// Only the flock, water and sailboats are repainted on animation frames.
/** @param {HTMLCanvasElement} sheet @param {boolean} animated */
export function mountWaterfront(sheet, animated) {
  let g = sheet.getContext('2d')
  let dusk = null,
    darkness = 0
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  let pose = null,
    sizing,
    observer,
    id = 0
  const scene = document.createElement('canvas')
  scene.width = 2880
  scene.height = 716
  const print = scene.getContext('2d')
  const flock = mountFlock(g, scene)
  const sailings = createFleet()
  const fleet = document.createElement('canvas')
  const boatWidth = 140
  fleet.width = 3 * boatWidth * 2
  fleet.height = 200
  const boats = fleet.getContext('2d')
  boats.scale(2, 2)
  boats.lineJoin = boats.lineCap = 'round'
  let period = -1,
    frame,
    visible = true,
    last = 0,
    epoch = performance.now(),
    motionTime = 0,
    flightTime = 0,
    gpu = null
  let lastSky = ''
  const plates = new Map()
  if (typeof ResizeObserver !== 'undefined') {
    sizing = new ResizeObserver(() => {
      if (period >= 0) draw(period)
    })
    sizing.observe(sheet)
  }
  function draw(index) {
    // Resize notifications can arrive after the route has been detached
    // but before React has disposed the renderer.
    const { width, height } = sheet.getBoundingClientRect()
    if (!sheet.isConnected || !width || !height) return
    const style = getComputedStyle(sheet)
    if (!style.getPropertyValue('--skySeam').trim()) return
    darkness = dusk?.depth ?? (index === 3 ? 1 : 0)
    const daylight = dusk?.daylight ?? (index === 1 ? 1 : 0)
    const warm = (1 - daylight) * (1 - darkness)
    if (pose) {
      sheet.dataset.solarAltitude = pose.altitude.toFixed(2)
      sheet.dataset.solarAzimuth = ((pose.bearing + 360) % 360).toFixed(2)
    } else {
      delete sheet.dataset.solarAltitude
      delete sheet.dataset.solarAzimuth
    }
    const arc = pose?.arc ?? 0
    const moonArc = pose?.moonArc ?? 0
    const gullScale = Math.min(1.4, Math.max(1, Math.sqrt(1440 / width)))
    // The skyline fills a variable-width band. Cancel its horizontal
    // stretch around each celestial body, keeping the centre on its arc.
    const orbScaleX = (height * sheet.width) / (width * sheet.height)
    const stamp = [
      index,
      gullScale,
      orbScaleX.toFixed(5),
      darkness.toFixed(5),
      daylight.toFixed(5),
      arc.toFixed(5),
      moonArc.toFixed(5),
    ].join(':')
    if (lastSky === stamp) return
    lastSky = stamp
    period = index
    const tok = (n) =>
        dusk?.colours[n] ??
        dusk?.warm[n] ??
        style.getPropertyValue('--' + n).trim(),
      eve = index === 3
    const paper = tok('linen'),
      ink = tok('cityInk'),
      blue = tok('cityPlate'),
      halo = tok('cityGlow'),
      lit = tok('cityGold'),
      cloud = dusk?.colours.cloud ?? tok(eve ? 'cityEdge' : 'cityFace'),
      hull = tok('cityHull'),
      sail = tok('citySail'),
      frost = tok('cityWhite'),
      texture = dusk?.colours.texture ?? tok(eve ? 'cityTeal' : 'cityPlate'),
      orb = tok('cityOrb'),
      sun = tok('citySun')
    sheet.dataset.light = pose?.phase ?? 'daylight'
    sheet.dataset.daylight = daylight.toFixed(4)
    const clamp = (n) => Math.min(1, Math.max(0, n))
    const smooth = (n) => {
      const u = clamp(n)
      return u * u * (3 - 2 * u)
    }
    const beam = 1 - smooth((darkness - 0.12) / 0.35)
    const lamps = smooth((darkness - 0.025) / 0.79)
    const skyLights = smooth((darkness - 0.37) / 0.58)
    const moonlight = smooth((darkness - 0.18) / 0.57)
    sheet.dataset.twilight = darkness.toFixed(4)
    sheet.setAttribute(
      'aria-label',
      dusk && darkness > 0.18
        ? 'Toronto in twilight. The CN Tower and city lights reflect across Lake Ontario.'
        : eve
          ? 'Toronto at night. A rose-lit elevator shaft, golden observation deck and cool lights trace the CN Tower to its tip. City lights ripple across Lake Ontario.'
          : 'Toronto across Lake Ontario.' +
            (darkness > 0
              ? ' The sun is below the horizon.'
              : Math.abs(arc) < 0.08
                ? ' The sun is high above the centre of the skyline.'
                : arc > 0
                  ? ' Sunlight from the right.'
                  : ' Sunlight from the left.'),
    )
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.clearRect(0, 0, sheet.width, sheet.height)
    g.globalAlpha = 1
    function ripples() {
      const el = document.createElement('canvas')
      el.width = 1800
      el.height = 160
      const gl = el.getContext('webgl', {
        alpha: false,
        antialias: false,
        preserveDrawingBuffer: true,
      })
      if (!gl) return null
      const program = gl.createProgram()
      function add(t, s) {
        let sh = gl.createShader(t)
        gl.shaderSource(sh, s)
        gl.compileShader(sh)
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw Error('shader')
        gl.attachShader(program, sh)
      }
      add(
        gl.VERTEX_SHADER,
        'attribute vec2 p;varying vec2 uv;void main(){uv=vec2(p.x,-p.y)*.5+.5;gl_Position=vec4(p,0.,1.);}',
      )
      add(
        gl.FRAGMENT_SHADER,
        `precision highp float;varying vec2 uv; uniform sampler2D lake;uniform float t;uniform float dark;
void main(){
 float y=uv.y;float x=uv.x;
 float wave=sin(215.*y+3.*t+sin(31.*x+4.*t))*sin(124.*y-8.*x-1.8*t)+.6*sin(88.*x-249.*y+t*1.7)+.4*sin(480.*y-3.1*t+35.*x);
 float a=smoothstep(0.,.067,y)*(1.-smoothstep(.35,.97,y));
 vec2 p=vec2(x+wave*mix(.0027,.0019,dark)*a,(231.+y*127.+wave*1.56*a)/358.);
 vec3 col=texture2D(lake,p).rgb;
 float glint=pow(clamp(wave*.46,0.,1.),5.);
 gl_FragColor=vec4(mix(col,vec3(1.),mix(.38,.082,dark)*glint*a),1.);
}`,
      )
      gl.linkProgram(program)
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
      gl.useProgram(program)
      const buf = gl.createBuffer()
      gl.bindBuffer(gl.ARRAY_BUFFER, buf)
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 3, -1, -1, 3]),
        gl.STATIC_DRAW,
      )
      let a = gl.getAttribLocation(program, 'p')
      gl.enableVertexAttribArray(a)
      gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0)
      let dn = gl.getUniformLocation(program, 'dark')
      let tm = gl.getUniformLocation(program, 't'),
        texture = gl.createTexture()
      gl.bindTexture(gl.TEXTURE_2D, texture)
      for (let k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
        gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.viewport(0, 0, el.width, el.height)
      return {
        dispose() {
          gl.getExtension('WEBGL_lose_context')?.loseContext()
        },
        load(src) {
          gl.texImage2D(
            gl.TEXTURE_2D,
            0,
            gl.RGBA,
            gl.RGBA,
            gl.UNSIGNED_BYTE,
            src,
          )
        },
        paint(t) {
          if (gl.isContextLost()) return false
          gl.uniform1f(tm, t)
          gl.uniform1f(dn, darkness)
          gl.drawArrays(gl.TRIANGLES, 0, 3)
          g.drawImage(el, 0, 231, 1440, 127)
          return true
        },
      }
    }
    if (animated && !reduce.matches && !gpu) {
      try {
        gpu = ripples()
      } catch {
        gpu = null
      }
    }
    let seed = 38779
    const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647,
      between = (a, b) => a + R() * (b - a)
    g.scale(2, 2)
    g.lineJoin = 'round'
    g.lineCap = 'round'
    function rect(x, y, w, h, c = ink, a = 1) {
      g.fillStyle = c
      g.globalAlpha = a
      g.fillRect(x, y, w, h)
    }
    function stroke(x, y, u, v, w = 0.5, c = ink, a = 0.8) {
      g.strokeStyle = c
      g.globalAlpha = a
      g.lineWidth = w
      g.beginPath()
      g.moveTo(x, y)
      g.lineTo(u, v)
      g.stroke()
    }
    function ellipse(x, y, rx, ry, c = blue, a = 0.4) {
      g.fillStyle = c
      g.globalAlpha = a
      g.beginPath()
      g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
      g.fill()
    }
    function poly(list, c = ink, a = 0.9) {
      g.fillStyle = c
      g.globalAlpha = a
      g.beginPath()
      for (let i = 0; i < list.length; i += 2) g.lineTo(list[i], list[i + 1])
      g.closePath()
      g.fill()
    }

    function haze(x, y, w, h, tint, opacity) {
      g.save()
      g.translate(x, y)
      g.scale(w, h)
      let light = g.createRadialGradient(0, 0, 0, 0, 0, 1)
      light.addColorStop(0, tint)
      light.addColorStop(1, tint + '00')
      rect(-1, -1, 2, 2, light, opacity)
      g.restore()
    }
    function gleam(x, y, c, r = 1.4, a = 1) {
      haze(x, y, 7 * r, 6 * r, c, a * 0.32)
      haze(x, y, 2.7 * r, 2.4 * r, c, a * 0.57)
      ellipse(x, y, r, r * 0.82, c, a)
      ellipse(x, y, r * 0.42, r * 0.45, dusk?.night.cityWhite ?? frost, a)
    }
    let Y = 231,
      grad = g.createLinearGradient(0, 0, 0, Y)
    grad.addColorStop(0, tok('skySeam'))
    grad.addColorStop(0.62 - 0.03 * darkness, tok('skyBlush'))
    grad.addColorStop(1, tok('skyHorizon'))
    rect(0, 0, 1440, Y, grad)
    // Continue the path below the rooftops. Only the afterglow and lake
    // dim. The opaque city pass masks the disk as it crosses each roof.
    const sunX = 720 + (421 + 108 * darkness) * arc
    const sunY = 55 + 65 * arc * arc + 22 * arc ** 14 + 215 * darkness
    const r = 20 + 9 * smooth(Math.abs(arc))
    const aboveWater = sunY - r < Y
    if (aboveWater) {
      sheet.dataset.sunX = sunX.toFixed(2)
      sheet.dataset.sunY = sunY.toFixed(2)
    } else {
      delete sheet.dataset.sunX
      delete sheet.dataset.sunY
    }
    const moonX = 720 + 460 * moonArc
    const moonY = 51 + 64 * moonArc ** 2 + 76 * moonArc ** 12
    if (moonlight > 0) {
      sheet.dataset.moonX = moonX.toFixed(2)
      sheet.dataset.moonY = moonY.toFixed(2)
      const {
        cityGlass: glass,
        cityGlow: halo,
        cityWhite: frost,
        cityEdge: edge,
        citySun: sun,
        cityOrb: orb,
      } = dusk?.night ?? {
        cityGlass: tok('cityGlass'),
        cityGlow: tok('cityGlow'),
        cityWhite: tok('cityWhite'),
        cityEdge: tok('cityEdge'),
        citySun: tok('citySun'),
        cityOrb: tok('cityOrb'),
      }
      haze(585, 216, 633, 165, glass, 0.6 * skyLights)
      haze(923, 205, 406, 114, halo, 0.2 * skyLights)
      haze(392, 208, 322, 101, halo, 0.18 * skyLights)
      for (let i = 0; i < 95; i++) {
        let x = R() * 1440,
          y = between(3, 151),
          radius = between(0.22, 0.87)
        // Consume the same random samples even when the moon covers a star.
        const brightness = between(0.23, 0.69)
        const clear = smooth(
          (Math.hypot((moonX - x) / orbScaleX, moonY - y) - 18) / 16,
        )
        if (Math.abs(420 - x) < 4) continue
        ellipse(
          x,
          y,
          radius,
          radius,
          frost,
          skyLights * clear * brightness * (1 - (0.48 * y) / 152),
        )
        if (i % 12 === 0) haze(x, y, 4, 4, edge, 0.53 * skyLights * clear)
      }
      haze(moonX, moonY, 117, 68, sun, 0.14 * moonlight)
      g.save()
      g.translate(moonX, moonY)
      g.scale(orbScaleX, 1)
      haze(0, 0, 52, 52, sun, 0.24 * moonlight)
      g.rotate(-0.55)
      g.fillStyle = orb
      g.globalAlpha = moonlight
      g.shadowColor = orb
      g.shadowBlur = 15
      g.beginPath()
      g.arc(0, 0, 17, 0.315 * Math.PI, 1.685 * Math.PI)
      g.bezierCurveTo(
        -11,
        -12,
        -11,
        12,
        Math.cos(0.315 * Math.PI) * 17,
        Math.sin(0.315 * Math.PI) * 17,
      )
      g.closePath()
      g.fill()
      g.restore()
    } else {
      delete sheet.dataset.moonX
      delete sheet.dataset.moonY
    }
    if (!eve) {
      seed = 38779
      const horizonGlow = warm * (1 - smooth(darkness / 0.64))
      if (horizonGlow > 0) {
        const glowY = Math.min(Y, sunY)
        haze(sunX, glowY, 287, 120, sun, 0.73 * horizonGlow)
        haze(sunX, glowY, 139, 111, orb, 0.65 * horizonGlow)
        haze(sunX, glowY, 62 * orbScaleX, 62, orb, 0.86 * horizonGlow)
        for (let n = 0; n < 9; n++) {
          const y = between(95, 179),
            l = between(20, 250)
          haze(
            sunX + between(-350, 350),
            y,
            l,
            between(0.9, 4.8),
            orb,
            between(0.17, 0.47) * horizonGlow,
          )
        }
      }
      if (daylight > 0 && beam > 0) {
        haze(sunX, sunY, 120, 55, orb, 0.26 * beam * daylight)
        haze(sunX, sunY, 52 * orbScaleX, 41, lit, 0.64 * beam * daylight)
      }
      if (aboveWater) {
        g.save()
        g.beginPath()
        g.rect(0, 0, 1440, Y)
        g.clip()
        g.translate(sunX, sunY)
        g.scale(orbScaleX, 1)
        ellipse(0, 0, r, r, orb, 1)
        ellipse(-0.65, -0.65, r - 1, r - 1, frost, 0.5)
        g.restore()
      }
    }
    seed = 43771
    for (let k = 0; k < 21; k++) {
      let cx = between(35, 1410),
        cy = between(44, 166),
        len = between(19, 72)
      const moonClear =
        1 -
        moonlight *
          smooth((100 - Math.abs(cx - moonX)) / 50) *
          smooth((42 - Math.abs(cy - moonY)) / 22)
      for (let i = 0; i < 8; i++) {
        let x = cx + between(-len * 0.6, len * 0.4),
          y = cy + between(-3, 3)
        stroke(
          x,
          y,
          x + R() * len,
          y,
          0.52,
          cloud,
          (0.63 - 0.5 * darkness) *
            moonClear *
            (1 - beam * smooth((94 - Math.abs(cx - sunX)) / 60)),
        )
      }
    }
    seed = 38779
    for (let i = 0; i < 1950; i++) {
      let x = R() * 1440,
        y = between(82, Y)
      stroke(x, y, x + between(2, 46), y, 0.25, texture, R() * 0.055)
    }
    // Buildings share a footprint across scenes. During twilight, render
    // their two detailed light passes only once, then mix premultiplied
    // pixels. The sky, the sun and boats remain independent of this cache.
    function paintCity(sceneIndex, tok) {
      const eve = sceneIndex === 3,
        gold = sceneIndex === 2,
        dawn = sceneIndex === 0,
        day = sceneIndex === 1
      const eastLight = dawn ? 1 : gold ? 0 : 0.5
      const paper = tok('linen'),
        ink = tok('cityInk'),
        blue = tok('cityPlate'),
        halo = tok('cityGlow'),
        lit = tok('cityGold'),
        edge = tok('cityEdge'),
        face = tok('cityFace'),
        hull = tok('cityHull'),
        glass = tok('cityGlass'),
        frost = tok('cityWhite'),
        rose = tok('cityRed'),
        cyan = tok('cityTeal'),
        orb = tok('cityOrb'),
        sun = tok('citySun'),
        near = tok('lakeNear'),
        far = tok('lakeFar')

      const lampPoints = []
      function tower(x, w, h, d = 1, sty = 0) {
        const previous = seed
        seed =
          (Math.floor((x + 200) * 1347 + w * 922 + h * 1361) % 2147483646) + 1
        const t = Y - h,
          side = between(0.19, 0.37) * w,
          back = d < 0.4,
          fore = d > 0.56
        const hue = R(),
          shade = R(),
          bright = hue < 0.55 ? lit : hue < 0.77 ? frost : cyan
        rect(x, t, w, h, back && eve ? glass : face)
        if (eve) {
          rect(
            x,
            t,
            w,
            h,
            back ? edge : ink,
            back ? 0.09 + 0.09 * hue : 0.2 + shade * 0.75,
          )
          rect(x + w - side, t, side, h, ink, back ? 0.4 : 0.86)
          rect(x, t, w * 0.15, h, blue, 0.2)
        } else {
          rect(x, t, w, h, blue, d * (0.18 + 0.28 * shade + 0.11 * hue))
          if (eastLight > 0) rect(x, t, side, h, ink, d * 0.53 * eastLight)
          if (eastLight < 1)
            rect(x + w - side, t, side, h, ink, d * 0.53 * (1 - eastLight))
          if (!day) {
            rect(eastLight > 0.5 ? x + w - 1.1 : x, t, 1.1, h, orb, 0.8)
            rect(x, t, w, 1, edge, 0.74)
          }
        }
        if (R() > 0.32 && w > 7) {
          rect(
            x + w * 0.13,
            t - 3,
            w * 0.67,
            3,
            eve ? ink : blue,
            eve ? 0.93 : d * 0.7,
          )
          if (R() < 0.43) {
            let top = t - between(6, 14)
            stroke(
              x + w * 0.55,
              t - 3,
              x + w * 0.55,
              top,
              0.65,
              ink,
              eve ? 0.89 : d * 0.75,
            )
            if (eve && h > 89) gleam(x + w * 0.55, top, rose, 0.86, 0.88)
          }
        }
        if (eve) {
          let pitch = Math.max(2.36, Math.min(4.6, w * 0.145 + R() * 0.6)),
            cols = Math.max(2, Math.round(w / pitch)),
            step = w / cols,
            dy = between(3.25, 4.6),
            nr = Math.floor(h / dy) - 1,
            occ = between(0.21, 0.7)
          if (sty === 2) rect(x + w * 0.55, t, w * 0.13, h, blue, 0.37)
          for (let i = 0; i < cols; i++) {
            let xx = x + i * step + 0.5
            if (sty === 1) stroke(xx, t, xx, Y, 0.42, edge, 0.4)
            if (i && R() < 0.12 && h > 74)
              stroke(xx, t + 2, xx, Y, 0.6, bright, 0.38)
          }
          for (let j = 0; j < nr; j++) {
            const y = t + 2.3 + j * dy,
              litRow = R(),
              full = litRow > 0.86,
              part = litRow < 0.21
            if (sty !== 1)
              stroke(x + 0.1, y + 2.6, x + w, y + 2.6, 0.44, edge, 0.29)
            if (full && fore) rect(x + 0.7, y - 0.5, w - 1.5, 3, bright, 0.13)
            for (let i = 0; i < cols; i++) {
              let xx = x + i * step + step * 0.23,
                r = R()
              let on = (full && r < 0.83) || (!part && r < occ),
                darkWall = xx > x + w - side
              let c = R() < 0.77 ? bright : R() < 0.56 ? frost : halo
              let opacity =
                (back ? 0.48 : darkWall ? 0.76 : 1) *
                (full ? 0.9 : between(0.49, 1))
              const ww = step * (sty === 1 ? 0.52 : 0.63),
                wh = dy * (sty === 1 ? 0.58 : 0.42)
              if (on) {
                rect(xx, y, ww, wh, c, opacity)
                if (full || opacity > 0.77) {
                  rect(
                    xx - 0.42,
                    y - 0.42,
                    ww + 0.84,
                    wh + 0.84,
                    c,
                    opacity * 0.16,
                  )
                  if (R() < 0.24) rect(xx, y, ww, 0.55, frost, 0.83)
                }
              } else if (R() < 0.45)
                rect(xx, y, ww, wh, edge, back ? 0.19 : 0.14)
            }
          }
          if (h > 62 && !back) {
            if (R() < 0.66) {
              stroke(
                x + 0.45,
                t + 0.4,
                x + w - 0.45,
                t + 0.4,
                1.12,
                bright,
                0.87,
              )
              haze(x + w * 0.45, t, w * 0.84, 4.6, bright, 0.29)
            }
            if (R() < 0.4) {
              let beam = R() < 0.55 ? cyan : lit
              stroke(x + 0.7, t, x + 0.7, Y, 0.85, beam, 0.8)
              stroke(x + 2.4, t, x + 2.4, Y, 0.38, beam, 0.7)
            }
            lampPoints.push([x + w * 0.47, bright, Math.min(93, h * 0.68)])
          }
          stroke(x, t, x, Y, 0.6, edge, 0.61)
          stroke(x + w - side, t, x + w - side, Y, 0.55, edge, 0.38)
          stroke(x, t, x + w, t, 0.68, frost, 0.36)
        } else {
          let dy = between(2.15, 4.1)
          if (sty === 1) {
            for (let xx = x + 0.6; xx < x + w; xx += 1.75)
              stroke(xx, t, xx, Y, 0.66, ink, d * 0.8)
          } else if (sty === 2) {
            for (let j = 0; j < 2; j++)
              rect(x + (j ? 0.7 : 0.15) * w, t, w * 0.14, h, ink, 0.5 * d)
          }
          for (let y = t + dy; y < Y; y += dy) {
            stroke(
              x - between(0, 0.55),
              y,
              x + w + R(),
              y,
              0.5,
              ink,
              d * between(0.24, 0.9),
            )
            if (sty !== 1)
              for (let u = x + 1; u < x + w - 1; u += 2.4) {
                if (R() < 0.34)
                  rect(u, y - 0.9, 1.2, 1, R() < 0.5 ? ink : face, 0.56 * d)
              }
          }
          if (gold || dawn) {
            let k = gold ? 0.42 : 0.15
            for (let j = 1; j < Math.floor(h / 4); j++)
              for (let i = 1; i < Math.floor(w / 3); i++)
                if (R() < k)
                  rect(x + i * 3 - 1, t + j * 4, 1.6, 1.7, orb, 0.74 * d)
          }
          stroke(x, t, x, Y, 0.45, ink, d)
          stroke(x, t, x + w, t, 0.6, ink, d)
          stroke(x + w, t, x + w, Y, 0.6, ink, d)
          if (eastLight > 0)
            stroke(
              x + side,
              t + 1,
              x + side,
              Y,
              0.65,
              face,
              d * 0.7 * eastLight,
            )
          if (eastLight < 1)
            stroke(
              x + w - side,
              t + 1,
              x + w - side,
              Y,
              0.65,
              face,
              d * 0.7 * (1 - eastLight),
            )
        }
        seed = previous
      }
      seed = 79407
      for (let j = 0; j < 2; j++) {
        for (let x = -8; x < 1440; ) {
          let w = between(6, 21),
            h =
              between(9, 30) +
              between(0, 25) * Math.exp(-(((x - 750) / 560) ** 2)) +
              between(6, 54) * Math.exp(-(((x - 682) / 205) ** 2))
          tower(x, w, h, 0.16 + j * 0.16, ~~(R() * 3))
          x += w + R() * 8
        }
      }
      for (let [x, w, h, k] of [
        [84, 14, 50],
        [105, 18, 45],
        [136, 13, 65],
        [164, 18, 49],
        [200, 19, 75],
        [236, 19, 64],
        [282, 16, 55],
        [322, 19, 70],
        [363, 15, 95],
        [393, 14, 72],
        [430, 25, 84],
        [527, 16, 77],
        [551, 23, 112, 1],
        [586, 22, 120],
        [613, 19, 88],
        [650, 26, 130, 2],
        [681, 27, 146, 1],
        [712, 22, 113],
        [741, 27, 132, 1],
        [774, 24, 95],
        [806, 24, 123],
        [844, 15, 92],
        [880, 22, 109, 2],
        [917, 22, 87],
        [945, 18, 68],
        [989, 27, 74, 1],
        [1018, 14, 83],
        [1107, 19, 72],
        [1145, 21, 65],
        [1200, 17, 40],
        [1235, 16, 47],
        [1279, 17, 43],
        [1324, 20, 46],
      ])
        tower(x, w, h, between(0.46, 0.9), k || 0)
      for (let x = 238; x < 1230; ) {
        let w = between(10, 34)
        tower(x, w, between(20, 61) + R() * 20, 0.66, ~~(R() * 3))
        x += w + between(1, 19)
      }

      let x = 420
      if (eve) {
        // Pin lights follow the mast, with a cool rim against the night sky.
        const violet = tok('dawnChip'),
          rail = x + 0.86
        haze(x, 149, 16, 87, violet, 0.12)
        poly([x - 8.45, Y, x - 3.05, 86, x + 3.05, 86, x + 8.45, Y], hull, 1)
        poly([x - 8.3, Y, x - 2.95, 88, x - 0.45, 88, x - 1.32, Y], glass, 0.87)
        poly([x + 2.15, 88, x + 3, 88, x + 8.5, Y, x + 3.35, Y], glass, 0.58)
        stroke(x - 3.1, 90, x - 8.5, Y, 0.93, edge, 0.85)
        stroke(x + 3.1, 90, x + 8.5, Y, 0.78, sun, 0.67)
        stroke(x - 2.3, 91, x - 4.1, 219, 1.26, violet, 0.48)
        stroke(x + 2.52, 91, x + 5.85, 219, 0.82, cyan, 0.57)
        haze(rail, 152, 6, 78, rose, 0.48)
        rect(rail - 1.55, 88, 3.1, 135, hull, 0.91)
        rect(rail - 1.13, 88, 2.26, 135, rose, 0.92)
        rect(rail - 0.55, 89, 1.1, 134, violet, 0.95)
        stroke(rail + 0.17, 91, rail + 0.17, 217, 0.45, orb, 0.85)
        for (let y of [125, 162, 199])
          rect(rail - 1.1, y, 2.2, 0.88, hull, 0.48)
        haze(x, 42, 12, 43, cyan, 0.19)
        rect(x - 2.18, 50, 4.36, 29, hull, 1)
        rect(x - 1.83, 51, 0.89, 26, rose, 0.94)
        rect(x + 0.94, 51, 0.91, 26, lit, 0.9)
        stroke(x - 2.1, 50, x - 2.1, 76, 0.44, orb, 0.92)
        stroke(x + 2.12, 50, x + 2.12, 77, 0.55, edge, 0.75)
        poly([x - 1.8, 50, x - 0.55, 9, x + 0.55, 9, x + 1.8, 50], glass, 1)
        stroke(x - 0.52, 10, x - 1.58, 48, 0.83, frost, 0.86)
        stroke(x + 0.43, 10, x + 1.66, 48, 0.85, cyan, 0.79)
        stroke(x, 11, x, 47, 0.64, cyan, 0.94)
        for (let i = 0; i < 6; i++) {
          const y = 19 + i * 5.13,
            w = 0.67 + y * 0.027
          rect(x - w, y, 2 * w, 1.58, hull, 0.76)
          stroke(x - w, y + 0.12, x + w, y + 0.12, 0.56, sun, 0.86)
        }
        ellipse(x, 49.5, 3.1, 1.8, hull, 1)
        stroke(x - 2.6, 49, x + 2.6, 49, 0.94, lit, 0.98)
        stroke(x - 1.9, 50.8, x + 1.9, 50.8, 0.75, rose, 0.94)
        gleam(x, 9, orb, 1.03, 0.97)
        gleam(x, 24.3, rose, 0.83, 0.92)
        gleam(x, 39.7, cyan, 1, 0.89)
        poly([x - 10.5, 84, x - 3, 91, x + 3, 91, x + 10.5, 84], hull, 1)
        haze(x, 81, 24, 12, lit, 0.49)
        ellipse(x, 84.4, 11.1, 3.3, rose, 1)
        rect(x - 10.6, 78, 21.2, 6.6, hull, 1)
        ellipse(x, 78.05, 9.85, 1.9, lit, 0.98)
        ellipse(x, 76.16, 7.45, 1.18, orb, 1)
        stroke(x - 6.6, 75.58, x + 6.6, 75.58, 0.8, frost, 0.96)
        rect(x - 9.75, 80.42, 19.5, 1.74, orb, 0.94)
        for (let i = -4; i <= 4; i++)
          rect(x + i * 2.16 - 0.42, 80, 0.84, 2.48, ink, 0.92)
        stroke(x - 10.8, 83.95, x + 10.8, 83.95, 1.18, violet, 1)
        stroke(x - 9.2, 85.2, x + 9.2, 85.2, 0.73, orb, 0.88)
        stroke(x - 6, 87.3, x + 6, 87.3, 0.75, cyan, 0.92)
        gleam(x - 9.7, 79, lit, 0.92, 0.92)
        gleam(x + 9.7, 79, orb, 0.91, 0.92)
      } else {
        poly([x - 10, Y, x - 2.2, 85, x + 2, 85, x + 11, Y], ink)
        poly([x - 8, Y, x - 1.7, 87, x + 0.1, 88, x - 2.8, Y], face)
        stroke(x, 103, x + 6, Y, 1, face)
        rect(x - 1.9, 54, 3.8, 35, ink, 0.88)
        stroke(x, 54, x, 9, 1.25)
        stroke(x + 1, 63, x + 1, 33, 0.48)
        for (let i = 0; i < 7; i++) rect(x - 1.5, 30 + i * 4, 3, 1, ink)
        ellipse(x, 62, 3.2, 2, ink, 1)
        poly([x - 11, 84, x - 3, 93, x + 3, 93, x + 11, 84])
        ellipse(x, 83, 11.8, 4, ink, 1)
        ellipse(x, 81, 10, 2.9, face, 1)
        rect(x - 9, 78, 18, 4, ink)
        ellipse(x, 78, 9, 1.45, face, 1)
        ellipse(x, 77, 7.5, 1.25, ink, 1)
        stroke(x - 11, 84, x + 11, 84, 0.75, face)
      }
      for (let i = 0; i < 290; i++) {
        let x = R() * 1440,
          w = between(4, 21),
          h = between(3, 22)
        tower(x, w, h, 0.69, 0)
      }
      if (eve) {
        haze(332, 217, 82, 38, cyan, 0.22)
        ellipse(332, 223, 57, 23, hull, 1)
        ellipse(331, 224, 56, 23, glass, 1)
        haze(330, 208, 55, 19, cyan, 0.46)
        for (let a = 0; a <= 36; a++) {
          let xx = 275 + a * 3.11,
            y = 224 - 22 * Math.sqrt(Math.max(0, 1 - ((xx - 331) / 56) ** 2))
          stroke(xx, y, xx + (xx - 331) * 0.09, 225, 0.79, cyan, 0.79)
          ellipse(xx, y, 0.96, 0.95, frost, 0.9)
        }
        rect(276, 221, 112, 11, ink, 1)
        stroke(276, 221, 387, 221, 1.4, cyan, 0.96)
        for (let i = 0; i < 28; i++)
          rect(279 + i * 3.8, 223, 2.3, 2, lit, between(0.6, 1))
        for (let i = 0; i < 1450; i++) {
          let xx = R() * 1440,
            r = R() * 2 + 0.4,
            y = Y - 2 - R() * 4 - (xx < 190 || xx > 1290 ? R() * 12 : 0)
          ellipse(xx, y, r * 2, r, hull, 0.92)
        }
        rect(0, Y - 3, 1440, 3, hull)
        stroke(0, Y - 1, 1440, Y - 1, 0.7, edge, 0.46)
        for (let t = 0; t < 1440; t += between(3, 12)) {
          const c = R() > 0.22 ? lit : frost
          if (R() < 0.34) {
            let h = between(3, 7)
            stroke(t, 228, t, 228 - h, 0.85, ink, 1)
            gleam(t, 228 - h, c, 1.15)
            lampPoints.push([t, c, between(12, 42)])
          } else rect(t, 228, between(1, 3.2), 1, c, 0.7)
        }
      } else {
        ellipse(332, 223, 57, 23, ink, 0.92)
        ellipse(331, 224, 56, 23, face, 1)
        for (let a = 0; a < 35; a++) {
          let x = 276 + a * 3.2,
            y = 224 - 22 * Math.sqrt(Math.max(0, 1 - ((x - 331) / 56) ** 2))
          stroke(x, y, x - 6, 225, 0.55, blue, 0.43)
        }
        for (let j = 0; j < 3; j++)
          stroke(279, 216 + j * 3, 382, 216 + j * 3, 1, blue, 0.53)
        rect(277, 223, 107, 10, blue, 0.82)
        for (let i = 0; i < 2300; i++) {
          let x = R() * 1440,
            r = R() * 2 + 0.45,
            y = Y - 3 - R() * 7 - (x < 190 || x > 1290 ? R() * 11 : 0)
          ellipse(x, y, r * 1.85, r, blue, 0.74)
        }
        for (let j = 0; j < 3; j++)
          stroke(0, Y - 3 * j, 1440, Y - 3 * j, 0.9, ink, 0.75)
      }
      let sea = g.createLinearGradient(0, Y, 0, 353)
      sea.addColorStop(0, eve ? far : near)
      sea.addColorStop(0.35, eve ? near : tok('skyMiddle'))
      sea.addColorStop(1, paper)
      rect(0, Y, 1440, 129, sea)
      g.save()
      g.globalAlpha = eve ? 0.48 : 0.26
      g.translate(0, Y * 2)
      g.scale(1, -1)
      g.drawImage(g.canvas, 0, 0, 2880, 462, 0, 0, 1440, 231)
      g.restore()
      if (eve) {
        for (let i = 0; i < 2450; i++) {
          let xx = R() * 1440,
            t = R(),
            yy = Y + t * 127
          stroke(
            xx,
            yy,
            xx + between(1, 29),
            yy,
            0.3 + R() * 1.2,
            R() < 0.65 ? hull : edge,
            (1 - t) * R() * 0.44,
          )
        }
        function streak(at, c, deep, scale, width) {
          haze(at, Y + deep * 0.15, width, deep * 0.65, c, scale * 0.24)
          for (let j = 0; j < deep; j += between(1.05, 2.22)) {
            let f = j / deep,
              m = 1 - f,
              p = at + between(-0.62, 0.62) * (1 + f) * width * 0.54
            for (let n = 0; n < 3; n++) {
              let xx = p + between(-0.56, 0.56) * width,
                yy = Y + j + between(0.2, 1.7),
                len = between(0.6, 3.5) * (1 + f * 1.45),
                a = R() * m * scale
              stroke(xx - len, yy, xx + len, yy, between(0.35, 1.45), c, a)
              if (n === 0)
                stroke(xx - 0.5, yy, xx + 1, yy, 0.91, frost, a * 0.8)
            }
          }
        }
        for (const [xx, c, deep] of lampPoints)
          streak(xx, c, deep, deep < 48 ? 0.68 : 0.59, between(2, 9))
        for (let [xx, c, l, w] of [
          [137, lit, 72, 8],
          [238, frost, 82, 6],
          [304, cyan, 52, 9],
          [332, cyan, 76, 10],
          [421, rose, 108, 4.5],
          [420, tok('dawnChip'), 74, 2],
          [556, lit, 96, 8],
          [612, cyan, 76, 8],
          [687, lit, 103, 9],
          [717, frost, 87, 6],
          [758, lit, 64, 6],
          [810, lit, 96, 8],
          [895, cyan, 87, 11],
          [998, lit, 83, 10],
          [1087, orb, 116, 8],
          [1150, lit, 91, 7],
          [1328, lit, 64, 5],
        ])
          streak(xx, c, l, 1, w)
      } else {
        for (let x = 0; x < 1440; x += 4) {
          let n = R(),
            deep = R() * 56 + (Math.abs(x - 420) < 10 ? 50 : 0)
          for (let j = 0; j < deep; j += between(1, 3)) {
            let y = Y + j
            stroke(
              x - R() * j * 0.45,
              y,
              x + R() * j * 0.55 + 3,
              y,
              between(0.25, 1.2),
              blue,
              0.36 * n * (1 - j / deep),
            )
          }
        }
        for (let j = 0; j < 2050; j++) {
          let x = R() * 1440,
            t = R(),
            y = Y + t * 122
          stroke(
            x,
            y,
            x + between(1, 35),
            y,
            0.3 + R() * 0.95,
            R() < 0.35 ? paper : ink,
            (1 - t) * R() * 0.38,
          )
        }
      }
    }
    // Keep the sky out of the mirrored building pass even at the two
    // endpoints. Otherwise the reflection changes as soon as the cache ends.
    function layer(sceneIndex, palette) {
      if (plates.has(sceneIndex)) return plates.get(sceneIndex)
      const image = document.createElement('canvas')
      image.width = sheet.width
      image.height = sheet.height
      const original = g
      g = image.getContext('2d')
      try {
        g.scale(2, 2)
        g.lineJoin = g.lineCap = 'round'
        paintCity(sceneIndex, palette ? (name) => palette[name] : tok)
      } finally {
        g = original
      }
      plates.set(sceneIndex, image)
      return image
    }
    // Cache only the current pair. The first frame of a new interval
    // shares its horizon layer with the last frame of the previous one.
    const other = daylight > 0 ? 1 : 3
    for (const key of plates.keys())
      if (key !== index && (!dusk || key !== other)) plates.delete(key)
    const mix = dusk ? daylight || lamps : 0
    print.save()
    print.globalCompositeOperation = 'copy'
    print.globalAlpha = 1 - mix
    const city = layer(index, dusk?.warm)
    print.drawImage(city, 0, 0)
    if (mix > 0) {
      print.globalCompositeOperation = 'lighter'
      print.globalAlpha = mix
      print.drawImage(layer(other, daylight > 0 ? dusk.noon : dusk.night), 0, 0)
    }
    print.restore()
    g.globalAlpha = 1
    g.drawImage(scene, 0, 0, 1440, 358)
    if (!eve && beam > 0) {
      seed = 49273
      haze(sunX, Y + 26, 130, 65, halo, 0.64 * beam * warm)
      haze(sunX, Y + 20, 84, 65, lit, 0.55 * beam * daylight)
      for (let n = 0; n < 380; n++) {
        let d = R(),
          x = sunX + between(-1, 1) * (11 + d * 64),
          y = Y + 2 + d * 90
        stroke(
          x,
          y,
          x + between(2, 24),
          y,
          0.28 + R() * 1.25,
          orb,
          (1 - d) * R() * 0.92 * beam,
        )
      }
    }
    if (skyLights > 0) {
      // A narrow broken reflection travels with the crescent. Both water
      // renderers pick it up from this same layer.
      const moonTint = dusk?.night.cityOrb ?? orb
      seed = 60217
      haze(moonX, Y + 45, 57, 52, moonTint, 0.12 * skyLights)
      for (let n = 0; n < 114; n++) {
        const d = R()
        const x = moonX + between(-1, 1) * (6 + 30 * d)
        const y = Y + 5 + d * 90
        stroke(
          x - 3,
          y,
          x + between(0, 9),
          y,
          0.8,
          moonTint,
          (1 - d) * R() * 0.54 * skyLights,
        )
      }
    }
    let fade = g.createLinearGradient(0, Y, 0, 355)
    fade.addColorStop(0, paper + '00')
    fade.addColorStop(
      0.48,
      paper + Math.round(103 - darkness * 75).toString(16),
    )
    fade.addColorStop(0.98, paper)
    rect(0, Y, 1440, 130, fade)
    print.drawImage(sheet, 0, 0)
    if (gpu) gpu.load(scene)
    function boat(x, y, s) {
      const ink = hull
      // The sprite faces right, with two thin, broken trails off the stern.
      for (let j = 0; j < 9; j++) {
        const d = j / 9
        const a = x - s * (0.31 + d * 1.16)
        const b = y + 1.5 + s * d * 0.12
        stroke(a, b, a - s * 0.11, b + 0.65, 0.85, sail, 0.72 * (1 - d))
        stroke(a, b + 1, a - s * 0.085, b + 1.3, 0.5, ink, 0.42 * (1 - d))
        stroke(a, y - d, a - s * 0.12, y - d - 0.15, 0.7, sail, 0.56 * (1 - d))
      }
      stroke(x, y, x, y - s, 0.86, ink, 1)
      poly([x - 1, y - s * 0.96, x - 1, y - 4, x - s * 0.46, y - 5], sail, 1)
      poly([x + 2, y - s * 0.83, x + 2, y - 5, x + s * 0.27, y - 6], sail, 1)
      stroke(x - 1, y - s * 0.96, x - s * 0.46, y - 5, 0.7, ink)
      stroke(x + 1, y - s * 0.83, x + s * 0.27, y - 6, 0.7, ink)
      stroke(x - s * 0.46, y - 5, x - 1, y - 4, 0.7, blue)
      for (let j = 0; j < s * 0.6; j += 2.5)
        stroke(x - 3, y - j - 4, x - 3 - j * 0.17, y - j - 4, 0.7, blue, 0.39)
      poly(
        [
          x - 0.52 * s,
          y - 2,
          x + 0.41 * s,
          y - 3,
          x + 0.3 * s,
          y + 1,
          x - s * 0.36,
          y + 2,
        ],
        ink,
        1,
      )
      for (let i = 0; i < 23; i++) {
        let Y = y + 2 + R() * s * 0.38
        stroke(x - R() * s * 0.38, Y, x + R() * s * 0.26, Y, 0.6, ink, 0.3)
      }
    }
    const daylightProgress = pose?.daylightProgress ?? (eve ? -1 : 0.5)
    if (!eve) {
      const original = g
      g = boats
      try {
        g.clearRect(0, 0, 3 * boatWidth, 100)
        seed = 62109
        for (const [i, size] of [62, 34, 41].entries()) {
          boat(i * boatWidth + 100, 68, size)
        }
      } finally {
        g = original
      }
    }
    const firstPaint = !frame
    frame = (t, elapsed = 0) => {
      const s = t * 0.001
      g.globalAlpha = 1
      g.drawImage(scene, 0, 328, 2880, 388, 0, 164, 1440, 194)
      if (animated && !reduce.matches && (!gpu || !gpu.paint(s))) {
        for (let k = 1; k < 93; k += 2) {
          let m = 1 - k / 94,
            v = Math.sin(k * 0.77 - s) * Math.cos(k * 0.32 + s * 0.64) * 5 * m
          g.drawImage(scene, 0, 462 + 2 * k, 2880, 4, v, 231 + k, 1440, 2)
        }
      }
      flock(flightTime, pose, city, ink, gullScale)
      for (const { hull, x, y, fromLeft } of sailings(
        daylightProgress,
        elapsed,
      )) {
        const swell = s * (3 + hull * 0.35) + hull * 2.1
        g.save()
        g.translate(x, y + Math.sin(swell) * 0.65)
        g.scale(fromLeft ? 1 : -1, 1)
        g.rotate(Math.sin(swell * 0.81) * 0.012)
        g.drawImage(
          fleet,
          hull * boatWidth * 2,
          0,
          boatWidth * 2,
          200,
          -100,
          -68,
          boatWidth,
          100,
        )
        g.restore()
      }
    }
    frame(motionTime)
    // The initial visibility callback can fire before the clock has supplied
    // a scene. Start here so that a slow first paint never leaves a still lake.
    if (animated && firstPaint) wake()
    sheet.dataset.renderer = gpu ? 'shader' : 'ink'
  }

  /**
   * @param {number} target
   * @param {import('./solar').Sun|null} solar
   * @param {{depth:number, daylight:number, noon:Record<string,string>, colours:Record<string,string>, warm:Record<string,string>, night:Record<string,string>} | null} twilight
   */
  function update(target, solar, twilight = null) {
    dusk = twilight
    pose = solar
    draw(target)
  }
  function run(clock) {
    id = 0
    if (reduce.matches || !visible || document.hidden || !frame) return
    if (!last) last = clock
    if (clock - last > 39) {
      const elapsed = Math.min(120, clock - last)
      last = clock
      if (pose && !roosting(pose.altitude, pose.east))
        flightTime += elapsed / 1000
      motionTime +=
        elapsed * (0.29 + 0.53 * Math.max(0, 1 - (clock - epoch) / 5000))
      frame(motionTime, elapsed / 1000)
    }
    id = requestAnimationFrame(run)
  }
  function wake() {
    cancelAnimationFrame(id)
    last = 0
    id = requestAnimationFrame(run)
  }
  if (animated) {
    document.addEventListener('visibilitychange', wake)
    reduce.addEventListener('change', wake)
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting
        wake()
      })
      observer.observe(sheet)
    }
  }
  return {
    update,
    destroy() {
      cancelAnimationFrame(id)
      document.removeEventListener('visibilitychange', wake)
      reduce.removeEventListener('change', wake)
      sizing?.disconnect()
      observer?.disconnect()
      plates.clear()
      gpu?.dispose()
    },
  }
}
