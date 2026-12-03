import { LitElement, html, css } from 'lit'
import { unsafeHTML } from 'lit/directives/unsafe-html.js'
import { load as parseYaml } from 'js-yaml/browser'
import { tagName } from './definition.js'
import { isExternalLink, renderMarkdown } from './markdown.js'
import { DarkMode } from './theme.js'

/**
 * Yes and no, drawn rather than spelled out.
 *
 * A column of "true"/"false" is read word by word; a tick and a cross are read at a glance, which is
 * what an infobox is for. Inline, because they are the same two pictures on every infobox there is,
 * and labelled, since the shape alone means nothing to a screen reader.
 */
const YES_SVG = html`
  <svg viewBox="0 0 24 24" width="18" height="18" role="img" aria-label="Yes" class="yes">
    <path fill="currentColor" d="M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
  </svg>
`

const NO_SVG = html`
  <svg viewBox="0 0 24 24" width="18" height="18" role="img" aria-label="No" class="no">
    <path
      fill="currentColor"
      d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
  </svg>
`

/**
 * What an author writes to mean "this value goes somewhere": a page, an email address, a number.
 *
 * The scheme has to be spelled out. A value that merely looks like a hostname is left alone, since
 * plenty of ordinary facts read that way — a file name, a version, a decimal — and there is no test
 * that tells `notes.txt` from `montreal.ca` without guessing.
 */
const SCHEME = /^(?:https?:\/\/|mailto:|tel:)/i

/**
 * The link a value stands for, if it is one.
 *
 * The whole value has to be the address; a sentence with a URL in it is prose, and picking the link
 * out of it is markdown's job, not this block's.
 *
 * @returns {{ href: string, label: string, isExternal: boolean } | null}
 */
function linkOf(text) {
  if (!SCHEME.test(text) || /\s/.test(text)) {
    return null
  }
  let url
  try {
    url = new URL(text)
  } catch {
    return null
  }
  /*
    Shown without its scheme. An infobox is a column of short facts read at a glance, and `https://`
    is the same four inches of boilerplate on every row of it — the address is the part that says
    where the row goes. The label comes off the text as typed rather than out of the parsed URL, which
    would put back a trailing slash the author did not write.
  */
  const label = text.replace(SCHEME, '')
  if (!label) {
    return null
  }
  return {
    href: url.href,
    label,
    isExternal: isExternalLink(url)
  }
}

/**
 * One value, as it is shown.
 *
 * A list reads as comma-separated items: "French, English" rather than a bullet list.
 */
function valueOf(value, inline = false) {
  if (typeof value === 'boolean') {
    return value ? YES_SVG : NO_SVG
  }
  if (Array.isArray(value)) {
    // Render each item separately so Markdown and boolean icons both work in a sequence.
    return value.map((entry, index) => html`${index > 0 ? ', ' : ''}${valueOf(entry, true)}`)
  }
  if (typeof value !== 'string') {
    return String(value)
  }
  const link = linkOf(value)
  if (!link) {
    return unsafeHTML(renderMarkdown(value, inline))
  }
  // -> No whitespace inside the anchor — hence the tags broken after their closing bracket, which is
  //    how the formatter keeps it out: a space beside the words is taken in by the underline on hover
  //    and pushes the external mark off the end of them
  return html`<a class="${link.isExternal ? 'is-external-link' : ''}" href="${link.href}"
    >${link.label}</a
  >`
}

function fieldOf(label, value) {
  return html`
    <div class="field">
      <dt>${unsafeHTML(renderMarkdown(label, true))}</dt>
      <dd>${valueOf(value)}</dd>
    </div>
  `
}

/**
 * Block Infobox
 */
