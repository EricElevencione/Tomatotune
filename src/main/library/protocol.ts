import { app, protocol } from 'electron'
import * as fs from 'node:fs'
import { Readable } from 'node:stream'
import path from 'node:path'

const MIME_BY_EXT: Record<string, string> = {
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.flac': 'audio/flac',
  '.m4a': 'audio/mp4',
  '.mp4': 'audio/mp4',
  '.ogg': 'audio/ogg'
}

async function detectAudioMimeType(filePath: string): Promise<string | null> {
  const ext = path.extname(filePath).toLowerCase()
  if (ext && MIME_BY_EXT[ext]) {
    return MIME_BY_EXT[ext]
  }

  const handle = await fs.promises.open(filePath, 'r')
  try {
    const buf = Buffer.alloc(12)
    const { bytesRead } = await handle.read(buf, 0, 12, 0)
    if (bytesRead >= 3 && buf.toString('ascii', 0, 3) === 'ID3') return 'audio/mpeg'
    if (bytesRead >= 2 && buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0) return 'audio/mpeg'
    if (bytesRead >= 4 && buf.toString('ascii', 0, 4) === 'fLaC') return 'audio/flac'
    if (bytesRead >= 4 && buf.toString('ascii', 0, 4) === 'OggS') return 'audio/ogg'
    if (
      bytesRead >= 12 &&
      buf.toString('ascii', 0, 4) === 'RIFF' &&
      buf.toString('ascii', 8, 12) === 'WAVE'
    ) {
      return 'audio/wav'
    }
    if (bytesRead >= 8 && buf.toString('ascii', 4, 8) === 'ftyp') return 'audio/mp4'
    return null
  } finally {
    await handle.close()
  }
}

export function registerTomatuneScheme(): void {
  protocol.registerSchemesAsPrivileged([
    {
      scheme: 'tomatune',
      privileges: {
        standard: true,
        secure: true,
        supportFetchAPI: true,
        stream: true
      }
    }
  ])
}

export function registerTomatuneProtocolHandler(): void {
  app.whenReady().then(() => {
    // Serve library audio files with HTTP byte-range support so <audio> seeking works
    protocol.handle('tomatune', async (request) => {
      const url = new URL(request.url)

      const pathname = url.pathname

      let fileName: string

      try {
        fileName = decodeURIComponent(pathname.slice(1))
      } catch {
        return new Response('Invalid filename', { status: 400 })
      }

      if (
        fileName === '' ||
        path.basename(fileName) !== fileName ||
        fileName === '.' ||
        fileName === '..'
      ) {
        return new Response('Invalid filename', { status: 400 })
      }

      const libraryPath = path.join(app.getPath('userData'), 'library')
      const filePath = path.join(libraryPath, fileName)

      let stat: fs.Stats
      try {
        stat = await fs.promises.stat(filePath)
        if (!stat.isFile()) {
          return new Response('Not found', { status: 404 })
        }
      } catch {
        return new Response('Not found', { status: 404 })
      }

      const fileSize = stat.size
      const mimeType = await detectAudioMimeType(filePath)
      const baseHeaders: Record<string, string> = {
        'Accept-Ranges': 'bytes'
      }
      if (mimeType) {
        baseHeaders['Content-Type'] = mimeType
      }

      const rangeHeader = request.headers.get('range')
      if (rangeHeader) {
        const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader.trim())
        if (!match) {
          return new Response('Invalid range', {
            status: 416,
            headers: { 'Content-Range': `bytes */${fileSize}` }
          })
        }

        const [, startStr, endStr] = match
        let start: number
        let end: number

        if (startStr !== '' && endStr !== '') {
          start = Number(startStr)
          end = Math.min(Number(endStr), fileSize - 1)
        } else if (startStr !== '') {
          start = Number(startStr)
          end = fileSize - 1
        } else if (endStr !== '') {
          start = Math.max(0, fileSize - Number(endStr))
          end = fileSize - 1
        } else {
          return new Response('Invalid range', {
            status: 416,
            headers: { 'Content-Range': `bytes */${fileSize}` }
          })
        }

        if (Number.isNaN(start) || Number.isNaN(end) || start > end || start >= fileSize) {
          return new Response('Range not satisfiable', {
            status: 416,
            headers: { 'Content-Range': `bytes */${fileSize}` }
          })
        }

        const stream = Readable.toWeb(
          fs.createReadStream(filePath, { start, end })
        ) as ReadableStream
        return new Response(stream, {
          status: 206,
          headers: {
            ...baseHeaders,
            'Content-Range': `bytes ${start}-${end}/${fileSize}`,
            'Content-Length': String(end - start + 1)
          }
        })
      }

      const stream = Readable.toWeb(fs.createReadStream(filePath)) as ReadableStream
      return new Response(stream, {
        status: 200,
        headers: {
          ...baseHeaders,
          'Content-Length': String(fileSize)
        }
      })
    })
  })
}
