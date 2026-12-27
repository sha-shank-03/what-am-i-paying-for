// @ts-check
// A minimal .xlsx writer: one sheet, text and number cells, a few styles,
// merged cells and column widths. Standard library only.
import { zipStore } from './zip.js';

/** Style ids understood by the writer. */
export const STYLE = { plain: 0, bold: 1, money: 2, boldMoney: 3, title: 4, header: 5 };

/** @typedef {{v: string|number, s?: number}} Cell */

/** @param {string} s */
function esc(s) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** @param {number} n 0-based column index */
export function colName(n) {
  let s = '';
  let x = n + 1;
  while (x > 0) {
    const r = (x - 1) % 26;
    s = String.fromCharCode(65 + r) + s;
    x = Math.floor((x - 1) / 26);
  }
  return s;
}

/**
 * @param {{
 *   sheetName: string,
 *   rows: (Cell|string|number|null)[][],
 *   widths?: number[],
 *   merges?: string[],
 *   creator?: string,
 *   created?: string,
 * }} book
 * @returns {Buffer}
 */
export function writeXlsx(book) {
  /** @type {Map<string, number>} */
  const shared = new Map();
  /** @type {string[]} */
  const sharedList = [];
  let sharedCount = 0;
  const sst = (/** @type {string} */ text) => {
    sharedCount++;
    let i = shared.get(text);
    if (i === undefined) {
      i = sharedList.length;
      shared.set(text, i);
      sharedList.push(text);
    }
    return i;
  };

  let maxCol = 0;
  const rowXml = book.rows
    .map((row, r) => {
      const cells = row
        .map((raw, c) => {
          if (raw === null || raw === undefined || raw === '') return '';
          /** @type {Cell} */
          const cell = typeof raw === 'object' ? raw : { v: raw };
          if (cell.v === '' || cell.v === null || cell.v === undefined) return '';
          maxCol = Math.max(maxCol, c);
          const ref = `${colName(c)}${r + 1}`;
          const style = cell.s ? ` s="${cell.s}"` : '';
          if (typeof cell.v === 'number') return `<c r="${ref}"${style}><v>${cell.v}</v></c>`;
          return `<c r="${ref}"${style} t="s"><v>${sst(String(cell.v))}</v></c>`;
        })
        .join('');
      return `<row r="${r + 1}">${cells}</row>`;
    })
    .join('');

  const dim = `A1:${colName(maxCol)}${Math.max(1, book.rows.length)}`;
  const cols = book.widths
    ? `<cols>${book.widths
        .map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`)
        .join('')}</cols>`
    : '';
  const merges =
    book.merges && book.merges.length
      ? `<mergeCells count="${book.merges.length}">${book.merges
          .map((m) => `<mergeCell ref="${m}"/>`)
          .join('')}</mergeCells>`
      : '';

  const head = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
  const NS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
  const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const PKG = 'http://schemas.openxmlformats.org/package/2006';

  const sheet =
    `${head}<worksheet xmlns="${NS}"><dimension ref="${dim}"/>` +
    `<sheetViews><sheetView workbookViewId="0"/></sheetViews>` +
    `<sheetFormatPr defaultRowHeight="15"/>${cols}<sheetData>${rowXml}</sheetData>${merges}` +
    `<pageMargins left="0.7" right="0.7" top="0.75" bottom="0.75" header="0.3" footer="0.3"/></worksheet>`;

  const sharedXml =
    `${head}<sst xmlns="${NS}" count="${sharedCount}" uniqueCount="${sharedList.length}">` +
    sharedList.map((t) => `<si><t xml:space="preserve">${esc(t)}</t></si>`).join('') +
    `</sst>`;

  const styles =
    `${head}<styleSheet xmlns="${NS}">` +
    `<fonts count="3">` +
    `<font><sz val="11"/><name val="Calibri"/><family val="2"/></font>` +
    `<font><b/><sz val="11"/><name val="Calibri"/><family val="2"/></font>` +
    `<font><b/><sz val="14"/><name val="Calibri"/><family val="2"/></font>` +
    `</fonts>` +
    `<fills count="3">` +
    `<fill><patternFill patternType="none"/></fill>` +
    `<fill><patternFill patternType="gray125"/></fill>` +
    `<fill><patternFill patternType="solid"><fgColor rgb="FFD9E1F2"/><bgColor indexed="64"/></patternFill></fill>` +
    `</fills>` +
    `<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>` +
    `<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>` +
    `<cellXfs count="6">` +
    `<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>` +
    `<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/>` +
    `<xf numFmtId="4" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>` +
    `<xf numFmtId="4" fontId="1" fillId="0" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1"/>` +
    `<xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/>` +
    `<xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/>` +
    `</cellXfs>` +
    `<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>` +
    `</styleSheet>`;

  const workbook =
    `${head}<workbook xmlns="${NS}" xmlns:r="${REL}">` +
    `<sheets><sheet name="${esc(book.sheetName)}" sheetId="1" r:id="rId1"/></sheets></workbook>`;

  const workbookRels =
    `${head}<Relationships xmlns="${PKG}/relationships">` +
    `<Relationship Id="rId1" Type="${REL}/worksheet" Target="worksheets/sheet1.xml"/>` +
    `<Relationship Id="rId2" Type="${REL}/styles" Target="styles.xml"/>` +
    `<Relationship Id="rId3" Type="${REL}/sharedStrings" Target="sharedStrings.xml"/>` +
    `</Relationships>`;

  const rootRels =
    `${head}<Relationships xmlns="${PKG}/relationships">` +
    `<Relationship Id="rId1" Type="${REL}/officeDocument" Target="xl/workbook.xml"/>` +
    `<Relationship Id="rId2" Type="${PKG}/relationships/metadata/core-properties" Target="docProps/core.xml"/>` +
    `</Relationships>`;

  const core =
    `${head}<cp:coreProperties xmlns:cp="${PKG}/metadata/core-properties" ` +
    `xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" ` +
    `xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">` +
    `<dc:creator>${esc(book.creator ?? '')}</dc:creator>` +
    `<dcterms:created xsi:type="dcterms:W3CDTF">${book.created ?? '2026-01-01T00:00:00Z'}</dcterms:created>` +
    `</cp:coreProperties>`;

  const types =
    `${head}<Types xmlns="${PKG}/content-types">` +
    `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
    `<Default Extension="xml" ContentType="application/xml"/>` +
    `<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>` +
    `<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>` +
    `<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>` +
    `<Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/>` +
    `<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>` +
    `</Types>`;

  const b = (/** @type {string} */ s) => Buffer.from(s, 'utf8');
  return zipStore([
    { name: '[Content_Types].xml', data: b(types) },
    { name: '_rels/.rels', data: b(rootRels) },
    { name: 'docProps/core.xml', data: b(core) },
    { name: 'xl/workbook.xml', data: b(workbook) },
    { name: 'xl/_rels/workbook.xml.rels', data: b(workbookRels) },
    { name: 'xl/styles.xml', data: b(styles) },
    { name: 'xl/sharedStrings.xml', data: b(sharedXml) },
    { name: 'xl/worksheets/sheet1.xml', data: b(sheet) },
  ]);
}
