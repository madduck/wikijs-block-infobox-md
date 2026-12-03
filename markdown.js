import MarkdownIt from 'markdown-it/browser'

const md = new MarkdownIt({ html: false, breaks: true })
const linkProtocols = ['http:', 'https:', 'mailto:', 'tel:', 'ftp:']

// Resolve relative URLs against a web origin so only the URL's scheme affects this check.
md.validateLink = (href) => linkProtocols.includes(URL.parse(href, 'https://example.org/')?.protocol)

export function isExternalLink(url) {
  return (
    ['http:', 'https:'].includes(url?.protocol) && url.origin !== globalThis.location?.origin
  )
}

md.renderer.rules.link_open = (tokens, index, options, _env, renderer) => {
  const token = tokens[index]
  if (isExternalLink(URL.parse(token.attrGet('href'), globalThis.document?.baseURI))) {
    token.attrSet('class', 'is-external-link')
  }
  return renderer.renderToken(tokens, index, options)
}

export function isMarkdownLink(source) {
  if (!source.startsWith('[') || !source.endsWith(')')) {
    return false
  }
  const [inline] = md.parseInline(source, {})
  const outer = inline.children.filter(({ level }) => level === 0)
  return outer.length === 2 && outer[0].type === 'link_open' && outer[1].type === 'link_close'
}

// Only the parser's output goes to Lit's unsafeHTML. Raw HTML in the source is escaped.
export function renderMarkdown(source, inline = false) {
  return inline ? md.renderInline(source) : md.render(source)
}
