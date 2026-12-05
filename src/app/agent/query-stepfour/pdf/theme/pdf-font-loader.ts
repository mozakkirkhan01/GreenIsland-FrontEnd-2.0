export interface PdfFontDefinition {
  id: string;
  label: string;
  cssFallback: string;
  kind: 'builtin-vfs' | 'standard-helvetica' | 'standard-times' | 'ttf-assets';
  assets?: {
    normal: string;
    bold?: string;
    italics?: string;
    bolditalics?: string;
  };
}

/**
 * Curated 16-font catalog shown in the PDF Builder Master Font Family picker
 * and supported at runtime in both browser CSS previews and pdfmake VFS generation.
 */
export const PDF_FONT_FAMILIES: PdfFontDefinition[] = [
  {
    id: 'DejaVu Sans',
    label: 'DejaVu Sans',
    cssFallback: "'DejaVu Sans', Verdana, Geneva, sans-serif",
    kind: 'ttf-assets',
    assets: {
      normal: 'assets/pdf-fonts/dejavu/DejaVuSans.ttf',
      bold: 'assets/pdf-fonts/dejavu/DejaVuSans-Bold.ttf',
      italics: 'assets/pdf-fonts/dejavu/DejaVuSans-Oblique.ttf',
      bolditalics: 'assets/pdf-fonts/dejavu/DejaVuSans-BoldOblique.ttf',
    },
  },
  {
    id: 'DejaVu Serif',
    label: 'DejaVu Serif',
    cssFallback: "'DejaVu Serif', Georgia, serif",
    kind: 'ttf-assets',
    assets: {
      normal: 'assets/pdf-fonts/dejavu/DejaVuSerif.ttf',
      bold: 'assets/pdf-fonts/dejavu/DejaVuSerif-Bold.ttf',
      italics: 'assets/pdf-fonts/dejavu/DejaVuSerif-Italic.ttf',
      bolditalics: 'assets/pdf-fonts/dejavu/DejaVuSerif-BoldItalic.ttf',
    },
  },
  {
    id: 'Helvetica',
    label: 'Helvetica',
    cssFallback: 'Helvetica, Arial, sans-serif',
    kind: 'standard-helvetica',
  },
  {
    id: 'Times-Roman',
    label: 'Times-Roman',
    cssFallback: "'Times New Roman', Times, serif",
    kind: 'standard-times',
  },
  {
    id: 'Inter',
    label: 'Inter',
    cssFallback: "Inter, 'Segoe UI', system-ui, sans-serif",
    kind: 'ttf-assets',
    assets: {
      normal: 'assets/pdf-fonts/inter/regular.ttf',
      bold: 'assets/pdf-fonts/inter/bold.ttf',
      italics: 'assets/pdf-fonts/inter/italic.ttf',
      bolditalics: 'assets/pdf-fonts/inter/bolditalic.ttf',
    },
  },
  {
    id: 'Montserrat',
    label: 'Montserrat',
    cssFallback: "Montserrat, 'Trebuchet MS', Arial, sans-serif",
    kind: 'ttf-assets',
    assets: {
      normal: 'assets/pdf-fonts/montserrat/regular.ttf',
      bold: 'assets/pdf-fonts/montserrat/bold.ttf',
      italics: 'assets/pdf-fonts/montserrat/italic.ttf',
      bolditalics: 'assets/pdf-fonts/montserrat/bolditalic.ttf',
    },
  },
  {
    id: 'Averia Serif Libre',
    label: 'Averia Serif Libre',
    cssFallback: "'Averia Serif Libre', Georgia, serif",
    kind: 'ttf-assets',
    assets: {
      normal: 'assets/pdf-fonts/averia-serif-libre/regular.ttf',
      bold: 'assets/pdf-fonts/averia-serif-libre/bold.ttf',
      italics: 'assets/pdf-fonts/averia-serif-libre/italic.ttf',
      bolditalics: 'assets/pdf-fonts/averia-serif-libre/bolditalic.ttf',
    },
  },
  {
    id: 'Podkova',
    label: 'Podkova',
    cssFallback: "Podkova, Rockwell, 'Courier New', serif",
    kind: 'ttf-assets',
    assets: {
      normal: 'assets/pdf-fonts/podkova/regular.ttf',
      bold: 'assets/pdf-fonts/podkova/bold.ttf',
    },
  },
  {
    id: 'Noto Sans',
    label: 'Noto Sans',
    cssFallback: "'Noto Sans', 'Segoe UI', sans-serif",
    kind: 'ttf-assets',
    assets: {
      normal: 'assets/pdf-fonts/noto-sans/regular.ttf',
      bold: 'assets/pdf-fonts/noto-sans/bold.ttf',
      italics: 'assets/pdf-fonts/noto-sans/italic.ttf',
      bolditalics: 'assets/pdf-fonts/noto-sans/bolditalic.ttf',
    },
  },
  {
    id: 'Roboto',
    label: 'Roboto',
    cssFallback: 'Roboto, Arial, sans-serif',
    kind: 'builtin-vfs',
  },
  {
    id: 'Playfair Display',
    label: 'Playfair Display',
    cssFallback: "'Playfair Display', Georgia, serif",
    kind: 'ttf-assets',
    assets: {
      normal: 'assets/pdf-fonts/playfair-display/regular.ttf',
      bold: 'assets/pdf-fonts/playfair-display/bold.ttf',
      italics: 'assets/pdf-fonts/playfair-display/italic.ttf',
      bolditalics: 'assets/pdf-fonts/playfair-display/bolditalic.ttf',
    },
  },
  {
    id: 'Cormorant Garamond',
    label: 'Cormorant Garamond',
    cssFallback: "'Cormorant Garamond', Garamond, Georgia, serif",
    kind: 'ttf-assets',
    assets: {
      normal: 'assets/pdf-fonts/cormorant-garamond/regular.ttf',
      bold: 'assets/pdf-fonts/cormorant-garamond/bold.ttf',
      italics: 'assets/pdf-fonts/cormorant-garamond/italic.ttf',
      bolditalics: 'assets/pdf-fonts/cormorant-garamond/bolditalic.ttf',
    },
  },
  {
    id: 'Jost',
    label: 'Jost',
    cssFallback: "Jost, Futura, 'Century Gothic', sans-serif",
    kind: 'ttf-assets',
    assets: {
      normal: 'assets/pdf-fonts/jost/regular.ttf',
      bold: 'assets/pdf-fonts/jost/bold.ttf',
      italics: 'assets/pdf-fonts/jost/italic.ttf',
      bolditalics: 'assets/pdf-fonts/jost/bolditalic.ttf',
    },
  },
  {
    id: 'Outfit',
    label: 'Outfit',
    cssFallback: "Outfit, 'Segoe UI', Arial, sans-serif",
    kind: 'ttf-assets',
    assets: {
      normal: 'assets/pdf-fonts/outfit/regular.ttf',
      bold: 'assets/pdf-fonts/outfit/bold.ttf',
    },
  },
  {
    id: 'Lora',
    label: 'Lora',
    cssFallback: "Lora, Georgia, serif",
    kind: 'ttf-assets',
    assets: {
      normal: 'assets/pdf-fonts/lora/regular.ttf',
      bold: 'assets/pdf-fonts/lora/bold.ttf',
      italics: 'assets/pdf-fonts/lora/italic.ttf',
      bolditalics: 'assets/pdf-fonts/lora/bolditalic.ttf',
    },
  },
  {
    id: 'Noto Sans SC',
    label: 'Noto Sans SC',
    cssFallback: "'Noto Sans SC', 'Microsoft YaHei', Arial, sans-serif",
    kind: 'ttf-assets',
    assets: {
      normal: 'assets/pdf-fonts/noto-sans-sc/regular.ttf',
      bold: 'assets/pdf-fonts/noto-sans-sc/bold.ttf',
    },
  },
];

