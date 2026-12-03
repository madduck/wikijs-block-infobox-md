import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'
import { nodeResolve } from '@rollup/plugin-node-resolve'
import terser from '@rollup/plugin-terser'
import { rollup } from 'rollup'
import { definition, tagName } from './definition.js'

const outputDir = new URL('./dist/', import.meta.url)
const { version } = JSON.parse(await readFile(new URL('./package.json', import.meta.url), 'utf8'))
const bundle = await rollup({
  input: fileURLToPath(new URL('./component.js', import.meta.url)),
  plugins: [nodeResolve({ browser: true }), terser()]
})

let chunk
try {
  const { output } = await bundle.generate({ format: 'es' })
  chunk = output[0]
  if (
    output.length !== 1 ||
    chunk.type !== 'chunk' ||
    chunk.imports.length ||
    chunk.dynamicImports.length
  ) {
    throw new Error('The block must build as one JavaScript module with no external imports.')
  }
} finally {
  await bundle.close()
}

const bytes = Buffer.from(chunk.code)
const payload = gzipSync(bytes, { level: 9 })
const header = gzipSync(
  Buffer.from(
    JSON.stringify({
      block: definition.block,
      definition: { ...definition, version },
      packagedAt: new Date().toISOString(),
      files: [
        {
          path: `${tagName}.js`,
          size: bytes.length,
          compressedSize: payload.length,
          sha256: createHash('sha256').update(bytes).digest('hex')
        }
      ]
    })
  ),
  { level: 9 }
)

// Wiki.js .wkblock v1: preamble, compressed JSON header, compressed module.
const preamble = Buffer.alloc(16)
preamble.write('WKBLOCK\0', 'ascii')
preamble.writeUInt32BE(1, 8)
preamble.writeUInt32BE(header.length, 12)
await mkdir(outputDir, { recursive: true })
const output = new URL(`${tagName}.wkblock`, outputDir)
await writeFile(output, Buffer.concat([preamble, header, payload]))
console.log(`Built ${fileURLToPath(output)}`)
