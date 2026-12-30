const atomic = 'img,video,iframe,hr,table,pre,input,audio,[data-vhd-shortcode]';
const ignored = '[data-vhd-code-caret],[data-vhd-shortcode-caret],.vhd-code-copy';

function meaningful(node) {
    if (node.nodeType === Node.TEXT_NODE) return /[^\s\u200b]/.test(node.data);
    if (node.nodeType !== Node.ELEMENT_NODE || node.matches(ignored)) return false;
    return node.matches(atomic) || Array.from(node.childNodes).some(meaningful);
}

// Lift the cut past wrappers that would otherwise leave an empty paragraph,
// quotation or list item. Check only neighbouring nodes while the caret moves.
export function textBlockCut(editable) {
    const selection = window.getSelection();
    if (!editable?.isConnected || !editable.matches('.vhd-editable-text')
        || !selection?.isCollapsed || selection.rangeCount !== 1
        || !editable.contains(selection.anchorNode)) return null;

    let node = selection.anchorNode;
    let offset = selection.anchorOffset;
    const element = node.nodeType === Node.TEXT_NODE ? node.parentElement : node;
    if (element.closest(`${atomic},${ignored},[contenteditable="false"],.vhd-code-wrapper`)) return null;

    while (node) {
        const text = node.nodeType === Node.TEXT_NODE;
        const left = text ? /[^\s\u200b]/.test(node.data.slice(0, offset))
            : Array.from(node.childNodes).slice(0, offset).reverse().some(meaningful);
        const right = text ? /[^\s\u200b]/.test(node.data.slice(offset))
            : Array.from(node.childNodes).slice(offset).some(meaningful);
        if (left && right) return { node, offset };
        if (node === editable) return null;
        offset = Array.prototype.indexOf.call(node.parentNode.childNodes, node) + Number(left);
        node = node.parentNode;
    }
    return null;
}

function continueList(list, first, second, child, offset) {
    const items = Array.from(list.children).filter(item => item.matches('li'));
    const next = child || Array.from(list.childNodes).slice(offset).find(item => item.matches?.('li'));
    if (!items.includes(next)) return;
    let number = list.hasAttribute('start') ? list.start : list.reversed ? items.length : 1;
    if (list.reversed) first.start = number;
    for (const item of items) {
        if (item.hasAttribute('value')) number = item.value;
        if (item === next) break;
        number += list.reversed ? -1 : 1;
    }
    second.start = number;
}

export function splitTextBlock(editable, { node, offset }, removeDropCap) {
    const before = document.createRange();
    before.selectNodeContents(editable);
    const after = before.cloneRange();
    before.setEnd(node, offset);
    after.setStart(node, offset);
    const left = before.cloneContents();
    const right = after.cloneContents();

    // Only the ancestors crossing the cut are duplicated by cloneContents.
    const path = [];
    for (let current = node; current !== editable; current = current.parentNode) {
        if (current.nodeType === Node.ELEMENT_NODE) path.unshift(current);
    }
    let first = left;
    let second = right;
    for (const [index, original] of path.entries()) {
        first = first.lastElementChild;
        second = second.firstElementChild;
        second.removeAttribute('id');
        if (original.matches('p.vhd-drop-cap')) removeDropCap(second);
        if (original.matches('ol')) continueList(original, first, second, path[index + 1], offset);
    }
    return [left, right];
}
