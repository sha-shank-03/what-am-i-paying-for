// @ts-check
// A minimal PDF writer: pages of positioned text in Helvetica and
// Helvetica-Bold, lines and grey bands. Standard library only, and the
// output is the same bytes on every machine.

// Character widths (1/1000 em) for the standard Helvetica fonts, codes 32-126.
const W_REGULAR = [
  278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556,
  556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778,
  722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278,
  278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556,
  556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584,
];
const W_BOLD = [
  278, 333, 474, 556, 556, 889, 722, 238, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556,
  556, 556, 556, 556, 556, 556, 333, 333, 584, 584, 584, 611, 975, 722, 722, 722, 722, 667, 611, 778,
  722, 278, 556, 722, 611, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 333,
  278, 333, 584, 556, 333, 556, 611, 556, 611, 556, 333, 611, 611, 278, 278, 556, 278, 889, 611, 611,
  611, 611, 389, 556, 333, 611, 556, 778, 556, 556, 500, 389, 280, 389, 584,
];

/**
 * Width of a string in points.
 * @param {string} text @param {number} size @param {boolean} [bold]
 */
export function textWidth(text, size, bold = false) {
  const table = bold ? W_BOLD : W_REGULAR;
  let w = 0;
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    w += code >= 32 && code <= 126 ? table[code - 32] : 556;
  }
  return (w * size) / 1000;
}

/** @param {string} text */
function pdfString(text) {
  let out = '(';
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    const ch = text[i];
    if (ch === '\\' || ch === '(' || ch === ')') out += `\\${ch}`;
    else if (code >= 32 && code <= 126) out += ch;
    else if (code <= 255) out += `\\${code.toString(8).padStart(3, '0')}`;
    else out += '?';
  }
  return `${out})`;
}

const n2 = (/** @type {number} */ n) => (Math.round(n * 100) / 100).toString();

export class PdfDoc {
  /** @param {{width?: number, height?: number, title?: string, author?: string, created?: string}} [opt] */
  constructor(opt = {}) {
    this.width = opt.width ?? 595.28; // A4
    this.height = opt.height ?? 841.89;
    this.title = opt.title ?? '';
    this.author = opt.author ?? '';
    this.created = opt.created ?? "D:20260101000000Z";
    /** @type {string[][]} */
    this.pages = [];
  }

  addPage() {
    this.pages.push([]);
    return this.pages.length;
  }

  /** @returns {string[]} */
  get ops() {
    if (!this.pages.length) this.addPage();
    return this.pages[this.pages.length - 1];
  }

  /**
   * Text with its left edge at x. y is measured from the top of the page.
   * @param {number} x @param {number} y @param {string} text
   * @param {{size?: number, bold?: boolean, grey?: number}} [opt]
   */
  text(x, y, text, opt = {}) {
    const size = opt.size ?? 9;
    const font = opt.bold ? 'F2' : 'F1';
    const grey = opt.grey ?? 0;
    this.ops.push(
      `BT /${font} ${n2(size)} Tf ${n2(grey)} g ${n2(x)} ${n2(this.height - y)} Td ${pdfString(text)} Tj ET`,
    );
  }

  /**
   * Text with its right edge at x.
   * @param {number} x @param {number} y @param {string} text
   * @param {{size?: number, bold?: boolean, grey?: number}} [opt]
   */
  textRight(x, y, text, opt = {}) {
    const size = opt.size ?? 9;
    this.text(x - textWidth(text, size, opt.bold), y, text, opt);
  }

  /** @param {number} x1 @param {number} y1 @param {number} x2 @param {number} y2 @param {number} [width] @param {number} [grey] */
  line(x1, y1, x2, y2, width = 0.5, grey = 0) {
    this.ops.push(
      `${n2(grey)} G ${n2(width)} w ${n2(x1)} ${n2(this.height - y1)} m ${n2(x2)} ${n2(this.height - y2)} l S`,
    );
  }

  /** Filled rectangle. @param {number} x @param {number} y top @param {number} w @param {number} h @param {number} grey 0 black - 1 white */
  band(x, y, w, h, grey) {
    this.ops.push(`${n2(grey)} g ${n2(x)} ${n2(this.height - y - h)} ${n2(w)} ${n2(h)} re f`);
  }

  /** @returns {Buffer} */
  build() {
    /** @type {Buffer[]} */
    const objects = [];
    const add = (/** @type {string|Buffer} */ body) => {
      objects.push(typeof body === 'string' ? Buffer.from(body, 'latin1') : body);
      return objects.length; // object number
    };
    const pageCount = this.pages.length;
    // Object numbers: 1 catalog, 2 pages, 3 font regular, 4 font bold, 5 info,
    // then for each page: content, page.
    const firstPageObj = 6;
    const kids = [];
    for (let i = 0; i < pageCount; i++) kids.push(`${firstPageObj + i * 2 + 1} 0 R`);
    add(`<< /Type /Catalog /Pages 2 0 R >>`);
    add(`<< /Type /Pages /Kids [${kids.join(' ')}] /Count ${pageCount} >>`);
    add(`<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>`);
    add(`<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>`);
    add(
      `<< /Title ${pdfString(this.title)} /Author ${pdfString(this.author)} /Producer ${pdfString(
        'statement generator',
      )} /CreationDate ${pdfString(this.created)} >>`,
    );
    for (const ops of this.pages) {
      const stream = Buffer.from(ops.join('\n') + '\n', 'latin1');
      const contentNo = add(
        Buffer.concat([
          Buffer.from(`<< /Length ${stream.length} >>\nstream\n`, 'latin1'),
          stream,
          Buffer.from(`endstream`, 'latin1'),
        ]),
      );
      add(
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${n2(this.width)} ${n2(this.height)}] ` +
          `/Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentNo} 0 R >>`,
      );
    }
    /** @type {Buffer[]} */
    const out = [Buffer.from('%PDF-1.4\n%\xe2\xe3\xcf\xd3\n', 'latin1')];
    let pos = out[0].length;
    /** @type {number[]} */
    const offsets = [];
    objects.forEach((body, i) => {
      offsets.push(pos);
      const head = Buffer.from(`${i + 1} 0 obj\n`, 'latin1');
      const tail = Buffer.from(`\nendobj\n`, 'latin1');
      out.push(head, body, tail);
      pos += head.length + body.length + tail.length;
    });
    let xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
    for (const off of offsets) xref += `${String(off).padStart(10, '0')} 00000 n \n`;
    xref += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R /Info 5 0 R >>\nstartxref\n${pos}\n%%EOF\n`;
    out.push(Buffer.from(xref, 'latin1'));
    return Buffer.concat(out);
  }
}
