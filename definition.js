export const definition = {
  block: 'infobox-md',
  name: 'Infobox (Markdown)',
  description: 'Shows a summary box with Markdown labels and values.',
  icon: 'activity-feed',
  template: `\`\`\`yaml
"**City**": "*Montréal*"
"[Public transport](/transport)":
  Metro: true
  Monorail: false
Website: "[City website](https://example.org/)"
\`\`\``,
  contentEditor: 'code',
  props: [
    {
      name: 'name',
      type: 'string',
      label: 'Name',
      hint: 'Heading at the top of the box.',
      required: true
    },
    {
      name: 'image',
      type: 'file',
      accept: 'image/*',
      label: 'Image URL',
      hint: 'Path or URL of a picture to show under the heading.'
    },
    {
      name: 'imageCaption',
      type: 'string',
      label: 'Image Caption',
      hint: 'Shown under the picture.'
    }
  ]
}

export const tagName = `block-${definition.block}`
