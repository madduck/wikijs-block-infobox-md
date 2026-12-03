import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { gunzipSync } from 'node:zlib'

const dist = new URL('../dist/', import.meta.url)

test('builds a Wiki.js v1 package with the Markdown infobox definition and module', async () => {
  const pkg = await readFile(new URL('block-infobox-md.wkblock', dist))
  const { version } = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'))
  assert.equal(pkg.subarray(0, 8).toString('ascii'), 'WKBLOCK\0')
  assert.equal(pkg.readUInt32BE(8), 1)

  const headerEnd = 16 + pkg.readUInt32BE(12)
  const header = JSON.parse(gunzipSync(pkg.subarray(16, headerEnd)))
  assert.equal(header.block, 'infobox-md')
  assert.equal(header.definition.block, header.block)
  assert.equal(header.definition.name, 'Infobox (Markdown)')
  assert.equal(header.definition.icon, 'info-popup')
  assert.equal(header.definition.version, version)
  assert.equal(header.definition.contentEditor, 'code')
  assert.match(header.definition.template, /^```yaml\n[\s\S]+\n```$/)
  assert.deepEqual(
    header.definition.props.map(({ name, type }) => [name, type]),
    [['name', 'string'], ['image', 'file'], ['imageCaption', 'string'], ['width', 'string']]
  )
  assert.equal(header.files.length, 1)

  const [file] = header.files
  const payload = pkg.subarray(headerEnd)
  const module = gunzipSync(payload)
  assert.equal(file.path, 'block-infobox-md.js')
  assert.equal(file.compressedSize, payload.length)
  assert.equal(file.size, module.length)
  assert.equal(file.sha256, createHash('sha256').update(module).digest('hex'))
})
