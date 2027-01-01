// Shared by the editor and HTML export. Older documents have neither field.
export function tableWidth(properties = {}) {
    const mode = ['minimum', 'fixed'].includes(properties.widthMode)
        ? properties.widthMode : 'auto';
    const pixels = Number(properties.widthPx);
    const width = Number.isSafeInteger(pixels) && pixels > 0 ? pixels : 800;
    const css = mode === 'fixed' ? `width:${width}px;max-width:none`
        : mode === 'minimum' ? `width:100%;min-width:${width}px;max-width:none`
        : 'width:100%';
    return { mode, width, css };
}

export function readTableWidth(table) {
    const min = table.style.minWidth;
    const width = table.style.width || table.getAttribute('width') || '';
    const minimum = /^\d+(?:\.\d+)?px$/.test(min) && parseFloat(min) > 0;
    if (!minimum && !/^\d+(?:\.\d+)?(?:px)?$/.test(width)) return {};
    const pixels = Math.round(parseFloat(minimum ? min : width));
    if (!Number.isSafeInteger(pixels) || pixels <= 0) return {};
    return { widthMode: minimum ? 'minimum' : 'fixed', widthPx: pixels };
}
