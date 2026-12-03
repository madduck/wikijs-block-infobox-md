# Infobox (Markdown) block

- Build one uploadable Wiki.js 3.x `.wkblock`. Keep the npm project private.
- Build without a Wiki.js checkout. Keep bundled libraries and tools in
  `devDependencies`.
- Keep the block key `infobox-md` and the tag `<block-infobox-md>`. Keep the
  built-in infobox's YAML format and rendering of booleans and groups.
- Keep raw HTML off in the Markdown parser. Never insert an author's source as
  HTML.
- Run `npm ci --include=dev` and `npm run build` to produce
  `dist/block-infobox-md.wkblock`. Run `npm test` to check the package format
  and Markdown rendering. Keep the installation and usage steps in `README.md`.
