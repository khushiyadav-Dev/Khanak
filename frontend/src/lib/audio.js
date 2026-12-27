/** Small browser audio helpers: record 2 s -> decode -> 16-bit mono WAV. */

export async function blobToWav(blob, targetRate = 22050) {
  const Ctx = window.AudioContext || window.webkitAudioContext
  const ctx = new Ctx()
  let audio
  try {
    audio = await ctx.decodeAudioData(await blob.arrayBuffer())
  } finally {
    await ctx.close()
  }

  const src = audio.getChannelData(0)
  const ratio = audio.sampleRate / targetRate
  const outLen = Math.floor(src.length / ratio)
  const out = new Float32Array(outLen)
  for (let i = 0; i < outLen; i++) out[i] = src[Math.floor(i * ratio)]

  const buffer = new ArrayBuffer(44 + outLen * 2)
  const view = new DataView(buffer)
  const writeStr = (offset, s) => { for (let i = 0; i < s.length; i++) view.setUint8(offset + i, s.charCodeAt(i)) }

  writeStr(0, 'RIFF')
  view.setUint32(4, 36 + outLen * 2, true)
  writeStr(8, 'WAVE')
  writeStr(12, 'fmt ')
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)       // PCM
  view.setUint16(22, 1, true)       // mono
  view.setUint32(24, targetRate, true)
  view.setUint32(28, targetRate * 2, true)
  view.setUint16(32, 2, true)
  view.setUint16(34, 16, true)
  writeStr(36, 'data')
  view.setUint32(40, outLen * 2, true)

  let o = 44
  for (let i = 0; i < outLen; i++) {
    const s = Math.max(-1, Math.min(1, out[i]))
    view.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true)
    o += 2
  }
  return new Blob([buffer], { type: 'audio/wav' })
}

/** Record for `seconds` from the microphone and resolve with a Blob. */
export function recordFor(seconds = 2) {
  return new Promise(async (resolve, reject) => {
    if (!navigator.mediaDevices?.getUserMedia) {
      reject(new Error('Microphone is not available in this browser'))
      return
    }
    let stream
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    } catch {
      reject(new Error('Microphone permission was denied'))
      return
    }
    const chunks = []
    const rec = new MediaRecorder(stream)
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data)
    rec.onstop = () => {
      stream.getTracks().forEach((t) => t.stop())
      resolve(new Blob(chunks, { type: rec.mimeType || 'audio/webm' }))
    }
    rec.start()
    setTimeout(() => rec.stop(), seconds * 1000)
  })
}
