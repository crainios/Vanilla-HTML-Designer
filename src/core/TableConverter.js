import { readTableWidth } from './TableWidth.js';
import BlockFactory from '../blocks/BlockFactory.js';
import { serializeShortcodes } from './Shortcodes.js?v=0.8.26';
import { sanitizeHtml } from './HtmlSanitizer.js?v=0.8.26';

function cleanImportedTableCell(cell) {
    const clone = cell.cloneNode(true);

    clone.querySelectorAll('.vhd-table-cell-menu-trigger')
        .forEach(element => element.remove());

    return clone.innerHTML;
}

export function createTableBlock(element, manual = false) {
    const block = BlockFactory.create('table');
    const table = element.matches('table')
        ? element
        : element.querySelector('table');

    if (!table) {
        return null;
    }

    Object.assign(block.properties, readTableWidth(table));
    const rowElements = Array.from(table.rows ?? []);

    if (!rowElements.length) {
        return block;
    }

    const logicalRows = [];

    const createImportedCell = cell => ({
        content: cleanImportedTableCell(cell),
        properties: {
            ...(cell.style.textAlign
                ? { textAlign: cell.style.textAlign }
                : {}),
            ...(cell.style.verticalAlign
                ? { verticalAlign: cell.style.verticalAlign }
                : {}),
            ...(cell.style.color
                ? { color: cell.style.color }
                : {}),
            ...(cell.style.backgroundColor
                ? { backgroundColor: cell.style.backgroundColor }
                : {}),
            ...(cell.style.borderWidth
                ? {
                    borderWidth:
                        Number.parseFloat(cell.style.borderWidth) || 0
                }
                : {}),
            ...(cell.style.borderStyle
                ? { borderStyle: cell.style.borderStyle.split(/\s+/).find(style => style !== 'hidden') || 'solid' }
                : {}),
            ...(cell.style.borderColor
                ? { borderColor: cell.style.borderColor }
                : {}),
            ...(cell.style.borderTopStyle === 'hidden'
                ? { borderTopEnabled: false }
                : {}),
            ...(cell.style.borderRightStyle === 'hidden'
                ? { borderRightEnabled: false }
                : {}),
            ...(cell.style.borderBottomStyle === 'hidden'
                ? { borderBottomEnabled: false }
                : {}),
            ...(cell.style.borderLeftStyle === 'hidden'
                ? { borderLeftEnabled: false }
                : {}),
            ...(cell.style.padding
                ? {
                    padding:
                        Number.parseFloat(cell.style.padding) || 0
                }
                : {})
        }
    });

    for (const [rowIndex, row] of rowElements.entries()) {
        logicalRows[rowIndex] ??= [];
        let columnIndex = 0;

        for (const cellElement of Array.from(row.cells ?? [])) {
            while (logicalRows[rowIndex][columnIndex]) {
                columnIndex += 1;
            }

            const cell = createImportedCell(cellElement);
            const rowSpan = Math.max(
                1,
                Number(cellElement.rowSpan || 1)
            );
            const colSpan = Math.max(
                1,
                Number(cellElement.colSpan || 1)
            );
            if (manual && (columnIndex + colSpan) * rowElements.length > 20000) return null;

            if (rowSpan > 1) {
                cell.properties.rowspan = rowSpan;
            }

            if (colSpan > 1) {
                cell.properties.colspan = colSpan;
            }

            logicalRows[rowIndex][columnIndex] = cell;

            for (
                let targetRow = rowIndex;
                targetRow < rowIndex + rowSpan;
                targetRow += 1
            ) {
                logicalRows[targetRow] ??= [];

                for (
                    let targetColumn = columnIndex;
                    targetColumn < columnIndex + colSpan;
                    targetColumn += 1
                ) {
                    if (
                        targetRow === rowIndex
                        && targetColumn === columnIndex
                    ) {
                        continue;
                    }

                    if (manual && logicalRows[targetRow][targetColumn]) return null;
                    logicalRows[targetRow][targetColumn] = {
                        content: '',
                        properties: {
                            mergedInto: {
                                row: rowIndex,
                                column: columnIndex
                            }
                        }
                    };
                }
            }

            columnIndex += colSpan;
        }
    }

    const logicalColumnCount = Math.max(
        1,
        ...logicalRows.map(row => row.length)
    );

    block.rows = logicalRows.map(row =>
        Array.from(
            { length: logicalColumnCount },
            (_, columnIndex) =>
                row[columnIndex]
                || { content: '', properties: {} }
        )
    );

    block.properties.header =
        Array.from(rowElements[0]?.cells ?? [])
            .some(cell => cell.tagName === 'TH');

    const columnCount = block.rows?.[0]?.length ?? 0;
    const cols = Array.from(
        table.querySelectorAll(':scope > colgroup > col')
    );

    if (columnCount > 0 && cols.length === columnCount) {
        const widths = cols.map(col =>
            Number.parseFloat(col.style.width)
        );

        if (
            widths.every(value => Number.isFinite(value) && value > 0)
        ) {
            const total = widths.reduce((sum, value) => sum + value, 0);

            block.properties.columnWidths = total > 0
                ? widths.map(value => (value / total) * 100)
                : widths;
        }
    }

    const firstCell = rowElements[0]?.cells?.[0];

    if (firstCell) {
        if (firstCell.style.borderColor) {
            block.properties.borderColor = firstCell.style.borderColor;
        }

        if (firstCell.style.borderWidth) {
            const width = Number.parseFloat(firstCell.style.borderWidth);
            block.properties.borderWidth = Number.isFinite(width) ? width : 1;
        }

        if (firstCell.style.padding) {
            const padding = Number.parseFloat(firstCell.style.padding);
            block.properties.cellPadding = Number.isFinite(padding) ? padding : 8;
        }

        if (
            block.properties.header
            && firstCell.style.backgroundColor
        ) {
            block.properties.headerBackground =
                firstCell.style.backgroundColor;
        }
    }

    return block;
}