export class BlockInfoboxMdElement extends LitElement {
  static get styles() {
    return css`
      /*
        Floated, so the article runs down its left and closes under it — the whole point of an
        infobox. The margin carries !important because the app resets the margin of everything in a
        page, and a rule in the page beats a :host rule however specific; a declaration marked
        important in a shadow tree is the one thing that outranks it. See block-index for the usual
        way round this, which does not work on a float: a float collapses no margins.
      */
      :host {
        display: block;
        float: right;
        clear: right;
        width: var(--infobox-width, 320px);
        max-width: 100%;
        margin: 4px 0 16px 24px !important;
        /*
          A layer of its own, above the article's own decoration. A positioned element paints over a
          float whichever way round the two are written, and the article has several (a heading with
          its anchor button, an admonition with its icon). The blocks that paint a box are laid out
          beside the float rather than under it (see "Beside a float" in _page-contents.scss), but
          anything that still reaches across belongs under the card: the box is sitting on the page.
        */
        position: relative;
        z-index: 1;
      }

      /* Use the full column width on narrow screens. */
      @media (max-width: 800px) {
        :host {
          float: none;
          width: auto;
          margin: 0 0 16px !important;
        }
      }

      .infobox {
        border: 1px solid var(--infobox-border);
        border-radius: 6px;
        background-color: var(--infobox-bg);
        font-size: 0.85em;
        line-height: 1.45;
        overflow: hidden;
      }

      .name {
        padding: 10px 12px;
        border-bottom: 1px solid var(--infobox-border);
        background-color: var(--infobox-head);
        font-size: 1.1em;
        font-weight: 600;
        text-align: center;
      }

      /* Leave space between the picture and the first label. */
      figure {
        margin: 0;
        padding: 12px;
        text-align: center;
      }

      img {
        display: block;
        width: 100%;
        height: auto;
        border-radius: 4px;
      }

      figcaption {
        padding-top: 6px;
        font-size: 0.9em;
        opacity: 0.75;
      }

      .facts,
      dd {
        margin: 0;
      }

      .facts > div:not(:last-child) {
        border-bottom: 1px solid var(--infobox-rule);
      }

      .field {
        padding: 7px 12px;
        overflow-wrap: anywhere;
      }

      dt {
        font-weight: 600;
      }

      .field > dd {
        margin-top: 2px;
      }

      dd > :first-child {
        margin-block-start: 0;
      }

      dd > :last-child {
        margin-block-end: 0;
      }

      dd pre {
        overflow: auto;
      }

      dd :is(ul, ol) {
        padding-inline-start: 1.5em;
      }

      .group > dt {
        padding: 7px 12px;
        background-image: linear-gradient(to bottom, var(--infobox-head-top), var(--infobox-head));
        overflow-wrap: anywhere;
        text-align: center;
      }

      /* Use a thicker line between a group and the next entry. */
      .facts > .group:not(:last-child) {
        border-bottom: 3px solid var(--infobox-border);
      }

      /*
        Links are drawn the way the page draws its links: the same colour token,
        the same medium weight, the same underline on hover. The rules are repeated here because a
        stylesheet in the page cannot reach into a shadow root — the custom properties it declares do
        reach in, which is what keeps the box in step with a re-themed site.
      */
      a {
        color: var(--content-link, var(--q-primary, #1976d2));
        font-weight: 500;
        text-decoration: none;
      }
      a:hover,
      a:focus-visible {
        text-decoration: underline;
        text-decoration-thickness: 1px;
        text-underline-offset: 2px;
      }

      /*
        A link that leaves the wiki says so — the same mark, from the same masked SVG, as a link in the
        text beside it. Masked rather than drawn, so it takes the link's own colour in either theme,
        and sized in em so it keeps its proportion to the words. See the LINKS section of
        css/_page-contents.scss.
      */
      a.is-external-link::after {
        content: '';
        display: inline-block;
        width: 0.8em;
        height: 0.8em;
        margin-left: 0.25em;
        background-color: currentColor;
        /* -> Subordinate to the words: a marker, not a second link */
        opacity: 0.7;
        mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M14 3v2h3.59l-9.83 9.83l1.41 1.41L19 6.41V10h2V3m-2 16H5V5h7V3H5c-1.11 0-2 .9-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7h-2z'/%3E%3C/svg%3E");
        mask-repeat: no-repeat;
        mask-size: contain;
        vertical-align: baseline;
      }

      .yes {
        color: var(--q-positive, #02c39a);
        vertical-align: -3px;
      }

      .no {
        color: var(--q-negative, #c10015);
        vertical-align: -3px;
      }

      .error {
        padding: 10px 12px;
        color: var(--q-negative, #c10015);
      }

      :host {
        --infobox-border: #d5d5d5;
        --infobox-bg: #f8f9fa;
        --infobox-head: #eaecf0;
        --infobox-head-top: #f7f8fa;
        --infobox-rule: #e3e5e8;
      }
      :host([dark]) {
        --infobox-border: rgba(255, 255, 255, 0.15);
        --infobox-bg: #161b22;
        --infobox-head: #1e232a;
        --infobox-head-top: #2b323c;
        --infobox-rule: rgba(255, 255, 255, 0.1);
      }
    `
  }

