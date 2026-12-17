import { CanvasTexture, SRGBColorSpace, type Texture } from 'three'

const cache = new Map<string, Texture>()

function canvasTexture(canvas: HTMLCanvasElement): CanvasTexture {
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 4
  texture.needsUpdate = true
  return texture
}

export function blobTexture(): Texture {
  const cached = cache.get('blob')
  if (cached) return cached
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 128
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvasTexture(canvas)
  const gradient = ctx.createRadialGradient(64, 64, 8, 64, 64, 62)
  gradient.addColorStop(0, 'rgba(30, 16, 48, 0.5)')
  gradient.addColorStop(1, 'rgba(30, 16, 48, 0)')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 128, 128)
  const texture = canvasTexture(canvas)
  cache.set('blob', texture)
  return texture
}

/** Soft felt with a few fibers. Drawn here so the app stays offline. */
export function feltTexture(fill: string, fiber: string): Texture {
  const key = `felt:${fill}:${fiber}`
  const cached = cache.get(key)
  if (cached) return cached
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 512
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvasTexture(canvas)
  ctx.fillStyle = fill
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.strokeStyle = fiber
  ctx.lineWidth = 2
  for (let i = 0; i < 80; i += 1) {
    const x = (i * 97) % 512
    const y = (i * 53) % 512
    ctx.globalAlpha = 0.18
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + 18, y + 10)
    ctx.stroke()
  }
  ctx.globalAlpha = 1
  const texture = canvasTexture(canvas)
  cache.set(key, texture)
  return texture
}

export function inkLabelTexture(
  text: string,
  ink: string,
  options?: { width?: number; height?: number; font?: string; stroke?: string },
): Texture {
  const width = options?.width ?? 256
  const height = options?.height ?? 128
  const font = options?.font ?? '700 84px system-ui, sans-serif'
  const stroke = options?.stroke ?? ''
  const key = `label:${text}:${ink}:${width}:${height}:${font}:${stroke}`
  const cached = cache.get(key)
  if (cached) return cached
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvasTexture(canvas)
  ctx.clearRect(0, 0, width, height)
  ctx.font = font
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const x = width / 2
  const y = height / 2 + height * 0.02
  if (stroke) {
    ctx.lineWidth = Math.max(8, height * 0.06)
    ctx.strokeStyle = stroke
    ctx.lineJoin = 'round'
    ctx.strokeText(text, x, y)
  }
  ctx.fillStyle = ink
  ctx.fillText(text, x, y)
  const texture = canvasTexture(canvas)
  cache.set(key, texture)
  return texture
}
