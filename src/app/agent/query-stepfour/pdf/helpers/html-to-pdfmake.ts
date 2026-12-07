/**
 * Converts sanitized Quill-generated HTML into pdfmake content nodes.
 *
 * Call sanitizeHtml() first (wraps Angular's DomSanitizer) — this module
 * assumes the string it receives has already had scripts/on*-handlers/
 * javascript: URLs stripped. It does not re-sanitize.
 *
 * Handled: p, br, strong/b, em/i, u, s/strike, h1-h6, ul/ol (incl. nested,
 * incl. Quill's ql-indent-N classes), a[href], span (color/background from
 * inline style only), blockquote.
 *
 * NOT handled (falls back to plain text extraction): embedded images,
 * tables, code blocks, Quill's ql-align on individual runs (only block-level
 * ql-align-* is applied). If your Quill content actually uses these, they
 * will render as plain text without the original formatting rather than
 * throwing — flagging this rather than silently pretending full fidelity.
 */

const HEADING_SIZES: Record<string, number> = {
  H1: 14, H2: 11.5, H3: 10.5, H4: 10, H5: 9.5, H6: 9,
};

const NAMED_HTML_ENTITIES: Record<string, string> = {
  nbsp: ' ',
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  rsquo: '\u2019',
  lsquo: '\u2018',
  rdquo: '\u201D',
  ldquo: '\u201C',
  ndash: '\u2013',
  mdash: '\u2014',
  hellip: '\u2026',
  bull: '\u2022',
  copy: '\u00A9',
  reg: '\u00AE',
  trade: '\u2122',
  deg: '\u00B0',
};

/** Decodes numeric (&#34;, &#10;, &#8217;, &#xA0;) and common named HTML entities without evaluating HTML markup. */
export function decodeHtmlEntities(input: string | null | undefined, maxPasses = 2): string {
  if (!input) return '';
  let current = String(input);
  for (let pass = 0; pass < maxPasses; pass++) {
    const next = current
      .replace(/&#(\d+);/g, (match, dec) => {
        const code = Number(dec);
        if (!Number.isFinite(code) || code < 0 || code > 0x10ffff) return match;
        if (code === 160) return ' ';
        try { return String.fromCodePoint(code); } catch { return match; }
      })
      .replace(/&#x([0-9a-f]+);/gi, (match, hex) => {
        const code = parseInt(hex, 16);
        if (!Number.isFinite(code) || code < 0 || code > 0x10ffff) return match;
        if (code === 160) return ' ';
        try { return String.fromCodePoint(code); } catch { return match; }
      })
      .replace(/&([a-z]+);/gi, (match, name) => NAMED_HTML_ENTITIES[name.toLowerCase()] ?? match);
    if (next === current) break;
    current = next;
  }
  return current.replace(/\u00A0/g, ' ');
}

export function sanitizeQuillHtml(raw: string | null | undefined, sanitizerFn: (html: string) => string | null): string {
  if (!raw) return '';
  return sanitizerFn(raw) || '';
}

/**
 * Unified entry point for DaySchedule / Terms rich content in PDFs:
 * sanitizes actual HTML fragments before DOM parsing, while passing plain-text /
 * Markdown content straight to entity-decoded markdown rendering so Angular's
 * HTML serializer never turns ", \n, and ’ into literal &#34; / &#10; / &#8217;.
 */
export function richTextToPdfMake(
  raw: string | null | undefined,
  sanitizeHtmlFn?: (html: string) => string | null,
): any[] {
  const input = (raw || '').trim();
  if (!input) return [];

  if (looksLikeHtml(input)) {
    const sanitized = sanitizeHtmlFn ? (sanitizeHtmlFn(input) || '') : input;
    return sanitized ? htmlToPdfMake(sanitized) : [];
  }

  return markdownFallbackToPdfMake(input);
}