  static get properties() {
    return {
      /**
       * Heading at the top of the box
       * @type {string}
       */
      name: { type: String },

      /**
       * Path or URL of a picture
       * @type {string}
       */
      image: { type: String },

      /**
       * Caption under the picture
       * @type {string}
       */
      imageCaption: { type: String },

      width: { type: String },

      // Internal Properties
      _entries: { state: true },
      _error: { state: true }
    }
  }

  constructor() {
    super()
    this.name = ''
    this.image = ''
    this.imageCaption = ''
    this.width = ''
    this._entries = []
    this._error = ''
    // -> Puts `dark` on this element for the styles above to key off
    this._darkMode = new DarkMode(this)
  }

  /**
   * Hand the first line of the column back its place at the top.
   *
   * The content stylesheet drops the top margin of the first element in a page, because the space
   * above it belongs to the container. A floated infobox at the very top takes that reset with it and
   * leaves the heading behind it holding a full margin — so the heading, which is what a reader sees
   * as the start of the page, sits an inch below the box beside it. Passed on to whatever follows,
   * since that is the element the rule was written for.
   *
   * Two pixels rather than none: the box's own top margin and border sit in that space, and the two
   * together put the rule under a page title on the rule under the box's name — the line the eye
   * follows across from one to the other.
   */
  _alignWithTop() {
    if (this.previousElementSibling) {
      return
    }
    this.nextElementSibling?.style.setProperty('margin-top', '2px')
  }

  connectedCallback() {
    super.connectedCallback()
    this._alignWithTop()
    // The page renderer preserves the Markdown punctuation in a YAML code fence.
    const source = (this.querySelector('pre') ?? this).textContent ?? ''
    if (!source.trim()) {
      return
    }
    let parsed
    try {
      // Aliases can turn sequences into cycles or expand them when each item is rendered.
      parsed = parseYaml(source, { maxAliases: 0 })
    } catch (err) {
      // -> Naming the fence, because it is the answer nine times out of ten: markdown reads an
      //    indented line as structure of its own and hands this the text without the indentation
      this._error = `This infobox could not be read: ${err.reason ?? err.message}. Anything indented — a list, or a nested group — has to go inside a fenced code block.`
      return
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      this._error = 'An infobox is a list of "key: value" lines.'
      return
    }
    this._entries = Object.entries(parsed)
  }

  updated(changedProperties) {
    if (changedProperties.has('width')) {
      if (CSS.supports('width', this.width)) {
        this.style.setProperty('--infobox-width', this.width)
      } else {
        this.style.removeProperty('--infobox-width')
      }
    }
  }

  render() {
    const image = this.image && URL.parse(this.image, document.baseURI)
    return html`
      <aside class="infobox">
        <div class="name">${this.name}</div>
        ${image && ['http:', 'https:'].includes(image.protocol)
          ? html`
              <figure>
                <img src="${this.image}" alt="${this.imageCaption || this.name}" />
                ${this.imageCaption ? html`<figcaption>${this.imageCaption}</figcaption>` : null}
              </figure>
            `
          : null}
        ${this._error ? html`<div class="error">${this._error}</div>` : null}
        ${this._entries.length > 0
          ? html`
              <dl class="facts">
                ${this._entries.map(([label, value]) => {
                  if (value && typeof value === 'object' && !Array.isArray(value)) {
                    const fields = Object.entries(value)
                    return html`
                      <div class="group">
                        <dt>${unsafeHTML(renderMarkdown(label, true))}</dt>
                        <dd>
                          ${fields.length
                            ? html`<dl class="facts">
                                ${fields.map(([label, value]) => fieldOf(label, value))}
                              </dl>`
                            : null}
                        </dd>
                      </div>
                    `
                  }
                  return fieldOf(label, value)
                })}
              </dl>
            `
          : null}
      </aside>
    `
  }
}

window.customElements.define(tagName, BlockInfoboxMdElement)
