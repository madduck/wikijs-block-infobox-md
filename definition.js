export const definition = {
  block: 'infobox-md',
  name: 'Infobox (Markdown)',
  description: 'Shows a summary box with Markdown labels and values.',
  icon: 'info-popup',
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
    },
    {
      name: 'width',
      type: 'string',
      label: 'Width',
      hint: 'Width on wide screens, for example 24rem or 40%. The default is 320px.'
    }
  ]
}

export const tagName = `block-${definition.block}`
