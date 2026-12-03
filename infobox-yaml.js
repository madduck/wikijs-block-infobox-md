import { dump, load, YAMLException } from 'js-yaml/browser'
import { isMarkdownLink } from './markdown.js'

function quoteLinkAt(line, start, delimiter) {
  if (line[start] !== '[') {
    return
  }
  const rest = line.slice(start)
  for (const { index } of rest.matchAll(delimiter)) {
    const link = rest.slice(0, index).trimEnd()
    if (isMarkdownLink(link)) {
      const quoted = dump(link, { forceQuotes: true, lineWidth: -1 }).trimEnd()
      return `${line.slice(0, start)}${quoted}${rest.slice(link.length)}`
    }
  }
}

export function parseInfoboxYaml(source) {
  let lines
  for (;;) {
    try {
      // Aliases can turn sequences into cycles or expand them when each item is rendered.
      return load(source, { maxAliases: 0 })
    } catch (error) {
      if (!(error instanceof YAMLException) || !error.mark) {
        throw error
      }
      // Let valid YAML pass untouched. Repair only the failing line so text in block scalars
      // or multiline quotes does not get rewritten just because it looks like a field.
      lines ??= source.split(/(\r\n?|\n)/)
      const lineIndex = error.mark.line * 2
      const line = lines[lineIndex] ?? ''
      let quoted = quoteLinkAt(line, line.search(/\S/), /:(?=[ \t]|$)/g)
      for (const { 0: separator, index } of line.matchAll(/:[ \t]+/g)) {
        if (quoted) {
          break
        }
        // A value ends at a YAML comment or the end of the line.
        quoted = quoteLinkAt(line, index + separator.length, /[ \t]+#|$/g)
      }
      if (!quoted) {
        throw error
      }
      lines[lineIndex] = quoted
      source = lines.join('')
    }
  }
}
