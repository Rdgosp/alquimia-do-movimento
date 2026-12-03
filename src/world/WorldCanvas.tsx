import { useEffect, useRef } from 'react'
import { controller } from '../continuity/controller'
import { VERT, FRAG } from './waveShader'
import type { WorldState } from './worldStates'

const UNIFORMS = ['uRes', 'uTime', 'uAmp', 'uFreq', 'uHarm', 'uChaos', 'uLen', 'uCx', 'uCy', 'uSpread', 'uLines', 'uWarm', 'uAcid', 'uRed', 'uDim', 'uBg', 'uSpeed', 'uPulse', 'uLens', 'uLensOnly'] as const

/** Camada 01/02 — atmosfera e energia. WebGL com fallback 2D e qualidade adaptativa. */
export function WorldCanvas() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current!
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: false })
    let quality = 1
    let ema = 16
    let slowFor = 0
    let lastSig = ''
    let timeAcc = 0
    let lastNow = performance.now()

    const dprCap = () => (controller.mobile ? 1 : 1.5)
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, dprCap()) * quality
      canvas.width = Math.max(2, Math.floor(window.innerWidth * dpr))
      canvas.height = Math.max(2, Math.floor(window.innerHeight * dpr))
      lastSig = ''
    }
    resize()
    window.addEventListener('resize', resize)

    if (!gl) {
      document.documentElement.classList.add('no-webgl')
      const ctx = canvas.getContext('2d')!
      const off = controller.onWorld((w, f) => draw2D(ctx, canvas, w, f.staticMode ? 0 : f.time))
      return () => {
        off()
        window.removeEventListener('resize', resize)
      }
    }

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!
      gl.shaderSource(s, src)
      gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader')
      return s
    }
    let prog: WebGLProgram
    try {
      prog = gl.createProgram()!
      gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT))
      gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG))
      gl.linkProgram(prog)
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) || 'link')
    } catch (e) {
      console.warn('[world] WebGL indisponível, usando fallback', e)
      document.documentElement.classList.add('no-webgl')
      return
    }
    gl.useProgram(prog)
    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, 'aPos')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    const U = Object.fromEntries(UNIFORMS.map((n) => [n, gl.getUniformLocation(prog, n)])) as Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null>

    let lost = false
    const onLost = (e: Event) => {
      e.preventDefault()
      lost = true
    }
    canvas.addEventListener('webglcontextlost', onLost)

    const off = controller.onWorld((w, f) => {
      if (lost) return
      const now = performance.now()
      const dt = now - lastNow
      lastNow = now
      // qualidade adaptativa: reduz resolução se o frame passar de ~24ms de forma consistente
      ema = ema * 0.94 + dt * 0.06
      if (ema > 24 && quality > 0.5) {
        slowFor += dt
        if (slowFor > 1200) {
          quality = Math.max(0.5, quality - 0.25)
          slowFor = 0
          resize()
        }
      } else slowFor = 0

      if (!f.staticMode) timeAcc += Math.min(dt, 50) / 1000
      const sig = f.staticMode ? JSON.stringify(w) + canvas.width : ''
      if (f.staticMode && sig === lastSig) return
      lastSig = sig

      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(U.uRes, canvas.width, canvas.height)
      gl.uniform1f(U.uTime, timeAcc)
      gl.uniform1f(U.uAmp, w.amp)
      gl.uniform1f(U.uFreq, w.freq)
      gl.uniform1f(U.uHarm, w.harm)
      gl.uniform1f(U.uChaos, w.chaos)
      gl.uniform1f(U.uLen, w.len)
      gl.uniform1f(U.uCx, w.cx)
      gl.uniform1f(U.uCy, w.cy)
      gl.uniform1f(U.uSpread, w.spread)
      gl.uniform1f(U.uLines, Math.round(w.lines))
      gl.uniform1f(U.uWarm, w.warm)
      gl.uniform1f(U.uAcid, w.acid)
      gl.uniform1f(U.uRed, w.red)
      gl.uniform1f(U.uDim, w.dim)
      gl.uniform1f(U.uBg, w.bg)
      gl.uniform1f(U.uSpeed, w.speed)
      gl.uniform1f(U.uPulse, w.pulse)
      gl.uniform4f(U.uLens, w.lensX, w.lensY, w.lensR, w.lensOn)
      gl.uniform1f(U.uLensOnly, w.lensOnly)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    })

    return () => {
      off()
      window.removeEventListener('resize', resize)
      canvas.removeEventListener('webglcontextlost', onLost)
      gl.deleteProgram(prog)
      gl.deleteBuffer(buf)
    }
  }, [])

  return <canvas ref={ref} className="world-canvas" aria-hidden="true" />
}

/** Fallback sem WebGL: os mesmos parâmetros desenhados em Canvas 2D, com menos fios. */
function draw2D(ctx: CanvasRenderingContext2D, c: HTMLCanvasElement, w: WorldState, time: number) {
  const W = c.width
  const H = c.height
  ctx.fillStyle = '#0D0D0D'
  ctx.fillRect(0, 0, W, H)
  const g = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.max(W, H) * 0.7)
  g.addColorStop(0, `rgba(16,35,38,${0.4 + w.bg * 0.6})`)
  g.addColorStop(1, 'rgba(13,13,13,1)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, W, H)
  const lines = Math.max(1, Math.round(w.lines / 2))
  const t = time * w.speed
  const xc = w.cx * W
  const half = (W / 2) * w.len
  for (let k = 0; k < lines; k++) {
    const o = k - (lines - 1) / 2
    ctx.beginPath()
    for (let x = xc - half; x <= xc + half; x += 6) {
      const nx = ((x - W / 2) / H) * 1
      let y = 0
      let f = w.freq
      let a = 1
      for (let i = 0; i < Math.min(5, Math.round(w.harm)); i++) {
        y += a * Math.sin(nx * f + t * (0.55 + 0.21 * i) + o * 0.42 * (i + 1))
        f *= 1.618
        a /= 1.618
      }
      const py = w.cy * H - (o * w.spread + y * w.amp) * H
      if (x === xc - half) ctx.moveTo(x, py)
      else ctx.lineTo(x, py)
    }
    ctx.strokeStyle = `rgba(${w.warm > 0.5 ? '196,151,61' : '232,224,208'},${0.7 * w.dim})`
    ctx.lineWidth = 1.5
    ctx.stroke()
  }
  if (w.lensOn > 0.1) {
    ctx.beginPath()
    ctx.arc(w.lensX * W, w.lensY * H, w.lensR * H, 0, Math.PI * 2)
    ctx.strokeStyle = 'rgba(196,151,61,0.9)'
    ctx.stroke()
  }
}