/** Extracts plain decoded text from either HTML fragments or entity-encoded plain text. */
export function richTextToPlainText(
  raw: string | null | undefined,
  sanitizeHtmlFn?: (html: string) => string | null,
): string {
  const input = (raw || '').trim();
  if (!input) return '';

  if (looksLikeHtml(input) && typeof DOMParser !== 'undefined') {
    const sanitized = sanitizeHtmlFn ? (sanitizeHtmlFn(input) || '') : input;
    const cleanHtml = sanitized
      .replace(/&nbsp;/gi, ' ')
      .replace(/&#160;/g, ' ')
      .replace(/&#xA0;/gi, ' ')
      .replace(/\u00A0/g, ' ');
    const doc = new DOMParser().parseFromString(cleanHtml, 'text/html');
    return decodeHtmlEntities(doc.body.textContent || '', 1).trim();
  }

  return decodeHtmlEntities(input, 2).trim();
}

export function htmlToPdfMake(html: string): any[] {
  if (!html || !html.trim()) return [];
  const cleanHtml = html
    .replace(/&nbsp;/gi, ' ')
    .replace(/&#160;/g, ' ')
    .replace(/&#xA0;/gi, ' ')
    .replace(/\u00A0/g, ' ');
  const doc = new DOMParser().parseFromString(cleanHtml, 'text/html');
  const out: any[] = [];
  Array.from(doc.body.childNodes).forEach(node => {
    const block = convertBlock(node);
    if (block) out.push(block);
  });
  return out.length ? out : [{ text: decodeHtmlEntities(doc.body.textContent || '', 1) }];
}

function convertBlock(node: ChildNode): any | null {
  if (node.nodeType === Node.TEXT_NODE) {
    const text = decodeHtmlEntities(node.textContent || '', 1);
    return text.trim() ? { text } : null;
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return null;

  const el = node as HTMLElement;
  const tag = el.tagName;
  const blockStyle = parseInlineStyle(el);

  switch (tag) {
    case 'P': {
      const runs = convertInline(el, undefined, blockStyle);
      if (!runs.length) return null;
      return { text: runs, margin: [0, 0, 0, 5], alignment: alignmentOf(el) };
    }
    case 'H1': case 'H2': case 'H3': case 'H4': case 'H5': case 'H6': {
      const runs = convertInline(el, undefined, blockStyle);
      if (!runs.length) return null;
      return { text: runs, fontSize: HEADING_SIZES[tag], bold: true, margin: [0, 6, 0, 5], alignment: alignmentOf(el) };
    }
    case 'BLOCKQUOTE': {
      const runs = convertInline(el, undefined, blockStyle);
      return { text: runs, italics: true, margin: [16, 4, 0, 4], color: '#64748b' };
    }
    case 'UL':
      return {
        ul: Array.from(el.children).map(li => convertListItem(li as HTMLElement, blockStyle)),
        margin: [0, 0, 0, 6],
      };
    case 'OL': {
      const items = Array.from(el.children);
      const isQuillBullet = items.some(li => li.getAttribute('data-list') === 'bullet');
      const mapped = items.map(li => convertListItem(li as HTMLElement, blockStyle));
      return isQuillBullet
        ? { ul: mapped, margin: [0, 0, 0, 6] }
        : { ol: mapped, margin: [0, 0, 0, 6] };
    }
    case 'DIV': {
      // Quill sometimes wraps blocks in plain <div> — recurse into children as separate blocks
      const children = Array.from(el.childNodes).map(convertBlock).filter(Boolean);
      return children.length ? { stack: children } : null;
    }
    default: {
      // Unknown block-level tag — treat its text content as a plain paragraph
      const runs = convertInline(el, undefined, blockStyle);
      return runs.length ? { text: runs, margin: [0, 0, 0, 4] } : null;
    }
  }
}

function convertListItem(li: HTMLElement, parentStyle: Record<string, any> = {}): any {
  const indentMatch = (li.className || '').match(/ql-indent-(\d+)/);
  const indent = indentMatch ? Number(indentMatch[1]) * 16 : 0;

  // Nested list inside this <li> (Quill nests the next ul/ol as a sibling
  // with a higher ql-indent, not literally inside <li> — but handle both
  // shapes defensively)
  const nestedList = li.querySelector(':scope > ul, :scope > ol');
  const runs = convertInline(li, nestedList || undefined, parentStyle);

  const item: any = { text: runs, margin: [indent, 0, 0, 4] };
  if (nestedList) {
    const nestedTag = nestedList.tagName;
    const nestedItems = Array.from(nestedList.children).map(c => convertListItem(c as HTMLElement, parentStyle));
    return { stack: [item, nestedTag === 'OL' ? { ol: nestedItems } : { ul: nestedItems }] };
  }
  return item;
}

function convertInline(el: HTMLElement, excludeNode?: Element, baseStyle: Record<string, any> = {}): any[] {
  const runs: any[] = [];
  el.childNodes.forEach(child => {
    if (excludeNode && child === excludeNode) return;
    appendInline(child, { ...baseStyle }, runs);
  });
  return runs;
}

function parseInlineStyle(el: HTMLElement): Record<string, any> {
  const style: Record<string, any> = {};
  const inlineStyle = el.getAttribute('style') || '';
  const colorMatch = inlineStyle.match(/(?:^|;)\s*color\s*:\s*([^;]+)/i);
  const bgMatch = inlineStyle.match(/(?:^|;)\s*background(?:-color)?\s*:\s*([^;]+)/i);
  if (colorMatch) style['color'] = normalizeCssColor(colorMatch[1].trim());
  if (bgMatch) {
    const bgHex = normalizeCssColor(bgMatch[1].trim());
    // Skip white backgrounds from rich-text paste so diagonal watermarks show cleanly through text
    if (bgHex.toLowerCase() !== '#ffffff' && bgHex.toLowerCase() !== 'white' && bgHex.toLowerCase() !== 'transparent') {
      style['background'] = bgHex;
    }
  }
  return style;
}

function appendInline(node: ChildNode, style: Record<string, any>, out: any[]): void {
  if (node.nodeType === Node.TEXT_NODE) {
    const text = decodeHtmlEntities(node.textContent, 1);
    if (text) out.push({ text, ...style });
    return;
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return;

  const el = node as HTMLElement;
  const tag = el.tagName;
  let nextStyle = { ...style };

  switch (tag) {
    case 'STRONG': case 'B': nextStyle = { ...nextStyle, bold: true }; break;
    case 'EM': case 'I': nextStyle = { ...nextStyle, italics: true }; break;
    case 'U': case 'A': case 'STRIKE': case 'S':
      if (tag === 'U') nextStyle = { ...nextStyle, decoration: 'underline' };
      if (tag === 'A') {
        const href = el.getAttribute('href') || '';
        const label = decodeHtmlEntities(el.textContent || href, 1);
        out.push({ text: label, link: href, color: '#2563eb', decoration: 'underline', ...style });
        return;
      }
      if (tag === 'S' || tag === 'STRIKE') nextStyle = { ...nextStyle, decoration: 'lineThrough' };
      break;
    case 'BR': out.push({ text: '\n', ...style }); return;
    case 'SPAN': {
      const inlineStyle = el.getAttribute('style') || '';
      const colorMatch = inlineStyle.match(/(?:^|;)\s*color\s*:\s*([^;]+)/i);
      const bgMatch = inlineStyle.match(/(?:^|;)\s*background(?:-color)?\s*:\s*([^;]+)/i);
      if (colorMatch) nextStyle['color'] = normalizeCssColor(colorMatch[1].trim());
      if (bgMatch) {
        const bgHex = normalizeCssColor(bgMatch[1].trim());
        if (bgHex.toLowerCase() !== '#ffffff' && bgHex.toLowerCase() !== 'white' && bgHex.toLowerCase() !== 'transparent') {
          nextStyle['background'] = bgHex;
        }
      }
      break;
    }
  }

  el.childNodes.forEach(child => appendInline(child, nextStyle, out));
}

function normalizeCssColor(input: string): string {
  const value = input.trim();
  if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value)) return value;
  const rgb = value.match(/rgba?\s*\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})/i);
  if (rgb) {
    const r = Number(rgb[1]) & 255;
    const g = Number(rgb[2]) & 255;
    const b = Number(rgb[3]) & 255;
    return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
  }
  return value;
}

/**
 * Some DaySchedule/Terms content in the wild isn't Quill HTML at all — it's
 * plain text with literal Markdown-style emphasis (`**bold**`) and `- `
 * bullet lines, sometimes wrapped in a stray pair of quote marks. Fed
 * through htmlToPdfMake() this has no `<tag>` for DOMParser to key off, so
 * it fell through to plain-text extraction and the `**`/`- ` markers were
 * dumped into the PDF verbatim instead of being rendered as formatting.
 *
 * This is a deliberately small, best-effort converter — only **bold**,
 * *italics*, and `- `/`• ` bullet lines — not a full Markdown parser. Call
 * it as the fallback when `looksLikeHtml()` is false; real Quill HTML
 * should always go through htmlToPdfMake() instead.
 */
export function markdownFallbackToPdfMake(raw: string): any[] {
  if (!raw || !raw.trim()) return [];

  // Decode any HTML entities (e.g. &#34;, &#10;, &#8217;) before splitting lines
  // or stripping the outer quote pair wrapped around imported text blocks.
  let text = decodeHtmlEntities(raw, 2).trim();
  if (!text) return [];
  const wrapped = text.match(/^["\u201C]([\s\S]*)["\u201D]$/);
  if (wrapped) text = wrapped[1].trim();

  const out: any[] = [];
  let paragraphLines: string[] = [];
  let bulletItems: any[] = [];

  const flushParagraph = () => {
    if (paragraphLines.length) {
      out.push({ text: parseInlineMarkdown(paragraphLines.join(' ')), margin: [0, 0, 0, 6] });
      paragraphLines = [];
    }
  };
  const flushBullets = () => {
    if (bulletItems.length) {
      out.push({ ul: bulletItems, margin: [0, 0, 0, 6] });
      bulletItems = [];
    }
  };

  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) { flushParagraph(); continue; }
    const bulletMatch = line.match(/^[-\u2022]\s+(.*)$/);
    if (bulletMatch) {
      flushParagraph();
      bulletItems.push({ text: parseInlineMarkdown(bulletMatch[1]) });
      continue;
    }
    flushBullets();
    paragraphLines.push(line);
  }
  flushParagraph();
  flushBullets();

  return out.length ? out : [{ text, margin: [0, 0, 0, 6] }];
}

function parseInlineMarkdown(text: string): any[] {
  const runs: any[] = [];
  const re = /\*\*([^*]+)\*\*|\*([^*]+)\*/g;
  let lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > lastIndex) runs.push({ text: text.slice(lastIndex, m.index) });
    if (m[1] !== undefined) runs.push({ text: m[1], bold: true });
    else if (m[2] !== undefined) runs.push({ text: m[2], italics: true });
    lastIndex = re.lastIndex;
  }
  if (lastIndex < text.length) runs.push({ text: text.slice(lastIndex) });
  return runs.length ? runs : [{ text }];
}

/** True when the string contains at least one real HTML tag — used to
 *  decide between htmlToPdfMake() (Quill HTML) and markdownFallbackToPdfMake()
 *  (plain text with Markdown-style emphasis) for a given content field. */
export function looksLikeHtml(value: string | null | undefined): boolean {
  return !!value && /<\/?[a-z][\s\S]*>/i.test(value);
}

function alignmentOf(el: HTMLElement): string | undefined {
  const cls = el.className || '';
  if (/ql-align-center/.test(cls)) return 'center';
  if (/ql-align-right/.test(cls)) return 'right';
  if (/ql-align-justify/.test(cls)) return 'justify';
  return undefined;
}