const registeredPdfFonts = new Set<string>(['Roboto']);
const ttfBase64Cache = new Map<string, string>();
let cssFontsInjected = false;

export function getPdfFontDefinition(fontId?: string | null): PdfFontDefinition {
  const clean = (fontId || '').trim();
  return PDF_FONT_FAMILIES.find(f => f.id === clean)
    ?? PDF_FONT_FAMILIES.find(f => f.id === 'Roboto')!;
}

/**
 * Registers @font-face rules for all locally stored assets/pdf-fonts/* TTF files
 * so Admin Font Family dropdown items and A4 preview cards render their real typeface.
 */
export function ensureCssPreviewFontsLoaded(): void {
  if (cssFontsInjected || typeof document === 'undefined') return;
  cssFontsInjected = true;

  const rules: string[] = [];
  for (const font of PDF_FONT_FAMILIES) {
    if (font.kind !== 'ttf-assets' || !font.assets) continue;
    const face = (url: string, weight: number, style: string) =>
      `@font-face { font-family: '${font.id}'; src: url('${url}') format('truetype'); font-weight: ${weight}; font-style: ${style}; font-display: swap; }`;
    if (font.assets.normal) rules.push(face(font.assets.normal, 400, 'normal'));
    if (font.assets.bold) rules.push(face(font.assets.bold, 700, 'normal'));
    if (font.assets.italics) rules.push(face(font.assets.italics, 400, 'italic'));
    if (font.assets.bolditalics) rules.push(face(font.assets.bolditalics, 700, 'italic'));
  }

  if (!rules.length) return;
  const styleEl = document.createElement('style');
  styleEl.setAttribute('data-pdf-builder-fonts', 'true');
  styleEl.textContent = rules.join('\n');
  document.head.appendChild(styleEl);
}

async function fetchAssetAsBase64(assetPath: string): Promise<string | null> {
  if (ttfBase64Cache.has(assetPath)) return ttfBase64Cache.get(assetPath)!;
  try {
    const res = await fetch(assetPath);
    if (!res.ok) return null;
    const buffer = await res.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    const chunks: string[] = [];
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      chunks.push(String.fromCharCode(...bytes.subarray(i, i + chunkSize)));
    }
    const b64 = btoa(chunks.join(''));
    ttfBase64Cache.set(assetPath, b64);
    return b64;
  } catch {
    return null;
  }
}

