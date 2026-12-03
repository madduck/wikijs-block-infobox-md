import assert from 'node:assert/strict'
import { test } from 'node:test'
import { renderMarkdown } from '../markdown.js'

test('renders inline Markdown in labels and sequence items without a paragraph', () => {
  assert.equal(
    renderMarkdown('**[Guide](/guides)** and `code`', true),
    '<strong><a href="/guides">Guide</a></strong> and <code>code</code>'
  )
})

test('renders block Markdown in text values', () => {
  assert.equal(
    renderMarkdown('First *paragraph*.\n\n- One\n- `Two`'),
    '<p>First <em>paragraph</em>.</p>\n<ul>\n<li>One</li>\n<li><code>Two</code></li>\n</ul>\n'
  )
})

test('marks external web links but not telephone links', () => {
  assert.equal(
    renderMarkdown('[Web](https://example.org/) and [Phone](tel:+123456789)', true),
    '<a href="https://example.org/" class="is-external-link">Web</a> and <a href="tel:+123456789">Phone</a>'
  )
})

test('escapes raw HTML in both inline and block Markdown', () => {
  const source = '<img src=x onerror=alert(1)> **Text**'
  const expected = '&lt;img src=x onerror=alert(1)&gt; <strong>Text</strong>'
  assert.equal(renderMarkdown(source, true), expected)
  assert.equal(renderMarkdown(source), `<p>${expected}</p>\n`)
})

test('does not render links or images with disallowed URL schemes', () => {
  assert.doesNotMatch(renderMarkdown('[Open](javascript&#58;alert%281%29)'), /<a\b/)
  assert.doesNotMatch(renderMarkdown('![Example](data:image/gif;base64,AAAA)'), /<img\b/)
})
