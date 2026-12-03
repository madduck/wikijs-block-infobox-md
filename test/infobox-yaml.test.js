import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parseInfoboxYaml } from '../infobox-yaml.js'
import { renderMarkdown } from '../markdown.js'

test('reads and renders an unquoted Markdown link as a value', () => {
  const { label } = parseInfoboxYaml('label: [contents](/as/link)')
  assert.equal(renderMarkdown(label), '<p><a href="/as/link">contents</a></p>\n')
})

test('reads unquoted links as group headings, field labels and values', () => {
  assert.deepEqual(parseInfoboxYaml(`
[Transport](https://example.org/):
  [Route: A](/routes): [Guide](/guide(v2) "Title: A # B") # YAML comment
  Open: true
`), {
    '[Transport](https://example.org/)': {
      '[Route: A](/routes)': '[Guide](/guide(v2) "Title: A # B")',
      Open: true
    }
  })
})

test('keeps YAML lists, quoted links and multiline values unchanged', () => {
  assert.deepEqual(parseInfoboxYaml(`
Plain: [English, French]
Quoted: "[Guide](/guide)"
Folded: >
  [Guide](/guide)
Notes: |
  [Example](/guide): [Text](/text)
  Use the guide.
Website: [Guide](/guide)
`.replaceAll('\n', '\r\n')), {
    Plain: ['English', 'French'],
    Quoted: '[Guide](/guide)',
    Folded: '[Guide](/guide)\n',
    Notes: '[Example](/guide): [Text](/text)\nUse the guide.\n',
    Website: '[Guide](/guide)'
  })
})

test('still rejects malformed YAML and YAML aliases', () => {
  assert.throws(() => parseInfoboxYaml('Broken: [One] (/not-a-link)'), { name: 'YAMLException' })
  assert.throws(() => parseInfoboxYaml('Link: [Guide](/guide)\nBase: &base true\nCopy: *base'), /maxAliases/)
})
