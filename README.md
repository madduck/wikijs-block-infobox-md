# Infobox (Markdown) for Wiki.js 3.x

Infobox (Markdown) uses the YAML format of the built-in Infobox. It puts each
value below its label, including within groups. It renders Markdown in labels,
group headings, and text values. The name above the box and the image caption
stay plain text.

## Build and install

Use Node.js 24 or later and npm. From this directory, run:

```sh
npm ci --include=dev
npm run build
```

Upload `dist/block-infobox-md.wkblock` under **Administration → Content Blocks →
Install Block**. The build bundles all dependencies into the file. The wiki does
not need npm or a copy of this project.

## Use the block

In the block picker, choose **Infobox (Markdown)**. Set **Name**, then edit the
block content. To change the width on wide screens, set **Width** to a CSS width
such as `24rem` or `40%`. If you leave it blank, the width is `320px`. On
screens up to `800px` wide, the infobox fills the content column.

Or add this to a Markdown page:

````markdown
::block-infobox-md{name="Montréal" width="24rem"}

```yaml
"**City**": "*Montréal*"
[Public transport](/transport):
  Metro: true
  Monorail: false
Website: [City website](https://example.org/)
Notes: |
  - Book tickets **in advance**.
  - Bring your `booking code`.
Languages: ["*French*", English]
```

::
````

Keep the YAML inside the code fence. If a label or value is a single Markdown
link, you can leave it unquoted. For other Markdown on one line, use quotes. For
a value with multiple lines, use `|` and indent the Markdown below it. Labels
and items in a YAML sequence use inline Markdown. Sequences stay
comma-separated. The YAML values `true` and `false` still show a tick and a
cross. Raw HTML displays as text. Write values directly instead of using YAML
aliases.

Run `npm test` to build the package and test Markdown rendering and the package
format. To release a new version, run `npm version` with the new version, then
build the package again.

The component is based on `blocks/block-infobox/component.js` from Wiki.js 3.x.
The build follows the standalone Date URL block. See [LICENSE](LICENSE).
