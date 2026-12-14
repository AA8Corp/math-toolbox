import { CanvasTexture, SRGBColorSpace, type Texture } from 'three'

const labels = new Map<string, Texture>()
let sharedBlob: Texture | null = null
let sharedGrain: Texture | null = null

function canvasTexture(canvas: HTMLCanvasElement): CanvasTexture {
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 4
  texture.needsUpdate = true
  return texture
}

export function blockLabelTexture(denominator: number, ink: string): Texture {
  const key = `${denominator}:${ink}`
  const cached = labels.get(key)
  if (cached) return cached
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 128
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvasTexture(canvas)
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  ctx.fillStyle = ink
  ctx.font = '700 84px system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(denominator === 1 ? '1' : `1/${denominator}`, 128, 68)
  const texture = canvasTexture(canvas)
  labels.set(key, texture)
  return texture
}

export function blobTexture(): Texture {
  if (sharedBlob) return sharedBlob
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 128
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvasTexture(canvas)
  const gradient = ctx.createRadialGradient(64, 64, 8, 64, 64, 62)
  gradient.addColorStop(0, 'rgba(49, 22, 78, 0.42)')
  gradient.addColorStop(1, 'rgba(49, 22, 78, 0)')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 128, 128)
  sharedBlob = canvasTexture(canvas)
  return sharedBlob
}

export function tableGrainTexture(): Texture {
  if (sharedGrain) return sharedGrain
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 560
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvasTexture(canvas)
  ctx.fillStyle = '#f7f4ff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.strokeStyle = 'rgba(109, 40, 217, 0.09)'
  ctx.lineWidth = 2
  for (let x = 40; x < canvas.width; x += 48) {
    ctx.beginPath()
    ctx.moveTo(x, 24)
    ctx.lineTo(x, canvas.height - 24)
    ctx.stroke()
  }
  for (let y = 28; y < canvas.height; y += 48) {
    ctx.beginPath()
    ctx.moveTo(24, y)
    ctx.lineTo(canvas.width - 24, y)
    ctx.stroke()
  }
  ctx.strokeStyle = 'rgba(109, 40, 217, 0.18)'
  ctx.lineWidth = 6
  ctx.strokeRect(18, 18, canvas.width - 36, canvas.height - 36)
  sharedGrain = canvasTexture(canvas)
  return sharedGrain
}