/**
 * Ensures the requested font family is registered on pdfMake before creating a PDF.
 * Returns the resolved font family name safe to assign to `defaultStyle.font`.
 */
export async function ensurePdfMakeFont(pdfMakeInstance: any, fontId?: string | null): Promise<string> {
  const def = getPdfFontDefinition(fontId);
  if (registeredPdfFonts.has(def.id)) return def.id;

  try {
    if (def.kind === 'standard-helvetica') {
      const mod: any = await import('pdfmake/build/standard-fonts/Helvetica');
      const container = mod?.default ?? mod;
      if (typeof pdfMakeInstance.addFontContainer === 'function') {
        pdfMakeInstance.addFontContainer(container);
      } else {
        if (container?.vfs && typeof pdfMakeInstance.addVirtualFileSystem === 'function') {
          pdfMakeInstance.addVirtualFileSystem(container.vfs);
        }
        if (container?.fonts && typeof pdfMakeInstance.addFonts === 'function') {
          pdfMakeInstance.addFonts(container.fonts);
        }
      }
      registeredPdfFonts.add('Helvetica');
      return 'Helvetica';
    }

    if (def.kind === 'standard-times') {
      const mod: any = await import('pdfmake/build/standard-fonts/Times');
      const container = mod?.default ?? mod;
      if (typeof pdfMakeInstance.addFontContainer === 'function') {
        pdfMakeInstance.addFontContainer(container);
      } else if (container?.vfs && typeof pdfMakeInstance.addVirtualFileSystem === 'function') {
        pdfMakeInstance.addVirtualFileSystem(container.vfs);
      }
      const timesMap = {
        normal: 'Times-Roman',
        bold: 'Times-Bold',
        italics: 'Times-Italic',
        bolditalics: 'Times-BoldItalic',
      };
      if (typeof pdfMakeInstance.addFonts === 'function') {
        pdfMakeInstance.addFonts({ Times: timesMap, 'Times-Roman': timesMap });
      } else {
        pdfMakeInstance.fonts = { ...(pdfMakeInstance.fonts || {}), Times: timesMap, 'Times-Roman': timesMap };
      }
      registeredPdfFonts.add('Times-Roman');
      return 'Times-Roman';
    }

    if (def.kind === 'ttf-assets' && def.assets) {
      const normalUrl = def.assets.normal;
      const boldUrl = def.assets.bold || normalUrl;
      const italicsUrl = def.assets.italics || normalUrl;
      const boldItalicsUrl = def.assets.bolditalics || boldUrl;

      const uniqueUrls = Array.from(new Set([normalUrl, boldUrl, italicsUrl, boldItalicsUrl]));
      const loadedEntries = await Promise.all(uniqueUrls.map(async u => [u, await fetchAssetAsBase64(u)] as const));
      const base64ByUrl = new Map<string, string>();
      for (const [u, b64] of loadedEntries) {
        if (b64) base64ByUrl.set(u, b64);
      }

      const normalB64 = base64ByUrl.get(normalUrl);
      if (!normalB64) {
        console.warn(`PDF font "${def.id}" failed to load from ${normalUrl}; falling back to Roboto.`);
        return 'Roboto';
      }

      const vfsKey = (u: string) => u.replace(/^.*\//, `${def.id.replace(/\s+/g, '_')}_`);
      const vfsPatch: Record<string, string> = {};
      for (const [u, b64] of base64ByUrl.entries()) {
        vfsPatch[vfsKey(u)] = b64;
      }

      if (typeof pdfMakeInstance.addVirtualFileSystem === 'function') {
        pdfMakeInstance.addVirtualFileSystem(vfsPatch);
      } else {
        pdfMakeInstance.vfs = { ...(pdfMakeInstance.vfs || {}), ...vfsPatch };
      }

      const resolvedBold = base64ByUrl.has(boldUrl) ? vfsKey(boldUrl) : vfsKey(normalUrl);
      const resolvedItalics = base64ByUrl.has(italicsUrl) ? vfsKey(italicsUrl) : vfsKey(normalUrl);
      const resolvedBoldItalics = base64ByUrl.has(boldItalicsUrl)
        ? vfsKey(boldItalicsUrl)
        : (base64ByUrl.has(italicsUrl) ? resolvedItalics : resolvedBold);

      const fontSpec = {
        [def.id]: {
          normal: vfsKey(normalUrl),
          bold: resolvedBold,
          italics: resolvedItalics,
          bolditalics: resolvedBoldItalics,
        },
      };

      if (typeof pdfMakeInstance.addFonts === 'function') {
        pdfMakeInstance.addFonts(fontSpec);
      } else {
        pdfMakeInstance.fonts = { ...(pdfMakeInstance.fonts || {}), ...fontSpec };
      }

      registeredPdfFonts.add(def.id);
      return def.id;
    }
  } catch (err) {
    console.warn(`Failed registering font "${def.id}" for pdfMake; using Roboto.`, err);
  }

  return 'Roboto';
}