// Convert a detached snapshot so that cancellation never mutates the editable.
export function convertHtmlTable(source) {
    const container = document.createElement('div');
    container.append(source.cloneNode(true));
    container.innerHTML = sanitizeHtml(serializeShortcodes(container));
    const table = container.querySelector('table');
    if (!table?.rows.length || !table.rows[0].cells.length || table.caption
        || table.querySelector('table') || table.rows.length > 20000) return null;

    let warn = Boolean(table.querySelector('tfoot,tbody th[scope="row"]'));
    const header = Boolean(table.rows[0].querySelector('th'));
    for (const row of table.rows) {
        const remaining = row.parentElement.rows.length - row.sectionRowIndex;
        for (const cell of row.cells) {
            cell.rowSpan = Math.min(cell.rowSpan || remaining, remaining);
            if (cell.matches('th') !== (row.rowIndex === 0 && header)) warn = true;
            const style = cell.style;
            for (const [property, attribute] of [['textAlign','align'], ['verticalAlign','valign'],
                ['backgroundColor','bgcolor'], ['color','color']]) {
                style[property] ||= cell.getAttribute(attribute) || row.style[property]
                    || row.getAttribute(attribute) || table.style[property] || table.getAttribute(attribute) || '';
            }
            if (style.borderStyle && !['solid','dotted','dashed','none','hidden'].includes(style.borderStyle)) warn = true;
            if (/\s/.test(style.padding) || style.borderWidth.includes(' ')) warn = true;
            const span = document.createElement('span');
            for (const property of ['fontFamily','fontSize','fontWeight','fontStyle','textDecoration','letterSpacing']) {
                span.style[property] = style[property] || row.style[property] || table.style[property] || '';
            }
            if (span.style.length && cell.childNodes.length && !cell.querySelector('p,div,ul,ol,blockquote,pre')) {
                span.append(...cell.childNodes);
                cell.append(span);
            } else if (span.style.length) warn = true;
        }
    }
    const block = createTableBlock(table, true);
    if (!block) return null;
    block.properties.header ||= Boolean(table.tHead?.contains(table.rows[0]));
    const count = block.rows[0].length;
    const cols = Array.from(table.querySelectorAll('col'));
    const cells = Array.from(table.rows).find(row => row.cells.length === count)?.cells;
    const widths = Array.from(cols.length === count ? cols : cells || [], el =>
        el.style.width || el.getAttribute('width') || '');
    const total = widths.reduce((sum, width) => sum + parseFloat(width), 0);
    if (widths.length === count && widths.every(w => parseFloat(w) > 0 && w.endsWith('%') === widths[0].endsWith('%'))) {
        block.properties.columnWidths = widths.map(w => 100 * parseFloat(w) / total);
    } else {
        if (widths.some(Boolean) || cols.length) warn = true;
        block.properties.columnWidths = Array(count).fill(100 / count);
    }
    return { block, warn };
}
