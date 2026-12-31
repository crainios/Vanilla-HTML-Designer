import { serializeShortcodes, shortcodeTextFragment, shortcodePlainText } from '../core/Shortcodes.js?v=0.8.26';
import { textBlockCut } from '../core/TextBlockSplitter.js';
import { VERSION } from '../version.js';
import emojiCategories from './EmojiData.js';
import specialCharacterCategories from './SpecialCharacterData.js';
import { sanitizeHtml } from '../core/HtmlSanitizer.js';
import { markdownToHtml } from '../core/MarkdownConverter.js';

function brandLogoIcon() {
    return `
        <svg class="vhd-brand-logo" viewBox="0 0 72 48" aria-hidden="true" focusable="false">
            <rect x="1" y="1" width="70" height="46" rx="12" fill="#111827" stroke="#312e81" stroke-width="2"></rect>
            <path d="M18 11 7 24l11 13" fill="none" stroke="#ff3cac" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"></path>
            <path d="M27 15 35 34l8-19" fill="none" stroke="#8b5cf6" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"></path>
            <path d="M51 18 47 31" fill="none" stroke="#00e5ff" stroke-width="4" stroke-linecap="round"></path>
            <path d="M55 11 66 24 55 37" fill="none" stroke="#ffb000" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"></path>
        </svg>
    `;
}

function indentIcon(type) {
    const arrow = type === 'outdent'
        ? '<path d="M10 9 6 12l4 3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'
        : '<path d="m6 9 4 3-4 3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>';

    return `
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
            ${arrow}
            <path d="M13 7h7M13 12h7M13 17h7"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"/>
        </svg>
    `;
}

function dropCapIcon() {
    return `
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
            <path d="M3 5h8v2H8v12H6V7H3V5z" fill="currentColor"/>
            <path d="M12 7h9M12 12h9M12 17h9"
                fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
    `;
}

function alignmentIcon(type) {
    const widths = {
        left: [15, 11, 15, 8],
        center: [15, 9, 13, 7],
        right: [15, 11, 15, 8],
        justify: [15, 15, 15, 15]
    }[type];

    const x = width => {
        if (type === 'center') {
            return (18 - width) / 2;
        }

        if (type === 'right') {
            return 17 - width;
        }

        return 1;
    };

    return `
        <svg viewBox="0 0 18 18" aria-hidden="true" focusable="false">
            ${widths.map((width, index) =>
                `<rect x="${x(width)}" y="${3 + index * 3.2}" width="${width}" height="1.5" rx=".5"></rect>`
            ).join('')}
        </svg>
    `;
}

function listIcon(ordered = false) {
    return ordered
        ? `
            <svg viewBox="0 0 18 18" aria-hidden="true" focusable="false">
                <text x="1" y="6" font-size="5">1.</text>
                <text x="1" y="11" font-size="5">2.</text>
                <text x="1" y="16" font-size="5">3.</text>
                <rect x="7" y="3" width="10" height="1.4" rx=".5"></rect>
                <rect x="7" y="8" width="10" height="1.4" rx=".5"></rect>
                <rect x="7" y="13" width="10" height="1.4" rx=".5"></rect>
            </svg>
        `
        : `
            <svg viewBox="0 0 18 18" aria-hidden="true" focusable="false">
                <circle cx="3" cy="4" r="1.2"></circle>
                <circle cx="3" cy="9" r="1.2"></circle>
                <circle cx="3" cy="14" r="1.2"></circle>
                <rect x="7" y="3" width="10" height="1.4" rx=".5"></rect>
                <rect x="7" y="8" width="10" height="1.4" rx=".5"></rect>
                <rect x="7" y="13" width="10" height="1.4" rx=".5"></rect>
            </svg>
        `;
}

function listStyleIcon(styleType) {
    const examples = {
        disc: '●',
        square: '■',
        circle: '○',
        decimal: '1 2 3',
        'lower-alpha': 'a b c',
        'upper-alpha': 'A B C',
        'lower-roman': 'i ii iii',
        'upper-roman': 'I II III',
        none: '×'
    };
    const example = examples[styleType] || examples.disc;
    const isBullet = ['disc', 'square', 'circle'].includes(styleType);

    return `
        <span class="vhd-list-style-example ${isBullet ? 'is-bullet' : ''}">
            ${example}
        </span>
    `;
}


function historyIcon(direction) {
    const transform = direction === 'redo' ? 'scale(-1 1) translate(-18 0)' : '';

    return `
        <svg viewBox="0 0 18 18" aria-hidden="true" focusable="false">
            <g transform="${transform}">
                <path d="M7.2 4H3.5V.8L.7 4.3l2.8 3.5V4.9h3.7a5.1 5.1 0 1 1 0 10.2H5.5v-1.7h1.7a3.4 3.4 0 1 0 0-6.8z"></path>
            </g>
        </svg>
    `;
}

function clearFormattingIcon() {
    return `
        <svg viewBox="0 0 18 18" aria-hidden="true" focusable="false">
            <path fill="#64748b" d="M1.2 14.8 4.8 3.2h2.1l3.5 11.6H8.5l-.9-3H4l-.9 3H1.2zm3.3-4.7h2.6L5.8 5.7l-1.3 4.4z"></path>
            <g transform="rotate(-38 12 10)">
                <rect x="7.2" y="6.5" width="9.2" height="5.6" rx="1.2" fill="#2563eb"></rect>
                <path fill="#fda4af" d="M7.2 7.7c0-.7.5-1.2 1.2-1.2h2.1v5.6H8.4c-.7 0-1.2-.5-1.2-1.2V7.7z"></path>
                <path fill="#fff" opacity=".75" d="M10.5 6.5h1v5.6h-1z"></path>
            </g>
            <path d="M8.5 15.5h7.7" fill="none" stroke="#94a3b8" stroke-width="1.2" stroke-linecap="round"></path>
        </svg>
    `;
}


function textColorIcon() {
    return `
        <svg viewBox="0 0 18 18" aria-hidden="true" focusable="false">
            <path d="M3 15h2l1.2-3h5.6l1.2 3h2L10 2H8L3 15zm4-5 2-5 2 5H7z"></path>
            <rect x="3" y="16" width="12" height="1.5" rx=".5"></rect>
        </svg>
    `;
}

function backgroundColorIcon() {
    return `
        <svg viewBox="0 0 18 18" aria-hidden="true" focusable="false">
            <path d="M3 13.5h12V17H3z"></path>
            <path d="M5 12l3.5-9h1L13 12h-2l-.8-2H7.8L7 12H5zm3.5-4h1L9 6.5 8.5 8z"></path>
        </svg>
    `;
}


function codeIcon(type) {
    if (type === 'json') {
        return `
            <svg viewBox="0 0 18 18" aria-hidden="true" focusable="false">
                <path d="M6.5 2.5H5.3c-1.3 0-2 .7-2 2v2.1c0 .9-.4 1.4-1.3 1.6.9.2 1.3.7 1.3 1.6v2.1c0 1.3.7 2 2 2h1.2v-1.5h-.8c-.6 0-.9-.3-.9-.9V9.7c0-1-.4-1.6-1.2-2 .8-.4 1.2-1 1.2-2V4.5c0-.6.3-.9.9-.9h.8V2.5zm5 0v1.5h.8c.6 0 .9.3.9.9v1.2c0 1 .4 1.6 1.2 2-.8.4-1.2 1-1.2 2v1.8c0 .6-.3.9-.9.9h-.8v1.5h1.2c1.3 0 2-.7 2-2V10c0-.9.4-1.4 1.3-1.6-.9-.2-1.3-.7-1.3-1.6V4.5c0-1.3-.7-2-2-2h-1.2z"></path>
            </svg>
        `;
    }

    return `
        <svg viewBox="0 0 18 18" aria-hidden="true" focusable="false">
            <path d="M6.2 4.1L1.8 9l4.4 4.9 1.2-1.1L4 9l3.4-3.8-1.2-1.1zm5.6 0-1.2 1.1L14 9l-3.4 3.8 1.2 1.1L16.2 9l-4.4-4.9z"></path>
        </svg>
    `;
}


function insertCodeIcon() {
    return `
        <svg viewBox="0 0 18 18" aria-hidden="true" focusable="false">
            <path d="M6.2 4.1 1.8 9l4.4 4.9 1.2-1.1L4 9l3.4-3.8-1.2-1.1zm5.6 0-1.2 1.1L14 9l-3.4 3.8 1.2 1.1L16.2 9l-4.4-4.9z"></path>
            <path d="M10.8 2.5 7.2 15.5" fill="none" stroke="currentColor" stroke-width="1.4"></path>
        </svg>
    `;
}


function searchReplaceIcon() {
    return `
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
            <circle cx="10.5" cy="10.5" r="5.5"
                fill="none"
                stroke="currentColor"
                stroke-width="2"/>
            <path d="M14.5 14.5 20 20M4 20h7M8.5 17.5 11 20l-2.5 2.5"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"/>
        </svg>
    `;
}

function previewIcon() {
    return `
        <svg viewBox="0 0 18 18" aria-hidden="true" focusable="false">
            <path d="M1.5 8.2 3 4.8M16.5 8.2 15 4.8M7.4 8.8c.9-.6 2.3-.6 3.2 0"
                fill="none" stroke="currentColor" stroke-width="1.5"
                stroke-linecap="round"/>
            <circle cx="4.8" cy="10.4" r="3.1" fill="none"
                stroke="currentColor" stroke-width="1.5"/>
            <circle cx="13.2" cy="10.4" r="3.1" fill="none"
                stroke="currentColor" stroke-width="1.5"/>
        </svg>
    `;
}

function shortcodeModeIcon(mode) {
    if (mode === 'rendered') {
        return `
            <svg viewBox="0 0 18 18" aria-hidden="true" focusable="false">
                <path d="M1.2 9s2.8-5 7.8-5 7.8 5 7.8 5-2.8 5-7.8 5-7.8-5-7.8-5z"
                    fill="none" stroke="currentColor" stroke-width="1.5"
                    stroke-linejoin="round"/>
                <circle cx="9" cy="9" r="2.4" fill="none"
                    stroke="currentColor" stroke-width="1.5"/>
            </svg>
        `;
    }

    return `
        <svg viewBox="0 0 18 18" aria-hidden="true" focusable="false">
            <path d="M2.2 6.1C1.5 7 1.2 7.8 1.2 7.8s2.8 5 7.8 5c1.2 0 2.2-.3 3.1-.7M5.1 4.2C6.2 3.4 7.5 3 9 3c5 0 7.8 5 7.8 5s-.6 1.1-1.8 2.3M6.9 6.1A3 3 0 0 0 11 10.2M2 2l14 14"
                fill="none" stroke="currentColor" stroke-width="1.5"
                stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
    `;
}

function fullscreenIcon() {
    return `
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
            <path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"/>
        </svg>
    `;
}



function inlineImageIcon() {
    return `
        <svg viewBox="0 0 18 18" aria-hidden="true" focusable="false">
            <rect x="2" y="3" width="14" height="12" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.5"></rect>
            <circle cx="6" cy="7" r="1.5"></circle>
            <path d="M3.5 13l3.5-3.5 2.3 2.2 2.1-2.1 3.1 3.4z"></path>
        </svg>
    `;
}


function videoIcon() {
    return `
        <svg viewBox="0 0 18 18" aria-hidden="true" focusable="false">
            <rect x="2" y="4" width="10" height="10" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.5"></rect>
            <path d="M12 7l4-2v8l-4-2z"></path>
        </svg>
    `;
}

function pasteIcon() {
    return `
        <svg viewBox="0 0 18 18" aria-hidden="true" focusable="false">
            <path d="M6 4.5h-2v11h10v-11h-2M6.5 3h5v3h-5z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"></path>
            <path d="M6.5 9h5M6.5 12h4" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"></path>
        </svg>
    `;
}

const fallbackActionTranslations = {
    undo: 'Undo',
    redo: 'Redo',
    clearFormatting: 'Clear formatting'
};

const fallbackPasteSpecialTranslations = {
    title: 'Paste special',
    markdown: 'Markdown',
    html: 'Sanitized HTML',
    plainText: 'Plain text',
    adapt: 'Match document',
    success: 'Clipboard content was inserted.',
    empty: 'The clipboard contains no compatible content.',
    placeCursor: 'Place the caret in the document first.',
    ready: 'Paste mode selected: now press Ctrl+V at the caret position.'
};

const fallbackCompositeStyleTranslations = {
    title: 'Styles',
    save: 'Save current style…',
    update: 'Update a style…',
    delete: 'Delete a style…',
    back: 'Back',
    empty: 'No saved style',
    namePrompt: 'Style name',
    deletePrompt: 'Name of the style to delete',
    saved: 'Style saved.',
    deleted: 'Style deleted.',
    current: 'Composite style',
    upToDate: 'Up to date',
    updateAvailable: 'Update available',
    missing: 'Style not found',
    reapply: 'Reapply style',
    updateOne: 'Update this occurrence',
    updateAll: 'Update all occurrences',
    detach: 'Detach from style',
    updateAllPrompt: 'The “%s” style is used %d times in this document. Update all occurrences?',
    persistenceError: 'Unable to save styles on the server.',
    unavailable: 'Place the caret in a paragraph or heading first.'
};

export default class TextToolbar {
    constructor(translations, actions = {}) {
        this.t = {
            ...translations,
            actions: {
                ...fallbackActionTranslations,
                ...(translations?.actions ?? {})
            },
            pasteSpecial: {
                ...fallbackPasteSpecialTranslations,
                ...(translations?.pasteSpecial ?? {})
            },
            compositeStyles: {
                ...fallbackCompositeStyleTranslations,
                ...(translations?.compositeStyles ?? {})
            }
        };
        this.actions = actions;
        this.defaultFontFamily = actions.defaultFontFamily || 'system-ui';
        this.customButtons = Array.isArray(actions.customButtons) ? actions.customButtons : [];
        this.compositeStyles = this.#loadCompositeStyles(actions.compositeStyles);
        this.disabledToolbarButtons = new Set(
            Array.isArray(actions.disabledToolbarButtons)
                ? actions.disabledToolbarButtons.map(value => String(value))
                : []
        );
        this.activeEditable = null;
        this.commandButtons = new Map();
        this.alignmentTrigger = null;
        this.listTrigger = null;
        this.quoteButton = null;
        this.linkButton = null;
        this.pasteSpecialTrigger = null;
        this.pendingPasteMode = null;
        this.formatSelect = null;
        this.fontSizeSelect = null;
        this.fontFamilySelect = null;
        this.savedRange = null;
        this.element = document.createElement('div');
        this.element.className = 'vhd-text-toolbar';
        this.element.hidden = false;

        this.#build();

        document.addEventListener('pointerdown', event => {
            const dropdown = event.target.closest?.(
                '.vhd-toolbar-dropdown'
            );

            /*
             * Keep a menu open only while the pointer interaction occurs inside one of the
             * toolbar dropdowns themselves. A click anywhere else — canvas,
             * Properties, another normal toolbar control, etc. — closes all
             * open menus.
             *
             * Dropdown triggers keep their own toggle logic and call
             * #closeMenus() before opening, so switching directly from one
             * dropdown to another remains deterministic.
             */
            if (
                !(dropdown instanceof HTMLElement)
                || !this.element.contains(dropdown)
            ) {
                this.#closeMenus();
            }
        }, true);

        document.addEventListener('keydown', event => {
            if (event.key === 'Escape') {
                this.#closeMenus();
            }
        }, true);

        document.addEventListener('selectionchange', () => {
            const selection = window.getSelection();
            const node = selection?.anchorNode;
            const element = node?.nodeType === Node.TEXT_NODE ? node.parentElement : node;

            if (
                element instanceof HTMLElement
                && this.activeEditable
                && (element === this.activeEditable || this.activeEditable.contains(element))
            ) {
                this.updateActiveStates();
            } else {
                this.splitButton.disabled = true;
            }
        });
    }

    #toolbarItem(key, element) {
        if (!(element instanceof HTMLElement)) {
            return element;
        }

        element.dataset.vhdToolbarKey = key;

        if (this.disabledToolbarButtons.has(key)) {
            element.hidden = true;
        }

        return element;
    }

    #cleanupToolbarSeparators() {
        this.element.querySelectorAll('.vhd-toolbar-row').forEach(row => {
            const children = Array.from(row.children);

            const isVisibleItem = element =>
                !element.hidden
                && !element.classList.contains('vhd-toolbar-separator');

            children.forEach((element, index) => {
                if (!element.classList.contains('vhd-toolbar-separator')) {
                    return;
                }

                const hasVisibleBefore = children
                    .slice(0, index)
                    .reverse()
                    .some(isVisibleItem);

                const hasVisibleAfter = children
                    .slice(index + 1)
                    .some(isVisibleItem);

                const previousVisible = children
                    .slice(0, index)
                    .reverse()
                    .find(element => !element.hidden);

                element.hidden =
                    !hasVisibleBefore
                    || !hasVisibleAfter
                    || previousVisible?.classList.contains('vhd-toolbar-separator');
            });
        });
    }

    #runExternalFormattingCommand(command, value = null) {
        if (typeof this.actions.formatSelection !== 'function') {
            return false;
        }

        return this.actions.formatSelection(command, value) === true;
    }

    #selectedInlineShortcodes(range = null) {
        if (!(this.activeEditable instanceof HTMLElement)) {
            return [];
        }

        const selection = window.getSelection();
        const activeRange = range
            ?? (selection?.rangeCount ? selection.getRangeAt(0) : null);

        if (!(activeRange instanceof Range) || activeRange.collapsed) {
            return [];
        }

        const shortcode = [...this.activeEditable.querySelectorAll('[data-vhd-shortcode]')]
            .find(shortcode =>
                shortcode.style.display !== 'block'
                && (() => {
                    try {
                        return activeRange.intersectsNode(shortcode);
                    } catch {
                        return false;
                    }
                })()
            );

        return shortcode ? [shortcode] : [];
    }

    #formatInlineShortcodes(shortcodes, command, value = null) {
        if (!shortcodes.length) {
            return false;
        }

        const computed = shortcode => window.getComputedStyle(shortcode);
        const every = predicate => shortcodes.every(shortcode =>
            predicate(computed(shortcode))
        );

        if (command === 'bold') {
            const remove = every(style => Number.parseInt(style.fontWeight, 10) >= 600);
            shortcodes.forEach(shortcode => {
                shortcode.style.fontWeight = remove ? 'normal' : 'bold';
            });
        } else if (command === 'italic') {
            const remove = every(style => style.fontStyle === 'italic');
            shortcodes.forEach(shortcode => {
                shortcode.style.fontStyle = remove ? 'normal' : 'italic';
            });
        } else if (command === 'underline' || command === 'strikeThrough') {
            const decoration = command === 'underline' ? 'underline' : 'line-through';
            const remove = every(style =>
                style.textDecorationLine.split(/\s+/).includes(decoration)
            );
            shortcodes.forEach(shortcode => {
                shortcode.style.textDecorationLine = remove ? 'none' : decoration;
            });
        } else if (command === 'superscript' || command === 'subscript') {
            const position = command === 'superscript' ? 'super' : 'sub';
            const remove = every(style => style.verticalAlign === position);
            shortcodes.forEach(shortcode => {
                shortcode.style.verticalAlign = remove ? 'baseline' : position;
                shortcode.style.fontSize = remove ? '' : '.75em';
            });
        } else if (command === 'fontName') {
            shortcodes.forEach(shortcode => {
                shortcode.style.fontFamily = String(value ?? '');
            });
        } else if (command === 'fontSizePt') {
            shortcodes.forEach(shortcode => {
                shortcode.style.fontSize = `${Number(value)}pt`;
            });
        } else if (command === 'foreColor') {
            shortcodes.forEach(shortcode => {
                shortcode.style.color = String(value ?? '');
            });
        } else if (command === 'hiliteColor') {
            shortcodes.forEach(shortcode => {
                shortcode.style.backgroundColor = String(value ?? '');
            });
        } else if (command === 'letterSpacing') {
            shortcodes.forEach(shortcode => {
                shortcode.style.letterSpacing = `${Number(value)}px`;
            });
        } else {
            return false;
        }

        return true;
    }

    #notifyShortcodeFormatting(command, value = null) {
        this.activeEditable?.dispatchEvent(new InputEvent('input', {
            bubbles: true,
            inputType: `format${command}`,
            data: value == null ? null : String(value)
        }));
    }

    formatSelectedShortcodes(command, value = null, range = null) {
        const shortcodes = this.#selectedInlineShortcodes(range);
        return this.#formatInlineShortcodes(shortcodes, command, value);
    }

    #button(label, command, value = null, html = null) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'vhd-toolbar-button';
        button.title = label;
        button.setAttribute('aria-label', label);

        if (html) {
            button.innerHTML = html;
        } else {
            button.textContent = label;
        }

        if (
            [
                'bold',
                'italic',
                'underline',
                'strikeThrough',
                'superscript',
                'subscript'
            ].includes(command)
        ) {
            this.commandButtons.set(command, button);
        }

        button.addEventListener('mousedown', event => {
            this.#saveSelection();
            event.preventDefault();

            if (this.#runExternalFormattingCommand(command, value)) {
                return;
            }

            if (command === 'createLink') {
                const url = window.prompt('URL');

                if (url) {
                    this.#restoreSelection();
                    document.execCommand(command, false, url);
                    this.#keepSelection();
                }

                return;
            }

            this.#restoreSelection();
            const shortcodes = this.#selectedInlineShortcodes();
            document.execCommand(command, false, value);
            if (this.#formatInlineShortcodes(shortcodes, command, value)) {
                this.#notifyShortcodeFormatting(command, value);
            }
            this.#keepSelection();
        });

        return button;
    }


    #actionButton(label, callback, html) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'vhd-toolbar-button';
        button.title = label;
        button.setAttribute('aria-label', label);
        button.innerHTML = html;
        button.addEventListener('mousedown', event => {
            this.#saveSelection();
            event.preventDefault();
            callback?.();
        });
        return button;
    }



    #separator() {
        const separator = document.createElement('span');
        separator.className = 'vhd-toolbar-separator';
        separator.setAttribute('aria-hidden', 'true');
        return separator;
    }


    #selectionTextNodeSegments(range) {
        if (
            !(range instanceof Range)
            || !(this.activeEditable instanceof HTMLElement)
            || range.collapsed
        ) {
            return [];
        }

        const walker = document.createTreeWalker(
            this.activeEditable,
            NodeFilter.SHOW_TEXT
        );

        const segments = [];
        let node;

        while ((node = walker.nextNode())) {
            if (!node.nodeValue || !range.intersectsNode(node)) {
                continue;
            }

            let start = 0;
            let end = node.nodeValue.length;

            if (node === range.startContainer) {
                start = range.startOffset;
            }

            if (node === range.endContainer) {
                end = range.endOffset;
            }

            if (start < end) {
                segments.push({ node, start, end });
            }
        }

        return segments;
    }

    #wrapTextSegment(node, start, end, property, value) {
        if (
            !(node instanceof Text)
            || start < 0
            || end > node.nodeValue.length
            || start >= end
        ) {
            return;
        }

        let selectedNode = node;

        if (end < selectedNode.nodeValue.length) {
            selectedNode.splitText(end);
        }

        if (start > 0) {
            selectedNode = selectedNode.splitText(start);
        }

        const parent = selectedNode.parentElement;

        if (
            parent instanceof HTMLSpanElement
            && parent.childNodes.length === 1
            && parent.firstChild === selectedNode
        ) {
            parent.style[property] = value;
            return;
        }

        const span = document.createElement('span');
        span.style[property] = value;
        selectedNode.replaceWith(span);
        span.append(selectedNode);
    }

    #applyLetterSpacing(value) {
        if (!(this.activeEditable instanceof HTMLElement)) {
            return false;
        }

        if (!this.#restoreSelection()) {
            return false;
        }

        const selection = window.getSelection();

        if (
            !selection
            || selection.rangeCount === 0
            || selection.isCollapsed
        ) {
            return false;
        }

        const range = selection.getRangeAt(0);

        if (!this.activeEditable.contains(range.commonAncestorContainer)) {
            return false;
        }

        const spacing = Number(value);

        if (!Number.isFinite(spacing)) {
            return false;
        }

        const bookmark = this.#getTextSelectionBookmark();
        const segments = this.#selectionTextNodeSegments(range);
        const shortcodes = this.#selectedInlineShortcodes(range);

        /*
         * Process from the end of the DOM selection backwards. Splitting a
         * text node therefore cannot invalidate offsets collected for an
         * earlier segment.
         */
        segments.reverse().forEach(({ node, start, end }) => {
            this.#wrapTextSegment(
                node,
                start,
                end,
                'letterSpacing',
                `${spacing}px`
            );
        });

        this.#formatInlineShortcodes(shortcodes, 'letterSpacing', spacing);

        this.activeEditable.normalize();

        if (bookmark) {
            this.#restoreTextSelectionBookmark(bookmark);
        }

        this.activeEditable.dispatchEvent(new InputEvent('input', {
            bubbles: true,
            inputType: 'formatLetterSpacing',
            data: String(spacing)
        }));

        this.#keepSelection(false);
        return true;
    }

    #selectionLineHeightTargets(range) {
        if (
            !(range instanceof Range)
            || !(this.activeEditable instanceof HTMLElement)
        ) {
            return [];
        }

        const blockSelector = [
            'p',
            'h1',
            'h2',
            'h3',
            'h4',
            'h5',
            'h6',
            'li',
            'blockquote',
            'pre',
            'div'
        ].join(',');

        const targets = new Set();

        if (range.collapsed) {
            const node = range.startContainer;
            const element = node.nodeType === Node.ELEMENT_NODE
                ? node
                : node.parentElement;
            const block = element?.closest?.(blockSelector);

            if (
                block instanceof HTMLElement
                && block !== this.activeEditable
                && this.activeEditable.contains(block)
            ) {
                targets.add(block);
            }

            return Array.from(targets);
        }

        for (const { node } of this.#selectionTextNodeSegments(range)) {
            const block = node.parentElement?.closest?.(blockSelector);

            if (
                block instanceof HTMLElement
                && block !== this.activeEditable
                && this.activeEditable.contains(block)
            ) {
                targets.add(block);
            }
        }

        return Array.from(targets);
    }

    #applyLineHeight(value) {
        if (!(this.activeEditable instanceof HTMLElement)) {
            return false;
        }

        if (!this.#restoreSelection()) {
            return false;
        }

        const selection = window.getSelection();

        if (!selection || selection.rangeCount === 0) {
            return false;
        }

        const range = selection.getRangeAt(0);

        if (!this.activeEditable.contains(range.commonAncestorContainer)) {
            return false;
        }

        const lineHeight = Number(value);

        if (!Number.isFinite(lineHeight) || lineHeight <= 0) {
            return false;
        }

        const bookmark = this.#getTextSelectionBookmark();
        const targets = this.#selectionLineHeightTargets(range);

        if (targets.length) {
            targets.forEach(target => {
                target.style.lineHeight = String(lineHeight);
            });
        } else {
            /*
             * Heading blocks use the heading itself as contenteditable, so
             * styling that outer element would not be persisted in
             * block.content. Wrap its inner content instead. The same fallback
             * also covers legacy text content made only of direct text nodes.
             */
            const wrapper = document.createElement('span');
            wrapper.style.lineHeight = String(lineHeight);

            const fragment = document.createDocumentFragment();

            while (this.activeEditable.firstChild) {
                fragment.append(this.activeEditable.firstChild);
            }

            wrapper.append(fragment);
            this.activeEditable.append(wrapper);
        }

        if (bookmark) {
            this.#restoreTextSelectionBookmark(bookmark);
        }

        this.activeEditable.dispatchEvent(new InputEvent('input', {
            bubbles: true,
            inputType: 'formatLineHeight',
            data: String(lineHeight)
        }));

        this.#keepSelection(false);
        return true;
    }

    #formattingSelectRow(label, values, onChange) {
        const row = document.createElement('label');
        row.className =
            'vhd-toolbar-menu-item vhd-toolbar-formatting-select-item';

        const text = document.createElement('span');
        text.className = 'vhd-toolbar-formatting-select-label';
        text.textContent = label;

        const select = document.createElement('select');
        select.className = 'vhd-toolbar-formatting-select';
        select.setAttribute('aria-label', label);

        values.forEach(([value, optionLabel]) => {
            const option = document.createElement('option');
            option.value = String(value);
            option.textContent = optionLabel;
            select.append(option);
        });

        select.addEventListener('mousedown', () => {
            this.#saveSelection();
        });

        select.addEventListener('click', event => {
            event.stopPropagation();
        });

        select.addEventListener('change', event => {
            event.stopPropagation();
            onChange(select.value);
            this.#closeMenus();
        });

        row.append(text, select);
        return row;
    }


    #additionalFormattingDropdown(colorControl, backgroundColorControl) {
        const wrapper = document.createElement('div');
        wrapper.className = 'vhd-toolbar-dropdown';

        const trigger = document.createElement('button');
        trigger.type = 'button';
        trigger.className = 'vhd-toolbar-button vhd-toolbar-dropdown-trigger';
        trigger.title = this.t.toolbar.moreFormatting;
        trigger.setAttribute('aria-label', this.t.toolbar.moreFormatting);
        trigger.setAttribute('aria-haspopup', 'true');
        trigger.setAttribute('aria-expanded', 'false');
        trigger.innerHTML = `
            <span class="vhd-toolbar-more-format-icon">A</span>
            <span class="vhd-toolbar-caret">▾</span>
        `;

        const menu = document.createElement('div');
        menu.className = 'vhd-toolbar-menu vhd-toolbar-formatting-menu';
        menu.hidden = true;

        const addCommand = (key, label, command, icon) => {
            if (this.disabledToolbarButtons.has(key)) {
                return;
            }

            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'vhd-toolbar-menu-item';
            button.title = label;
            button.setAttribute('aria-label', label);
            button.innerHTML = `
                <span class="vhd-toolbar-menu-icon">${icon}</span>
                <span>${label}</span>
            `;

            this.commandButtons.set(command, button);

            button.addEventListener('mousedown', event => {
                this.#saveSelection();
                event.preventDefault();

                if (this.#runExternalFormattingCommand(command, null)) {
                    this.#closeMenus();
                    return;
                }

                this.#restoreSelection();
                document.execCommand(command, false, null);
                this.#keepSelection();
                this.#closeMenus();
            });

            menu.append(button);
        };

        addCommand(
            'strike',
            this.t.toolbar.strike,
            'strikeThrough',
            '<s>S</s>'
        );

        addCommand(
            'superscript',
            this.t.toolbar.superscript,
            'superscript',
            '<span class="vhd-toolbar-script-icon">x<sup>2</sup></span>'
        );

        addCommand(
            'subscript',
            this.t.toolbar.subscript,
            'subscript',
            '<span class="vhd-toolbar-script-icon">x<sub>2</sub></span>'
        );

        const addColor = (key, label, control) => {
            if (this.disabledToolbarButtons.has(key)) {
                return;
            }

            const row = document.createElement('div');
            row.className = 'vhd-toolbar-menu-item vhd-toolbar-menu-color-item';

            const icon = document.createElement('span');
            icon.className = 'vhd-toolbar-menu-icon';

            const sourceSvg = control.querySelector('svg');
            if (sourceSvg) {
                icon.append(sourceSvg.cloneNode(true));
            }

            const text = document.createElement('span');
            text.textContent = label;
            text.className = 'vhd-toolbar-menu-color-label';

            control.classList.add('vhd-toolbar-color-control-menu');

            const colorInput = control.querySelector('input[type="color"]');

            const openColorPicker = event => {
                if (!(colorInput instanceof HTMLInputElement)) {
                    return;
                }

                /*
                 * The actual color input remains the source of truth, but the
                 * whole menu row is an activation target. Preserve the text
                 * selection before opening the native picker.
                 */
                this.#saveSelection();
                event?.preventDefault?.();

                try {
                    if (typeof colorInput.showPicker === 'function') {
                        colorInput.showPicker();
                    } else {
                        colorInput.click();
                    }
                } catch {
                    colorInput.click();
                }
            };

            row.addEventListener('mousedown', event => {
                if (
                    event.target === colorInput
                    || control.contains(event.target)
                ) {
                    return;
                }

                openColorPicker(event);
            });

            row.append(icon, text, control);
            menu.append(row);
        };

        addColor('textColor', this.t.toolbar.color, colorControl);
        addColor('backgroundColor', this.t.toolbar.backgroundColor, backgroundColorControl);

        if (!this.disabledToolbarButtons.has('letterSpacing')) {
            menu.append(
                this.#formattingSelectRow(
                    this.t.toolbar.letterSpacing,
                    [
                        ['0', '0 px'],
                        ['0.5', '0.5 px'],
                        ['1', '1 px'],
                        ['2', '2 px'],
                        ['3', '3 px']
                    ],
                    value => this.#applyLetterSpacing(value)
                )
            );
        }

        trigger.addEventListener('mousedown', event => {
            this.#saveSelection();
            event.preventDefault();

            const willOpen = menu.hidden;
            this.#closeMenus();

            if (willOpen) {
                menu.hidden = false;
                trigger.setAttribute('aria-expanded', 'true');
            }
        });

        wrapper.append(trigger, menu);

        if (!menu.children.length) {
            wrapper.hidden = true;
        }

        return wrapper;
    }

    #lineHeightDropdown() {
        return this.#dropdown(
            this.t.toolbar.lineHeight,
            '<span class="vhd-toolbar-line-height-icon">A↕</span>',
            ['1', '1.15', '1.25', '1.5', '1.75', '2'].map(value => ({
                label: value,
                icon: `<span style="line-height:${value}">A≡</span>`,
                action: () => this.#applyLineHeight(value)
            }))
        );
    }

    #letterSpacingDropdown() {
        return this.#dropdown(
            this.t.toolbar.letterSpacing,
            '<span class="vhd-toolbar-letter-spacing-icon">A↔</span>',
            ['0', '0.5', '1', '2', '3'].map(value => ({
                label: `${value} px`,
                icon: `<span style="letter-spacing:${value}px">Ab</span>`,
                action: () => this.#applyLetterSpacing(value)
            }))
        );
    }

    #plainTextToHtml(value = '') {
        const escape = text => String(text)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');

        return String(value)
            .replace(/\r\n?/g, '\n')
            .split(/\n[\t ]*\n+/)
            .map(paragraph => `<p>${paragraph.split('\n').map(escape).join('<br>') || '<br>'}</p>`)
            .join('');
    }

    #adaptHtmlToDocument(value = '') {
        const template = document.createElement('template');
        template.innerHTML = sanitizeHtml(value);

        template.content.querySelectorAll('*').forEach(element => {
            for (const attribute of Array.from(element.attributes)) {
                if (!['href', 'src', 'alt', 'title', 'colspan', 'rowspan'].includes(attribute.name.toLowerCase())) {
                    element.removeAttribute(attribute.name);
                }
            }
        });

        return template.innerHTML;
    }

    #armPasteSpecial(mode) {
        if (!(this.activeEditable instanceof HTMLElement)) {
            this.actions.status?.(this.t.pasteSpecial.placeCursor, 'info');
            return;
        }

        this.pendingPasteMode = mode;
        this.pasteSpecialTrigger?.classList.add('is-active');
        this.activeEditable.focus({ preventScroll: true });
        this.#restoreSelection();
        this.actions.status?.(this.t.pasteSpecial.ready, 'info');
    }

    #savedSelectionOffsets() {
        if (
            !(this.activeEditable instanceof HTMLElement)
            || !this.savedRange
        ) {
            return null;
        }

        const range = this.savedRange;
        const start = range.cloneRange();
        const end = range.cloneRange();

        try {
            start.selectNodeContents(this.activeEditable);
            start.setEnd(range.startContainer, range.startOffset);
            end.selectNodeContents(this.activeEditable);
            end.setEnd(range.endContainer, range.endOffset);
        } catch {
            return null;
        }

        return {
            start: start.toString().length,
            end: end.toString().length
        };
    }

    #pasteSpecialDropdown() {
        const dropdown = this.#dropdown(
            this.t.pasteSpecial.title,
            pasteIcon(),
            [
                { label: this.t.pasteSpecial.markdown, icon: '<strong>MD</strong>', action: () => this.#armPasteSpecial('markdown') },
                { label: this.t.pasteSpecial.html, icon: '<span class="vhd-paste-html-icon">&lt;/&gt;</span>', action: () => this.#armPasteSpecial('html') },
                { label: this.t.pasteSpecial.plainText, icon: '<strong>T</strong>', action: () => this.#armPasteSpecial('text') },
                { label: this.t.pasteSpecial.adapt, icon: '<strong>Aa</strong>', action: () => this.#armPasteSpecial('adapt') }
            ]
        );

        this.pasteSpecialTrigger = dropdown.querySelector('.vhd-toolbar-dropdown-trigger');
        return dropdown;
    }

    #loadCompositeStyles(initialStyles) {
        const normalize = styles => styles.map(style => ({
            ...style,
            revision: Math.max(1, Number.parseInt(style.revision, 10) || 1)
        }));

        if (Array.isArray(initialStyles)) {
            return normalize(structuredClone(initialStyles));
        }

        return [];
    }

    #persistCompositeStyles() {
        try {
            const result = this.actions.onCompositeStylesChange?.(
                structuredClone(this.compositeStyles)
            );

            if (result && typeof result.catch === 'function') {
                result.catch(() => this.actions.status?.(
                    this.t.compositeStyles.persistenceError,
                    'error'
                ));
            }
        } catch {
            this.actions.status?.(
                this.t.compositeStyles.persistenceError,
                'error'
            );
        }
    }

    #compositeStyleTarget(range = null) {
        if (!(this.activeEditable instanceof HTMLElement)) {
            return null;
        }

        const selection = window.getSelection();
        const activeRange = range
            ?? (selection?.rangeCount ? selection.getRangeAt(0) : null);
        let node = activeRange?.startContainer ?? this.activeEditable;

        if (node === this.activeEditable && activeRange) {
            node = this.activeEditable.childNodes[
                Math.min(activeRange.startOffset, this.activeEditable.childNodes.length - 1)
            ] || this.activeEditable;
        }

        const element = node?.nodeType === Node.ELEMENT_NODE
            ? node
            : node?.parentElement;
        const selector = 'p,h1,h2,h3,h4,h5,h6,blockquote,pre,li';
        const quote = element?.closest?.('blockquote');

        /*
         * A citation may contain paragraphs. In that case the composite style
         * must describe the enclosing quote, not only its inner paragraph.
         */
        if (quote && this.activeEditable.contains(quote)) {
            return quote;
        }

        const target = element?.closest?.(selector);

        if (target && this.activeEditable.contains(target)) {
            return target;
        }

        return this.activeEditable.matches(selector)
            ? this.activeEditable
            : this.activeEditable;
    }

    #compositeStyleTargets() {
        const selection = window.getSelection();

        if (!selection?.rangeCount || !(this.activeEditable instanceof HTMLElement)) {
            return [];
        }

        const range = selection.getRangeAt(0);
        const selector = 'p,h1,h2,h3,h4,h5,h6,blockquote,pre,li';
        const targets = [...this.activeEditable.querySelectorAll(selector)]
            .filter(element => {
                try {
                    return range.intersectsNode(element);
                } catch {
                    return false;
                }
            });

        if (this.activeEditable.matches(selector)) {
            targets.unshift(this.activeEditable);
        }

        if (!targets.length) {
            const target = this.#compositeStyleTarget(range);
            if (target) targets.push(target);
        }

        return [...new Set(targets)];
    }

    #captureCompositeStyle(name) {
        const target = this.#compositeStyleTarget();

        if (!(target instanceof HTMLElement)) {
            return null;
        }

        const selection = window.getSelection();
        const anchor = selection?.rangeCount
            ? selection.getRangeAt(0).startContainer
            : target;
        const anchorElement = anchor?.nodeType === Node.ELEMENT_NODE
            ? anchor
            : anchor?.parentElement;
        const inlineSource = anchorElement && target.contains(anchorElement)
            ? anchorElement
            : target;
        const computed = window.getComputedStyle(target);
        const inlineComputed = window.getComputedStyle(inlineSource);
        const typography = [
            'fontFamily', 'fontSize', 'fontWeight', 'fontStyle',
            'textDecorationLine', 'color', 'backgroundColor',
            'letterSpacing'
        ];
        const paragraph = [
            'lineHeight', 'textAlign', 'textIndent',
            'marginTop', 'marginBottom', 'paddingTop', 'paddingRight',
            'paddingBottom', 'paddingLeft', 'borderTop', 'borderRight',
            'borderBottom', 'borderLeft', 'borderRadius'
        ];
        const style = {};

        typography.forEach(property => {
            style[property] = inlineComputed[property];
        });
        paragraph.forEach(property => {
            style[property] = computed[property];
        });

        return {
            id: globalThis.crypto?.randomUUID?.()
                || `style-${Date.now()}-${Math.random().toString(16).slice(2)}`,
            name,
            element: target.tagName.toLowerCase(),
            style,
            dropCap: target.matches('p.vhd-drop-cap')
                ? {
                    lines: target.dataset.vhdDropCapLines || '3',
                    color: target.dataset.vhdDropCapColor || '#1f2937',
                    spacing: target.dataset.vhdDropCapSpacing || '6',
                    size: target.style.getPropertyValue('--vhd-drop-cap-size'),
                    lineHeight: target.style.getPropertyValue('--vhd-drop-cap-line-height'),
                    offset: target.style.getPropertyValue('--vhd-drop-cap-offset')
                }
                : null,
            quote: target.matches('blockquote')
                ? {
                    marks: target.dataset.vhdQuoteMarks || 'ornamental'
                }
                : null
        };
    }

    #replaceCompositeStyleElement(target, elementName) {
        const convertible = new Set([
            'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'blockquote'
        ]);
        const currentName = target?.tagName?.toLowerCase();

        if (
            !(target instanceof HTMLElement)
            || !convertible.has(currentName)
            || !convertible.has(elementName)
            || currentName === elementName
        ) {
            return target;
        }

        const replacement = document.createElement(elementName);

        [...target.attributes].forEach(attribute => {
            replacement.setAttribute(attribute.name, attribute.value);
        });

        while (target.firstChild) {
            replacement.append(target.firstChild);
        }

        target.replaceWith(replacement);
        return replacement;
    }

    #saveCurrentCompositeStyle() {
        if (!this.#restoreSelection()) {
            this.actions.status?.(this.t.compositeStyles.unavailable, 'info');
            return;
        }

        const name = window.prompt(this.t.compositeStyles.namePrompt)?.trim();
        if (!name) return;
        const style = this.#captureCompositeStyle(name);

        if (!style) {
            this.actions.status?.(this.t.compositeStyles.unavailable, 'info');
            return;
        }

        const existing = this.compositeStyles.findIndex(item =>
            item.name.localeCompare(name, undefined, { sensitivity: 'accent' }) === 0
        );

        if (existing >= 0) {
            style.id = this.compositeStyles[existing].id;
            style.revision = this.compositeStyles[existing].revision + 1;
            this.compositeStyles.splice(existing, 1, style);
            this.#offerCompositeStyleUpdate(style);
        } else {
            style.revision = 1;
            this.compositeStyles.push(style);
        }

        this.#persistCompositeStyles();
        this.actions.status?.(this.t.compositeStyles.saved, 'success');
    }

    #updateCompositeStyle(existingStyle) {
        if (!existingStyle || !this.#restoreSelection()) return;
        const updated = this.#captureCompositeStyle(existingStyle.name);
        if (!updated) return;
        updated.id = existingStyle.id;
        updated.revision = existingStyle.revision + 1;
        const index = this.compositeStyles.findIndex(style =>
            style.id === existingStyle.id
        );
        if (index < 0) return;
        this.compositeStyles.splice(index, 1, updated);
        this.#persistCompositeStyles();
        this.#offerCompositeStyleUpdate(updated);
        this.actions.status?.(this.t.compositeStyles.saved, 'success');
    }

    #applyCompositeStyleToTarget(style, initialTarget) {
        const target = this.#replaceCompositeStyleElement(
            initialTarget,
            style.element
        );
        const typography = [
            'fontFamily', 'fontSize', 'fontWeight', 'fontStyle',
            'textDecorationLine', 'color', 'backgroundColor',
            'lineHeight', 'letterSpacing'
        ];

        Object.entries(style.style ?? {}).forEach(([property, value]) => {
            target.style[property] = value;
        });

        if (style.quote && target.tagName === 'BLOCKQUOTE') {
            target.dataset.vhdQuoteMarks = style.quote.marks || 'ornamental';
        } else {
            delete target.dataset.vhdQuoteMarks;
        }

        target.dataset.vhdCompositeStyle = style.id;
        target.dataset.vhdCompositeStyleName = style.name;
        target.dataset.vhdCompositeStyleRevision = String(style.revision || 1);

        target.querySelectorAll('span,font').forEach(element => {
            typography.forEach(property => element.style.removeProperty(
                property.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`)
            ));
            if (!element.getAttribute('style')) element.removeAttribute('style');
        });

        const variables = [
            '--vhd-drop-cap-size',
            '--vhd-drop-cap-line-height',
            '--vhd-drop-cap-offset',
            '--vhd-drop-cap-color',
            '--vhd-drop-cap-spacing'
        ];

        if (style.dropCap && target.tagName === 'P') {
            target.classList.add('vhd-drop-cap');
            target.dataset.vhdDropCapLines = style.dropCap.lines;
            target.dataset.vhdDropCapColor = style.dropCap.color;
            target.dataset.vhdDropCapSpacing = style.dropCap.spacing;
            target.style.setProperty('--vhd-drop-cap-size', style.dropCap.size);
            target.style.setProperty('--vhd-drop-cap-line-height', style.dropCap.lineHeight);
            target.style.setProperty('--vhd-drop-cap-offset', style.dropCap.offset);
            target.style.setProperty('--vhd-drop-cap-color', style.dropCap.color);
            target.style.setProperty('--vhd-drop-cap-spacing', `${style.dropCap.spacing}px`);
        } else {
            target.classList.remove('vhd-drop-cap');
            delete target.dataset.vhdDropCapLines;
            delete target.dataset.vhdDropCapColor;
            delete target.dataset.vhdDropCapSpacing;
            variables.forEach(variable => target.style.removeProperty(variable));
        }

        return target;
    }

    #compositeStyleOccurrences(styleId) {
        const root = this.element.closest('.vhd') || document;
        return [...root.querySelectorAll('[data-vhd-composite-style]')]
            .filter(element => element.dataset.vhdCompositeStyle === styleId);
    }

    #dispatchCompositeStyleInputs(elements, styleId) {
        const editables = new Set();

        elements.forEach(element => {
            const editable = element.matches?.('[contenteditable="true"]')
                ? element
                : element.closest?.('[contenteditable="true"]');
            if (editable) editables.add(editable);
        });

        editables.forEach(editable => editable.dispatchEvent(new InputEvent('input', {
            bubbles: true,
            inputType: 'formatCompositeStyle',
            data: styleId
        })));
    }

    #updateCompositeStyleOccurrences(style, elements) {
        const updated = elements.map(element =>
            this.#applyCompositeStyleToTarget(style, element)
        );
        this.#dispatchCompositeStyleInputs(updated, style.id);
        this.updateActiveStates();
    }

    #offerCompositeStyleUpdate(style) {
        const occurrences = this.#compositeStyleOccurrences(style.id);
        if (!occurrences.length) return;
        const message = this.t.compositeStyles.updateAllPrompt
            .replace('%s', style.name)
            .replace('%d', String(occurrences.length));

        if (window.confirm(message)) {
            this.actions.remember?.();
            this.#updateCompositeStyleOccurrences(style, occurrences);
        }
    }

    #applyCompositeStyle(style) {
        if (!style || !this.#restoreSelection()) return;
        const targets = this.#compositeStyleTargets();
        const bookmark = this.#getTextSelectionBookmark();

        if (!targets.length) {
            this.actions.status?.(this.t.compositeStyles.unavailable, 'info');
            return;
        }

        this.actions.remember?.();
        targets.forEach(target => this.#applyCompositeStyleToTarget(style, target));

        this.activeEditable.dispatchEvent(new InputEvent('input', {
            bubbles: true,
            inputType: 'formatCompositeStyle',
            data: style.id
        }));
        this.#restoreTextSelectionBookmark(bookmark);
        this.#keepSelection(false);
    }

    reapplyCurrentCompositeStyle(updateAll = false) {
        const selection = window.getSelection();
        let node = selection?.anchorNode;
        if (node?.nodeType === Node.TEXT_NODE) node = node.parentElement;
        const element = node?.closest?.('[data-vhd-composite-style]');
        const style = element
            ? this.compositeStyles.find(item =>
                item.id === element.dataset.vhdCompositeStyle
            )
            : null;
        if (!element || !style) return;

        const bookmark = this.#getTextSelectionBookmark();
        this.actions.remember?.();

        if (updateAll) {
            this.#updateCompositeStyleOccurrences(
                style,
                this.#compositeStyleOccurrences(style.id)
            );
        } else {
            const updated = this.#applyCompositeStyleToTarget(style, element);
            this.#dispatchCompositeStyleInputs([updated], style.id);
        }

        this.#restoreTextSelectionBookmark(bookmark);
        this.updateActiveStates();
    }

    detachCurrentCompositeStyle() {
        const selection = window.getSelection();
        let node = selection?.anchorNode;
        if (node?.nodeType === Node.TEXT_NODE) node = node.parentElement;
        const element = node?.closest?.('[data-vhd-composite-style]');
        if (!element) return;
        this.actions.remember?.();
        delete element.dataset.vhdCompositeStyle;
        delete element.dataset.vhdCompositeStyleName;
        delete element.dataset.vhdCompositeStyleRevision;
        this.#dispatchCompositeStyleInputs([element], null);
        this.updateActiveStates();
    }

    #deleteCompositeStyle(style) {
        if (!style) return;
        const index = this.compositeStyles.findIndex(item => item.id === style.id);
        if (index < 0) return;
        this.compositeStyles.splice(index, 1);
        this.#persistCompositeStyles();
        this.updateActiveStates();
        this.actions.status?.(this.t.compositeStyles.deleted, 'success');
    }

    #compositeStylesDropdown() {
        const wrapper = document.createElement('div');
        wrapper.className = 'vhd-toolbar-dropdown';
        const trigger = document.createElement('button');
        trigger.type = 'button';
        trigger.className = 'vhd-toolbar-button vhd-toolbar-dropdown-trigger';
        trigger.title = this.t.compositeStyles.title;
        trigger.setAttribute('aria-label', this.t.compositeStyles.title);
        trigger.setAttribute('aria-haspopup', 'true');
        trigger.setAttribute('aria-expanded', 'false');
        trigger.innerHTML = `<strong>S</strong><span class="vhd-toolbar-caret">▾</span>`;
        const menu = document.createElement('div');
        menu.className = 'vhd-toolbar-menu';
        menu.hidden = true;

        const rebuild = (mode = 'main') => {
            menu.replaceChildren();
            const add = (label, action, disabled = false, close = true) => {
                const button = document.createElement('button');
                button.type = 'button';
                button.className = 'vhd-toolbar-menu-item';
                button.textContent = label;
                button.disabled = disabled;
                button.addEventListener('mousedown', event => {
                    event.preventDefault();
                    action?.();
                    if (close) this.#closeMenus();
                });
                menu.append(button);
            };

            const styles = this.compositeStyles
                .slice()
                .sort((a, b) => a.name.localeCompare(b.name));

            if (mode === 'update' || mode === 'delete') {
                styles.forEach(style => add(
                    style.name,
                    () => mode === 'update'
                        ? this.#updateCompositeStyle(style)
                        : this.#deleteCompositeStyle(style)
                ));
                add(this.t.compositeStyles.back, () => rebuild('main'), false, false);
                return;
            }

            styles.forEach(style => add(style.name, () => this.#applyCompositeStyle(style)));

            if (!this.compositeStyles.length) {
                add(this.t.compositeStyles.empty, null, true);
            }

            add(this.t.compositeStyles.save, () => this.#saveCurrentCompositeStyle());
            add(this.t.compositeStyles.update, () => rebuild('update'), !styles.length, false);
            add(this.t.compositeStyles.delete, () => rebuild('delete'), !styles.length, false);
        };

        trigger.addEventListener('mousedown', event => {
            this.#saveSelection();
            event.preventDefault();
            const willOpen = menu.hidden;
            this.#closeMenus();
            if (willOpen) {
                rebuild();
                menu.hidden = false;
                trigger.setAttribute('aria-expanded', 'true');
            }
        });

        wrapper.append(trigger, menu);
        return wrapper;
    }

    handleSpecialPaste(event, element) {
        if (!this.pendingPasteMode || element !== this.activeEditable) {
            return false;
        }

        event.preventDefault();
        const mode = this.pendingPasteMode;
        this.pendingPasteMode = null;
        this.pasteSpecialTrigger?.classList.remove('is-active');

        const text = event.clipboardData?.getData('text/plain') ?? '';
        const clipboardHtml = event.clipboardData?.getData('text/html') ?? '';
        let html = '';

        if (mode === 'markdown') {
            html = markdownToHtml(text);
        } else if (mode === 'html') {
            html = clipboardHtml || text;
        } else if (mode === 'adapt') {
            html = this.#adaptHtmlToDocument(clipboardHtml || this.#plainTextToHtml(text));
        } else {
            html = this.#plainTextToHtml(text);
        }

        html = sanitizeHtml(html);

        if (!html.trim()) {
            this.actions.status?.(this.t.pasteSpecial.empty, 'info');
            return true;
        }

        if (
            html.includes('<table')
            && this.actions.insertStructuredPaste?.(
                html,
                element,
                this.#savedSelectionOffsets()
            ) === true
        ) {
            this.actions.status?.(this.t.pasteSpecial.success, 'success');
            return true;
        }

        this.insertAtCursor(html, { html: true });
        this.actions.status?.(this.t.pasteSpecial.success, 'success');
        return true;
    }


    #dropdown(label, iconHtml, items, stateKey = null) {
        const wrapper = document.createElement('div');
        wrapper.className = 'vhd-toolbar-dropdown';

        const trigger = document.createElement('button');
        trigger.type = 'button';
        trigger.className = 'vhd-toolbar-button vhd-toolbar-dropdown-trigger';
        trigger.title = label;
        trigger.setAttribute('aria-label', label);
        trigger.setAttribute('aria-haspopup', 'true');
        trigger.setAttribute('aria-expanded', 'false');
        trigger.innerHTML = `${iconHtml}<span class="vhd-toolbar-caret">▾</span>`;

        const menu = document.createElement('div');
        menu.className = 'vhd-toolbar-menu';
        menu.hidden = true;

        for (const item of items) {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'vhd-toolbar-menu-item';
            button.title = item.label;
            button.setAttribute('aria-label', item.label);
            button.innerHTML = item.icon
                ? `<span class="vhd-toolbar-menu-icon">${item.icon}</span><span>${item.label}</span>`
                : `<span>${item.label}</span>`;

            button.addEventListener('mousedown', event => {
                event.preventDefault();
                if (stateKey === 'split') return;
                this.#restoreSelection();
                item.action();
                this.#keepSelection();
                this.#closeMenus();
            });
            if (stateKey === 'split') {
                button.addEventListener('click', () => {
                    this.#closeMenus();
                    if (this.#restoreSelection()) item.action();
                });
            }

            menu.append(button);
        }

        const toggle = () => {
            this.#saveSelection();
            const willOpen = menu.hidden;
            this.#closeMenus();
            if (willOpen) {
                menu.hidden = false;
                trigger.setAttribute('aria-expanded', 'true');
            }
        };
        trigger.addEventListener('mousedown', event => {
            event.preventDefault();
            if (stateKey !== 'split') toggle();
        });
        if (stateKey === 'split') trigger.addEventListener('click', toggle);

        if (stateKey === 'alignment') {
            this.alignmentTrigger = trigger;
        }

        if (stateKey === 'list') {
            this.listTrigger = trigger;
        }

        wrapper.append(trigger, menu);
        return wrapper;
    }


    registerPluginButton(definition, context = {}) {
        if (!definition || typeof definition !== 'object') {
            throw new TypeError(
                'Vanilla HTML Designer: toolbar button definition must be an object.'
            );
        }

        const id = String(definition.id ?? '').trim();
        const label = String(definition.label ?? '').trim();

        if (!id || !label || typeof definition.action !== 'function') {
            throw new Error(
                'Vanilla HTML Designer: plugin toolbar button requires id, label and action.'
            );
        }

        const fullId = `${context.plugin || 'plugin'}:${id}`;

        if (
            this.element.querySelector(
                `[data-vhd-plugin-toolbar-id="${CSS.escape(fullId)}"]`
            )
        ) {
            throw new Error(
                `Vanilla HTML Designer: toolbar button "${fullId}" already exists.`
            );
        }

        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'vhd-toolbar-button vhd-plugin-toolbar-button';
        button.dataset.vhdPluginToolbarId = fullId;
        button.title = label;
        button.setAttribute('aria-label', label);

        if (definition.icon) {
            button.innerHTML = String(definition.icon);
        } else {
            button.textContent = String(definition.text ?? label.slice(0, 1));
        }

        button.addEventListener('mousedown', event => {
            this.#saveSelection();
            event.preventDefault();
        });

        button.addEventListener('click', event => {
            event.preventDefault();
            event.stopPropagation();
            this.#closeMenus();

            definition.action({
                editable: this.activeEditable
            });
        });

        const customActions = this.element.querySelector(
            '[data-vhd-toolbar-key="customActions"]'
        );
        const targetRow = customActions?.closest('.vhd-toolbar-row')
            || this.element.querySelector('.vhd-toolbar-row-secondary');

        if (targetRow) {
            targetRow.insertBefore(button, customActions || null);
        }

        this.#cleanupToolbarSeparators();

        return button;
    }

    #closeMenus() {
        this.element.querySelectorAll('.vhd-toolbar-menu').forEach(menu => {
            menu.hidden = true;
        });

        this.element.querySelectorAll('.vhd-toolbar-dropdown-trigger').forEach(trigger => {
            trigger.setAttribute('aria-expanded', 'false');
        });
    }

    #applyList(ordered, styleType) {
        const selection = window.getSelection();

        if (!selection?.rangeCount) {
            return;
        }

        const targetTag = ordered ? 'ol' : 'ul';
        const range = selection.getRangeAt(0);
        const segments = this.#selectionTextNodeSegments(range);
        const selectedLists = new Set();

        segments.forEach(({ node }) => {
            const list = node.parentElement?.closest?.('ol,ul');

            if (list && this.activeEditable?.contains(list)) {
                selectedLists.add(list);
            }
        });

        let anchor = selection.anchorNode;

        if (anchor?.nodeType === Node.TEXT_NODE) {
            anchor = anchor.parentElement;
        }

        const anchorList = anchor?.closest?.('ol,ul');

        if (anchorList && this.activeEditable?.contains(anchorList)) {
            selectedLists.add(anchorList);
        }

        const selectionAlreadyUsesTargetList = selectedLists.size > 0
            && [...selectedLists].every(list =>
                list.tagName.toLowerCase() === targetTag
            )
            && (
                range.collapsed
                || segments.every(({ node }) =>
                    node.parentElement?.closest?.('ol,ul')
                        ?.tagName.toLowerCase() === targetTag
                )
            );

        if (!selectionAlreadyUsesTargetList) {
            document.execCommand(
                ordered ? 'insertOrderedList' : 'insertUnorderedList',
                false,
                null
            );

            selectedLists.clear();

            if (selection.rangeCount) {
                this.#selectionTextNodeSegments(selection.getRangeAt(0))
                    .forEach(({ node }) => {
                        const list = node.parentElement?.closest?.(targetTag);

                        if (list && this.activeEditable?.contains(list)) {
                            selectedLists.add(list);
                        }
                    });
            }

            anchor = selection.anchorNode;

            if (anchor?.nodeType === Node.TEXT_NODE) {
                anchor = anchor.parentElement;
            }

            const convertedList = anchor?.closest?.(targetTag);

            if (convertedList && this.activeEditable?.contains(convertedList)) {
                selectedLists.add(convertedList);
            }
        }

        let changed = false;

        selectedLists.forEach(list => {
            if (list.tagName.toLowerCase() !== targetTag) {
                return;
            }

            if (list.style.listStyleType !== styleType) {
                changed = true;
            }

            list.style.listStyleType = styleType;
            changed = this.#removeLeadingListDashes(list) || changed;
        });

        if (changed || !selectionAlreadyUsesTargetList) {
            this.activeEditable?.dispatchEvent(new InputEvent('input', {
                bubbles: true,
                inputType: 'formatList',
                data: styleType
            }));
        }
    }

    #removeLeadingListDashes(list) {
        let changed = false;

        list.querySelectorAll(':scope > li').forEach(item => {
            const walker = document.createTreeWalker(
                item,
                NodeFilter.SHOW_TEXT
            );
            let textNode = walker.nextNode();
            const leadingWhitespaceNodes = [];

            while (textNode && !textNode.data.trim()) {
                leadingWhitespaceNodes.push(textNode);
                textNode = walker.nextNode();
            }

            if (!textNode) {
                return;
            }

            const cleaned = textNode.data.replace(
                /^[\s\u00a0]*[-‐‑‒–—][\s\u00a0]+/u,
                ''
            );

            if (cleaned !== textNode.data) {
                leadingWhitespaceNodes.forEach(node => node.remove());
                textNode.data = cleaned;
                changed = true;
            }
        });

        return changed;
    }

    #clearListFormatting() {
        const selection = window.getSelection();

        if (!selection?.rangeCount) {
            return;
        }

        let node = selection.anchorNode;

        if (node?.nodeType === Node.TEXT_NODE) {
            node = node.parentElement;
        }

        let list = node?.closest?.('ol,ul');

        if (!list && !selection.isCollapsed) {
            const segment = this.#selectionTextNodeSegments(
                selection.getRangeAt(0)
            ).find(({ node }) => node.parentElement?.closest?.('ol,ul'));

            list = segment?.node.parentElement?.closest?.('ol,ul');
        }

        if (!list || !this.activeEditable?.contains(list)) {
            return;
        }

        document.execCommand(
            list.tagName === 'OL'
                ? 'insertOrderedList'
                : 'insertUnorderedList',
            false,
            null
        );

        this.activeEditable.dispatchEvent(new InputEvent('input', {
            bubbles: true,
            inputType: 'formatList',
            data: null
        }));
    }


    #clearFormatting() {
        const editable = this.activeEditable;

        if (!(editable instanceof HTMLElement) || editable.contentEditable !== 'true') {
            return;
        }

        if (!this.#restoreSelection()) {
            return;
        }

        const selection = window.getSelection();

        if (!selection || selection.rangeCount === 0 || selection.isCollapsed) {
            return;
        }

        const range = selection.getRangeAt(0);

        if (!editable.contains(range.commonAncestorContainer)) {
            return;
        }

        const selectedContent = range.cloneContents();
        const plainText = selectedContent.querySelector('shortcode')
            ? shortcodePlainText(selectedContent) : selection.toString();
        const lines = plainText.replace(/\r\n?/g, '\n').split('\n');

        if (/^H[1-6]$/.test(editable.tagName)) {
            const container = document.createElement('div');
            const beforeRange = range.cloneRange();
            const afterRange = range.cloneRange();

            beforeRange.selectNodeContents(editable);
            beforeRange.setEnd(range.startContainer, range.startOffset);
            container.append(beforeRange.cloneContents());
            const beforeHtml = serializeShortcodes(container);

            container.replaceChildren();
            afterRange.selectNodeContents(editable);
            afterRange.setStart(range.endContainer, range.endOffset);
            container.append(afterRange.cloneContents());

            if (this.#runExternalFormattingCommand('clearFormatting', {
                plainText,
                beforeHtml,
                afterHtml: serializeShortcodes(container)
            })) {
                return;
            }
        }

        const fragment = document.createDocumentFragment();
        const insertedNodes = [];

        lines.forEach((line, index) => {
            if (index > 0) {
                const breakElement = document.createElement('br');
                fragment.append(breakElement);
                insertedNodes.push(breakElement);
            }

            if (line) {
                const content = shortcodeTextFragment(line);
                insertedNodes.push(...content.childNodes);
                fragment.append(content);
            }
        });

        const structuralSelector = [
            'h1',
            'h2',
            'h3',
            'h4',
            'h5',
            'h6',
            'blockquote',
            'pre',
            'code',
            'ol',
            'ul',
            'li',
            'p[style]',
            'p[class]',
            'div[style]',
            'div[class]'
        ].join(',');
        const structuralElement = [...editable.querySelectorAll(structuralSelector)]
            .find(element => {
                try {
                    return range.intersectsNode(element);
                } catch {
                    return false;
                }
            });

        let resultRange = document.createRange();

        if (structuralElement) {
            const beforeRange = range.cloneRange();
            const afterRange = range.cloneRange();
            beforeRange.selectNodeContents(editable);
            beforeRange.setEnd(range.startContainer, range.startOffset);
            afterRange.selectNodeContents(editable);
            afterRange.setStart(range.endContainer, range.endOffset);

            const before = beforeRange.cloneContents();
            const after = afterRange.cloneContents();
            const removeEmptyStructuralBoundary = (content, edge) => {
                const boundaryElement = () => edge === 'start'
                    ? content.firstElementChild
                    : content.lastElementChild;
                let element = boundaryElement();

                while (
                    element
                    && !element.textContent.trim()
                    && !element.querySelector(
                        'img,video,iframe,table,hr,shortcode'
                    )
                ) {
                    element.remove();
                    element = boundaryElement();
                }
            };

            removeEmptyStructuralBoundary(before, 'end');
            removeEmptyStructuralBoundary(after, 'start');

            const paragraph = document.createElement('p');
            paragraph.append(fragment);

            if (!paragraph.childNodes.length) {
                paragraph.append(document.createElement('br'));
            }

            editable.replaceChildren(before, paragraph, after);
            resultRange.selectNodeContents(paragraph);
        } else {
            range.deleteContents();
            range.insertNode(fragment);

            if (insertedNodes.length) {
                resultRange.setStartBefore(insertedNodes[0]);
                resultRange.setEndAfter(insertedNodes.at(-1));
            } else {
                resultRange.setStart(range.startContainer, range.startOffset);
                resultRange.collapse(true);
            }
        }

        selection.removeAllRanges();
        selection.addRange(resultRange);
        this.savedRange = resultRange.cloneRange();

        editable.dispatchEvent(new InputEvent('input', {
            bubbles: true,
            inputType: 'formatRemove',
            data: null
        }));
        this.#keepSelection();
    }

    #applyIndent(command) {
        if (
            !(this.activeEditable instanceof HTMLElement)
            || !['indent', 'outdent'].includes(command)
        ) {
            return;
        }

        if (!this.#restoreSelection()) {
            return;
        }

        const selection = window.getSelection();

        if (!selection || selection.rangeCount === 0) {
            return;
        }

        const range = selection.getRangeAt(0);
        const blockSelector = 'p,div,li,h1,h2,h3,h4,h5,h6';
        const targets = [];

        const addTarget = element => {
            if (
                element instanceof HTMLElement
                && this.activeEditable.contains(element)
                && !targets.includes(element)
            ) {
                targets.push(element);
            }
        };

        const closestBlock = node => {
            const element = node?.nodeType === Node.TEXT_NODE
                ? node.parentElement
                : node;

            if (!(element instanceof HTMLElement)) {
                return null;
            }

            if (element === this.activeEditable) {
                return this.activeEditable;
            }

            return element.closest(blockSelector);
        };

        const startBlock = closestBlock(range.startContainer);
        const endBlock = closestBlock(range.endContainer);

        if (
            startBlock instanceof HTMLLIElement
            || endBlock instanceof HTMLLIElement
        ) {
            document.execCommand(command, false, null);

            this.activeEditable.dispatchEvent(new InputEvent('input', {
                bubbles: true,
                inputType: command === 'indent'
                    ? 'formatIndent'
                    : 'formatOutdent',
                data: null
            }));

            this.#keepSelection();
            return;
        }

        if (range.collapsed) {
            addTarget(startBlock);
        } else {
            const candidates = this.activeEditable.querySelectorAll(blockSelector);

            candidates.forEach(element => {
                try {
                    if (range.intersectsNode(element)) {
                        addTarget(element);
                    }
                } catch (error) {
                    // Ignore nodes that cannot be intersected by the current range.
                }
            });

            if (!targets.length) {
                addTarget(startBlock);
                addTarget(endBlock);
            }
        }

        if (!targets.length) {
            addTarget(this.activeEditable);
        }

        const step = 2;

        targets.forEach(element => {
            const current = Number.parseFloat(
                element.style.marginLeft || getComputedStyle(element).marginLeft || '0'
            ) || 0;

            const currentRem = current / (
                Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || 16
            );

            const next = command === 'indent'
                ? currentRem + step
                : Math.max(0, currentRem - step);

            if (next <= 0) {
                element.style.removeProperty('margin-left');
            } else {
                element.style.marginLeft = `${next}rem`;
            }
        });

        this.activeEditable.dispatchEvent(new InputEvent('input', {
            bubbles: true,
            inputType: command === 'indent'
                ? 'formatIndent'
                : 'formatOutdent',
            data: null
        }));

        this.#keepSelection();
    }

    #applyAlignment(alignment) {
        if (!['left', 'center', 'right', 'justify'].includes(alignment)) {
            return;
        }

        if (this.#runExternalFormattingCommand('alignment', alignment)) {
            return;
        }

        if (!(this.activeEditable instanceof HTMLElement)) {
            return;
        }

        if (!this.#restoreSelection()) {
            return;
        }

        const selection = window.getSelection();

        if (!selection || selection.rangeCount === 0) {
            return;
        }

        const range = selection.getRangeAt(0);
        const blockSelector = 'p,div,li,blockquote,h1,h2,h3,h4,h5,h6';
        const targets = [];

        const addTarget = element => {
            if (
                element instanceof HTMLElement
                && this.activeEditable.contains(element)
                && !targets.includes(element)
            ) {
                targets.push(element);
            }
        };

        const closestBlock = node => {
            const element = node?.nodeType === Node.TEXT_NODE
                ? node.parentElement
                : node;

            if (!(element instanceof HTMLElement)) {
                return null;
            }

            if (element === this.activeEditable) {
                return this.activeEditable;
            }

            const block = element.closest(blockSelector);

            return block && this.activeEditable.contains(block)
                ? block
                : this.activeEditable;
        };

        if (range.collapsed) {
            addTarget(closestBlock(range.startContainer));
        } else {
            const walker = document.createTreeWalker(
                this.activeEditable,
                NodeFilter.SHOW_ELEMENT,
                {
                    acceptNode: node => {
                        if (
                            !(node instanceof HTMLElement)
                            || !node.matches(blockSelector)
                        ) {
                            return NodeFilter.FILTER_SKIP;
                        }

                        try {
                            return range.intersectsNode(node)
                                ? NodeFilter.FILTER_ACCEPT
                                : NodeFilter.FILTER_SKIP;
                        } catch {
                            return NodeFilter.FILTER_SKIP;
                        }
                    }
                }
            );

            let node;

            while ((node = walker.nextNode())) {
                /*
                 * Keep the deepest paragraph-like nodes. Applying alignment
                 * to a parent and its child at the same time is unnecessary
                 * and can make nested rich text harder to edit.
                 */
                const hasMatchingChild = [...node.querySelectorAll(blockSelector)]
                    .some(child => {
                        try {
                            return range.intersectsNode(child);
                        } catch {
                            return false;
                        }
                    });

                if (!hasMatchingChild) {
                    addTarget(node);
                }
            }

            if (!targets.length) {
                addTarget(closestBlock(range.startContainer));
                addTarget(closestBlock(range.endContainer));
            }
        }

        if (!targets.length) {
            addTarget(this.activeEditable);
        }

        for (const target of targets) {
            target.style.textAlign = alignment;
        }

        this.activeEditable.dispatchEvent(new InputEvent('input', {
            bubbles: true,
            inputType: 'formatJustify',
            data: null
        }));

        this.#keepSelection(false);
        this.updateActiveStates();
    }

    #toggleQuote() {
        const selection = window.getSelection();

        if (!selection || selection.rangeCount === 0) {
            return;
        }

        let node = selection.anchorNode;

        if (node?.nodeType === Node.TEXT_NODE) {
            node = node.parentElement;
        }

        if (!(node instanceof HTMLElement)) {
            return;
        }

        const blockquote = node.closest('blockquote');

        if (blockquote && this.activeEditable?.contains(blockquote)) {
            const parent = blockquote.parentNode;

            while (blockquote.firstChild) {
                parent.insertBefore(blockquote.firstChild, blockquote);
            }

            blockquote.remove();
        } else {
            document.execCommand('formatBlock', false, 'blockquote');
        }

        this.activeEditable?.dispatchEvent(new InputEvent('input', {
            bubbles: true,
            inputType: 'formatBlock',
            data: null
        }));

        this.updateActiveStates();
    }

    #emojiDropdown() {
        const wrapper = document.createElement('span');
        wrapper.className = 'vhd-toolbar-dropdown';

        const trigger = document.createElement('button');
        trigger.type = 'button';
        trigger.className = 'vhd-toolbar-button';
        trigger.textContent = '😀';
        trigger.title = this.t.toolbar.emoji;
        trigger.setAttribute('aria-label', this.t.toolbar.emoji);
        trigger.setAttribute('aria-haspopup', 'true');
        trigger.setAttribute('aria-expanded', 'false');

        const menu = document.createElement('span');
        menu.className = 'vhd-toolbar-menu vhd-emoji-picker';
        menu.hidden = true;

        const tabs = document.createElement('span');
        tabs.className = 'vhd-emoji-tabs';

        const panel = document.createElement('span');
        panel.className = 'vhd-emoji-panel';

        const language = document.documentElement.lang?.toLowerCase().startsWith('fr') ? 'fr' : 'en';

        const renderCategory = category => {
            panel.replaceChildren();

            category.emojis.forEach(emoji => {
                const button = document.createElement('button');
                button.type = 'button';
                button.className = 'vhd-emoji-button';
                button.textContent = emoji;
                button.title = emoji;
                button.setAttribute('aria-label', emoji);

                button.addEventListener('mousedown', event => event.preventDefault());
                button.addEventListener('click', () => {
                    this.#insertEmoji(emoji);
                    menu.hidden = true;
                    trigger.setAttribute('aria-expanded', 'false');
                });

                panel.append(button);
            });

            tabs.querySelectorAll('.vhd-emoji-tab').forEach(button => {
                button.classList.toggle('is-active', button.dataset.category === category.id);
            });
        };

        emojiCategories.forEach(category => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'vhd-emoji-tab';
            button.dataset.category = category.id;
            button.textContent = category.icon;
            button.title = category.label[language] || category.label.en;
            button.setAttribute('aria-label', category.label[language] || category.label.en);

            button.addEventListener('mousedown', event => event.preventDefault());
            button.addEventListener('click', event => {
                event.stopPropagation();
                renderCategory(category);
            });

            tabs.append(button);
        });

        menu.append(tabs, panel);
        renderCategory(emojiCategories[0]);

        trigger.addEventListener('mousedown', () => this.#saveSelection());
        trigger.addEventListener('click', event => {
            event.stopPropagation();
            const open = menu.hidden;
            this.#closeMenus();
            menu.hidden = !open;
            trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
        });

        wrapper.append(trigger, menu);
        return wrapper;
    }

    #saveSelection() {
        const selection = window.getSelection();

        if (!selection || selection.rangeCount === 0 || !this.activeEditable) {
            return;
        }

        const range = selection.getRangeAt(0);

        if (this.activeEditable.contains(range.commonAncestorContainer)) {
            this.savedRange = range.cloneRange();
        }
    }

    #restoreSelection() {
        if (
            !(this.activeEditable instanceof HTMLElement)
            || !this.savedRange
            || !this.activeEditable.contains(this.savedRange.commonAncestorContainer)
        ) {
            return false;
        }

        const selection = window.getSelection();

        if (!selection) {
            return false;
        }

        selection.removeAllRanges();
        selection.addRange(this.savedRange.cloneRange());
        return true;
    }

    #getTextSelectionBookmark() {
        if (!(this.activeEditable instanceof HTMLElement)) {
            return null;
        }

        const selection = window.getSelection();

        if (!selection || selection.rangeCount === 0) {
            return null;
        }

        const range = selection.getRangeAt(0);

        if (!this.activeEditable.contains(range.commonAncestorContainer)) {
            return null;
        }

        const beforeStart = range.cloneRange();
        beforeStart.selectNodeContents(this.activeEditable);
        beforeStart.setEnd(range.startContainer, range.startOffset);

        const beforeEnd = range.cloneRange();
        beforeEnd.selectNodeContents(this.activeEditable);
        beforeEnd.setEnd(range.endContainer, range.endOffset);

        return {
            start: beforeStart.toString().length,
            end: beforeEnd.toString().length
        };
    }

    #restoreTextSelectionBookmark(bookmark) {
        if (
            !bookmark
            || !(this.activeEditable instanceof HTMLElement)
        ) {
            return false;
        }

        const walker = document.createTreeWalker(
            this.activeEditable,
            NodeFilter.SHOW_TEXT
        );

        const range = document.createRange();
        let node;
        let offset = 0;
        let startSet = false;
        let endSet = false;

        while ((node = walker.nextNode())) {
            const nextOffset = offset + node.textContent.length;

            if (!startSet && bookmark.start <= nextOffset) {
                range.setStart(
                    node,
                    Math.max(0, bookmark.start - offset)
                );
                startSet = true;
            }

            if (!endSet && bookmark.end <= nextOffset) {
                range.setEnd(
                    node,
                    Math.max(0, bookmark.end - offset)
                );
                endSet = true;
                break;
            }

            offset = nextOffset;
        }

        if (!startSet || !endSet) {
            return false;
        }

        const selection = window.getSelection();

        if (!selection) {
            return false;
        }

        selection.removeAllRanges();
        selection.addRange(range);
        this.savedRange = range.cloneRange();

        return true;
    }

    #keepSelection(updateState = true) {
        const selection = window.getSelection();

        if (
            selection
            && selection.rangeCount > 0
            && this.activeEditable instanceof HTMLElement
        ) {
            const range = selection.getRangeAt(0);

            if (this.activeEditable.contains(range.commonAncestorContainer)) {
                this.savedRange = range.cloneRange();
            }
        }

        this.activeEditable?.focus({ preventScroll: true });
        this.#restoreSelection();

        if (updateState) {
            this.updateActiveStates();
        }
    }

    insertAtCursor(content, options = {}) {
        const html = options.html === true;

        if (!(this.activeEditable instanceof HTMLElement)) {
            return false;
        }

        const selection = window.getSelection();
        let range = this.savedRange?.cloneRange() ?? null;

        if (!range || !this.activeEditable.contains(range.commonAncestorContainer)) {
            range = document.createRange();
            range.selectNodeContents(this.activeEditable);
            range.collapse(false);
        }

        const startElement = range.startContainer.nodeType === Node.ELEMENT_NODE
            ? range.startContainer : range.startContainer.parentElement;
        const shortcodeCaret = startElement?.closest('[data-vhd-shortcode-caret]');

        /*
         * The invisible caret placed after a protected shortcode is only an
         * editing aid. After Enter, browsers may clone it onto the new line.
         * Always insert outside that narrow marker so block shortcodes cannot
         * become children of its three-pixel box.
         */
        if (shortcodeCaret && this.activeEditable.contains(shortcodeCaret)) {
            range.setStartAfter(shortcodeCaret);
            range.collapse(true);
        }
        const token = startElement?.closest('[data-vhd-shortcode]');
        if (token) {
            range.setStartAfter(token);
            range.collapse(true);
        }

        if (html) {
            const rangeElement = range.startContainer.nodeType === Node.ELEMENT_NODE
                ? range.startContainer
                : range.startContainer.parentElement;
            const emptyLine = rangeElement?.closest?.('p, div');
            const placeholderOnly = emptyLine
                && emptyLine !== this.activeEditable
                && this.activeEditable.contains(emptyLine)
                && emptyLine.textContent.replace(/\u200b/g, '').trim() === ''
                && [...emptyLine.childNodes].every(node =>
                    (node.nodeType === Node.ELEMENT_NODE && node.tagName === 'BR')
                    || (node.nodeType === Node.TEXT_NODE && node.textContent.replace(/\u200b/g, '') === '')
                );

            if (placeholderOnly) {
                emptyLine.replaceChildren();
                range.setStart(emptyLine, 0);
                range.collapse(true);
            }
        }

        range.deleteContents();

        let lastNode;

        if (html) {
            const template = document.createElement('template');
            template.innerHTML = String(content ?? '');
            const fragment = template.content;

            /*
             * Unknown shortcode elements such as <pdf_id> are inline from the
             * browser's point of view. Pressing Enter immediately after one may
             * therefore create an empty clone around the new caret position.
             * Do not insert a second identical shortcode inside that clone.
             */
            const insertedElements = Array.from(fragment.children);
            const insertedRoot = insertedElements.length === 1
                ? insertedElements[0]
                : null;
            const insertedTag = insertedRoot?.tagName ?? '';
            const isCustomTag = insertedTag.includes('-')
                || insertedTag.includes('_');

            if (isCustomTag) {
                let ancestor = range.startContainer instanceof Element
                    ? range.startContainer
                    : range.startContainer.parentElement;

                while (
                    ancestor
                    && ancestor !== this.activeEditable
                    && ancestor.tagName !== insertedTag
                ) {
                    ancestor = ancestor.parentElement;
                }

                if (ancestor && ancestor !== this.activeEditable) {
                    const clone = ancestor.cloneNode(true);

                    clone.querySelectorAll('br').forEach(node => node.remove());

                    if (clone.textContent.trim() === '' && clone.children.length === 0) {
                        range.selectNode(ancestor);
                        range.deleteContents();
                    } else {
                        range.setStartAfter(ancestor);
                        range.collapse(true);
                    }
                }
            }

            lastNode = fragment.lastChild;
            range.insertNode(fragment);
        } else {
            lastNode = document.createTextNode(String(content ?? ''));
            range.insertNode(lastNode);
        }

        if (lastNode) {
            range.setStartAfter(lastNode);
        }
        range.collapse(true);

        selection.removeAllRanges();
        selection.addRange(range);
        this.savedRange = range.cloneRange();

        this.activeEditable.dispatchEvent(new InputEvent('input', {
            bubbles: true,
            inputType: html ? 'insertHTML' : 'insertText',
            data: html ? null : String(content ?? '')
        }));

        this.activeEditable.focus();
        this.updateActiveStates();
        return true;
    }

    setShortcodeMode(mode) {
        if (!this.shortcodeModeButton) {
            return;
        }

        const rendered = mode === 'rendered';
        const label = rendered
            ? this.t.shortcodes.rendered
            : this.t.shortcodes.source;
        this.shortcodeModeButton.dataset.mode = rendered ? 'rendered' : 'shortcode';
        this.shortcodeModeButton.innerHTML = shortcodeModeIcon(
            rendered ? 'rendered' : 'shortcode'
        );
        this.shortcodeModeButton.title = label;
        this.shortcodeModeButton.setAttribute('aria-label', label);
        this.shortcodeModeButton.setAttribute('aria-pressed', String(rendered));
        this.shortcodeModeButton.classList.toggle('is-active', rendered);
    }

    #shortcodeModeControl() {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'vhd-toolbar-button vhd-shortcode-mode-button';
        button.disabled = !this.actions.canRenderShortcodes;

        if (button.disabled) {
            button.title = this.t.shortcodes.unavailable;
            button.setAttribute('aria-label', this.t.shortcodes.unavailable);
        }

        button.addEventListener('mousedown', event => {
            this.#saveSelection();
            event.preventDefault();
        });

        button.addEventListener('click', () => {
            if (button.disabled) {
                return;
            }

            const mode = button.dataset.mode === 'rendered'
                ? 'shortcode'
                : 'rendered';
            this.actions.setShortcodeMode?.(mode);
        });

        this.shortcodeModeButton = button;
        this.setShortcodeMode(this.actions.shortcodeMode || 'shortcode');

        if (button.disabled) {
            button.title = this.t.shortcodes.unavailable;
            button.setAttribute('aria-label', this.t.shortcodes.unavailable);
        }

        return button;
    }

    #customActionsDropdown() {
        if (!this.customButtons.length) {
            return null;
        }

        const wrapper = document.createElement('span');
        wrapper.className = 'vhd-toolbar-dropdown vhd-custom-actions';

        const trigger = document.createElement('button');
        trigger.type = 'button';
        trigger.className = 'vhd-toolbar-button vhd-toolbar-dropdown-trigger';
        trigger.innerHTML = `
            <span class="vhd-custom-actions-trigger-main" aria-hidden="true">+</span>
            <span class="vhd-custom-actions-trigger-caret" aria-hidden="true">▾</span>
        `;
        trigger.title = this.t.toolbar.customActions;
        trigger.setAttribute('aria-label', this.t.toolbar.customActions);
        trigger.setAttribute('aria-haspopup', 'true');
        trigger.setAttribute('aria-expanded', 'false');

        const menu = document.createElement('span');
        menu.className = 'vhd-toolbar-menu vhd-custom-actions-menu';
        menu.hidden = true;

        for (const item of this.customButtons) {
            if (!item || !item.label || !item.action) continue;

            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'vhd-toolbar-menu-item vhd-custom-action-item';

            const icon = document.createElement('span');
            icon.className = 'vhd-custom-action-icon';
            icon.innerHTML = item.icon || '•';

            const label = document.createElement('span');
            label.className = 'vhd-custom-action-label';
            label.textContent = item.label;

            button.append(icon, label);

            button.addEventListener('mousedown', event => {
                event.preventDefault();
                this.#saveSelection();
            });

            button.addEventListener('click', async event => {
                event.stopPropagation();
                menu.hidden = true;
                trigger.setAttribute('aria-expanded', 'false');

                const fn = typeof item.action === 'function'
                    ? item.action
                    : window[item.action];

                if (typeof fn !== 'function') {
                    console.warn(`Vanilla HTML Designer: custom action "${item.action}" was not found.`);
                    return;
                }

                const result = await fn({
                    editor: this.actions.publicApi?.(),
                    editable: this.activeEditable,
                    insert: (content, options = {}) => this.insertAtCursor(content, options)
                });

                if (typeof result === 'string') {
                    this.insertAtCursor(result);
                } else if (result && typeof result === 'object' && 'content' in result) {
                    this.insertAtCursor(result.content, { html: result.html === true });
                }
            });

            menu.append(button);
        }

        if (!menu.children.length) {
            return null;
        }

        trigger.addEventListener('mousedown', event => {
            event.preventDefault();
            this.#saveSelection();
            const open = menu.hidden;
            this.#closeMenus();
            menu.hidden = !open;
            trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
        });

        wrapper.append(trigger, menu);
        return wrapper;
    }

    #insertTextAtSavedSelection(text) {
        this.insertAtCursor(text);
    }

    #insertEmoji(emoji) {
        this.#insertTextAtSavedSelection(emoji);
    }

    #specialCharacterDropdown() {
        const wrapper = document.createElement('span');
        wrapper.className = 'vhd-toolbar-dropdown';

        const trigger = document.createElement('button');
        trigger.type = 'button';
        trigger.className = 'vhd-toolbar-button';
        trigger.textContent = 'Ω';
        trigger.title = this.t.toolbar.specialCharacters;
        trigger.setAttribute('aria-label', this.t.toolbar.specialCharacters);
        trigger.setAttribute('aria-haspopup', 'true');
        trigger.setAttribute('aria-expanded', 'false');

        const menu = document.createElement('span');
        menu.className = 'vhd-toolbar-menu vhd-special-picker';
        menu.hidden = true;

        const tabs = document.createElement('span');
        tabs.className = 'vhd-special-tabs';

        const panel = document.createElement('span');
        panel.className = 'vhd-special-panel';

        const language = document.documentElement.lang?.toLowerCase().startsWith('fr') ? 'fr' : 'en';

        const renderCategory = category => {
            panel.replaceChildren();

            category.characters.forEach(character => {
                const button = document.createElement('button');
                button.type = 'button';
                button.className = 'vhd-special-button';
                button.textContent = character;
                button.title = character;
                button.setAttribute('aria-label', character);

                button.addEventListener('mousedown', event => event.preventDefault());
                button.addEventListener('click', () => {
                    this.#insertTextAtSavedSelection(character);
                    menu.hidden = true;
                    trigger.setAttribute('aria-expanded', 'false');
                });

                panel.append(button);
            });

            tabs.querySelectorAll('.vhd-special-tab').forEach(button => {
                button.classList.toggle('is-active', button.dataset.category === category.id);
            });
        };

        specialCharacterCategories.forEach(category => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'vhd-special-tab';
            button.dataset.category = category.id;
            button.textContent = category.icon;
            button.title = category.label[language] || category.label.en;
            button.setAttribute('aria-label', category.label[language] || category.label.en);

            button.addEventListener('mousedown', event => event.preventDefault());
            button.addEventListener('click', event => {
                event.stopPropagation();
                renderCategory(category);
            });

            tabs.append(button);
        });

        menu.append(tabs, panel);
        renderCategory(specialCharacterCategories[0]);

        trigger.addEventListener('mousedown', () => this.#saveSelection());
        trigger.addEventListener('click', event => {
            event.stopPropagation();
            const open = menu.hidden;
            this.#closeMenus();
            menu.hidden = !open;
            trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
        });

        wrapper.append(trigger, menu);
        return wrapper;
    }

    #showAboutDialog() {
        if (!this.aboutDialog) {
            this.aboutDialog = document.createElement('dialog');
            this.aboutDialog.className = 'vhd-about-dialog';

            const content = document.createElement('div');
            content.className = 'vhd-about-content';

            const logo = document.createElement('div');
            logo.className = 'vhd-about-logo';
            logo.innerHTML = brandLogoIcon();

            const title = document.createElement('h2');
            title.textContent = 'Vanilla HTML Designer';

            const version = document.createElement('p');
            version.className = 'vhd-about-version';
            version.textContent = `Version ${VERSION}`;

            const description = document.createElement('p');
            description.innerHTML = `
                Éditeur visuel HTML léger<br>
                100 % Vanilla JavaScript<br>
                Sans framework<br>
                <a href="https://github.com/crainios/Vanilla-HTML-Designer"
                   target="_blank"
                   rel="noopener noreferrer">GitHub</a>
            `;

            const credits = document.createElement('p');
            credits.innerHTML = `
                Idée de F. Milhiet<br>
                Programmation ChatGPT
            `;

            const license = document.createElement('p');
            license.textContent = 'Licence : AGPL-3.0';

            const close = document.createElement('button');
            close.type = 'button';
            close.className = 'vhd-secondary-button';
            close.textContent = 'Fermer';
            close.addEventListener('click', () => this.aboutDialog.close());

            content.append(
                logo,
                title,
                version,
                description,
                credits,
                license,
                close
            );

            this.aboutDialog.append(content);
            document.body.append(this.aboutDialog);

            this.aboutDialog.addEventListener('click', event => {
                if (event.target === this.aboutDialog) {
                    this.aboutDialog.close();
                }
            });
        }

        this.aboutDialog.showModal();
    }

    #build() {
        const fontFamily = document.createElement('select');
        fontFamily.className = 'vhd-toolbar-select vhd-font-family-select';
        fontFamily.title = this.t.toolbar.fontFamily;
        fontFamily.setAttribute('aria-label', this.t.toolbar.fontFamily);
        fontFamily.innerHTML = `
            <option value="system-ui">System UI</option>
            <option value="Arial, sans-serif">Arial</option>
            <option value="Verdana, sans-serif">Verdana</option>
            <option value="Tahoma, sans-serif">Tahoma</option>
            <option value="'Trebuchet MS', sans-serif">Trebuchet MS</option>
            <option value="Georgia, serif">Georgia</option>
            <option value="'Times New Roman', serif">Times New Roman</option>
            <option value="'Courier New', monospace">Courier New</option>
            <option value="serif">Serif</option>
            <option value="sans-serif">Sans-serif</option>
            <option value="monospace">Monospace</option>
        `;

        const normalizeFamily = value => String(value)
            .replaceAll('"', '')
            .replaceAll("'", '')
            .replace(/\s*,\s*/g, ',')
            .trim()
            .toLowerCase();

        const firstFamily = value =>
            normalizeFamily(value).split(',')[0];

        const defaultFirstFamily = firstFamily(this.defaultFontFamily);

        let defaultOption = Array.from(fontFamily.options).find(option =>
            firstFamily(option.value) === defaultFirstFamily
        );

        if (defaultOption) {
            defaultOption.value = this.defaultFontFamily;
        } else {
            defaultOption = document.createElement('option');
            defaultOption.value = this.defaultFontFamily;
            defaultOption.textContent = String(this.defaultFontFamily)
                .split(',')[0]
                .replaceAll('"', '')
                .replaceAll("'", '')
                .trim();

            fontFamily.prepend(defaultOption);
        }

        this.fontFamilySelect = fontFamily;
        this.defaultFontOptionValue = defaultOption.value;

        fontFamily.value = this.defaultFontOptionValue;

        fontFamily.addEventListener('mousedown', event => {
            this.#saveSelection();
            event.stopPropagation();
        });

        fontFamily.addEventListener('change', () => {
            const selectedFont = fontFamily.value;

            if (!selectedFont) {
                return;
            }

            if (this.#runExternalFormattingCommand('fontName', selectedFont)) {
                this.fontFamilySelect.value = selectedFont;
                return;
            }

            if (!this.#restoreSelection()) {
                return;
            }

            const selection = window.getSelection();

            if (!selection || selection.rangeCount === 0 || selection.isCollapsed) {
                return;
            }

            const shortcodes = this.#selectedInlineShortcodes();

            /*
             * Ask the browser to generate CSS styles rather than legacy
             * <font face> markup. This also avoids replacing nodes immediately
             * after the command, which could invalidate the active Range.
             */
            document.execCommand('styleWithCSS', false, true);
            document.execCommand('fontName', false, selectedFont);
            this.#formatInlineShortcodes(shortcodes, 'fontName', selectedFont);

            this.activeEditable?.dispatchEvent(new InputEvent('input', {
                bubbles: true,
                inputType: 'formatFontName',
                data: null
            }));

            /*
             * Keep the exact same text selected. Do not recalculate the toolbar
             * before restoring the requested select value: selectionchange can
             * otherwise make the previous font appear selected again.
             */
            this.#keepSelection(false);
            this.fontFamilySelect.value = selectedFont;

            requestAnimationFrame(() => {
                this.fontFamilySelect.value = selectedFont;
            });
        });

        const fontSize = document.createElement('select');
        fontSize.className = 'vhd-toolbar-select vhd-font-size-select';
        fontSize.title = this.t.toolbar.fontSize;
        fontSize.setAttribute('aria-label', this.t.toolbar.fontSize);
        fontSize.innerHTML = `
            <option value="8">8 pt</option>
            <option value="9">9 pt</option>
            <option value="10">10 pt</option>
            <option value="11">11 pt</option>
            <option value="12" selected>12 pt</option>
            <option value="14">14 pt</option>
            <option value="16">16 pt</option>
            <option value="18">18 pt</option>
            <option value="20">20 pt</option>
            <option value="24">24 pt</option>
            <option value="28">28 pt</option>
            <option value="36">36 pt</option>
            <option value="48">48 pt</option>
        `;
        this.fontSizeSelect = fontSize;
        fontSize.value = '12';

        fontSize.addEventListener('mousedown', event => {
            this.#saveSelection();
            event.stopPropagation();
        });

        fontSize.addEventListener('change', () => {
            const selectedSize = fontSize.value;

            if (!selectedSize) {
                return;
            }

            if (this.#runExternalFormattingCommand('fontSizePt', selectedSize)) {
                this.fontSizeSelect.value = selectedSize;
                return;
            }

            if (!this.#restoreSelection()) {
                return;
            }

            const selection = window.getSelection();

            if (!selection || selection.rangeCount === 0 || selection.isCollapsed) {
                return;
            }

            const shortcodes = this.#selectedInlineShortcodes();
            const bookmark = this.#getTextSelectionBookmark();

            document.execCommand('fontSize', false, '7');

            this.activeEditable?.querySelectorAll('font[size="7"]').forEach(element => {
                const span = document.createElement('span');
                span.style.fontSize = `${selectedSize}pt`;

                while (element.firstChild) {
                    span.append(element.firstChild);
                }

                element.replaceWith(span);
            });

            this.#formatInlineShortcodes(shortcodes, 'fontSizePt', selectedSize);

            this.activeEditable?.dispatchEvent(new InputEvent('input', {
                bubbles: true,
                inputType: 'formatFontSize',
                data: null
            }));

            /*
             * Replacing the temporary <font> elements invalidates the browser
             * Range. Rebuild it from text offsets so the same text remains
             * selected and another size can be tested immediately.
             */
            this.#restoreTextSelectionBookmark(bookmark);
            this.activeEditable?.focus({ preventScroll: true });
            this.#restoreTextSelectionBookmark(bookmark);

            /*
             * Keep the requested size visible in the toolbar. A
             * selectionchange event may run while the DOM is being rewritten.
             */
            this.fontSizeSelect.value = selectedSize;

            requestAnimationFrame(() => {
                this.fontSizeSelect.value = selectedSize;
            });
        });

        const format = document.createElement('select');
        format.className = 'vhd-toolbar-select';
        format.innerHTML = `
            <option value="p" selected>${this.t.toolbar.paragraph}</option>
            <option value="h1">${this.t.toolbar.heading1}</option>
            <option value="h2">${this.t.toolbar.heading2}</option>
            <option value="h3">${this.t.toolbar.heading3}</option>
            <option value="h4">${this.t.toolbar.heading4}</option>
            <option value="h5">${this.t.toolbar.heading5}</option>
            <option value="h6">${this.t.toolbar.heading6}</option>
        `;
        this.formatSelect = format;
        format.value = 'p';

        format.addEventListener('mousedown', event => {
            this.#saveSelection();
            event.stopPropagation();
        });

        format.addEventListener('change', () => {
            /*
             * Keep the user's selected format before restoring the text
             * selection. Restoring it can fire selectionchange, which in turn
             * refreshes the toolbar and would otherwise reset this select to
             * the current heading level.
             */
            const nextTag = format.value;

            this.#restoreSelection();

            const currentTag = this.activeEditable?.tagName?.toLowerCase();
            const isHeadingBlock = /^h[1-6]$/.test(currentTag || '');

            if (isHeadingBlock && /^h[1-6]$/.test(nextTag)) {
                this.activeEditable.dispatchEvent(new CustomEvent('vhd:heading-level', {
                    bubbles: true,
                    detail: {
                        level: Number(nextTag.slice(1))
                    }
                }));

                format.value = nextTag;

                requestAnimationFrame(() => {
                    format.value = nextTag;
                });

                return;
            }

            document.execCommand('formatBlock', false, nextTag);
            this.#keepSelection();

            format.value = nextTag;

            requestAnimationFrame(() => {
                format.value = nextTag;
            });
        });

        const colorControl = document.createElement('label');
        colorControl.className = 'vhd-toolbar-color-control';
        colorControl.title = this.t.toolbar.color;
        colorControl.setAttribute('aria-label', this.t.toolbar.color);
        colorControl.innerHTML = textColorIcon();

        const color = document.createElement('input');
        color.type = 'color';
        color.className = 'vhd-toolbar-color-input';
        color.setAttribute('aria-label', this.t.toolbar.color);
        color.addEventListener('mousedown', () => this.#saveSelection());
        color.addEventListener('input', () => {
            if (this.#runExternalFormattingCommand('foreColor', color.value)) {
                return;
            }

            if (!this.#restoreSelection()) {
                return;
            }

            const shortcodes = this.#selectedInlineShortcodes();
            document.execCommand('foreColor', false, color.value);
            this.#formatInlineShortcodes(shortcodes, 'foreColor', color.value);
            this.#keepSelection();
        });
        colorControl.append(color);

        const backgroundColorControl = document.createElement('label');
        backgroundColorControl.className = 'vhd-toolbar-color-control';
        backgroundColorControl.title = this.t.toolbar.backgroundColor;
        backgroundColorControl.setAttribute('aria-label', this.t.toolbar.backgroundColor);
        backgroundColorControl.innerHTML = backgroundColorIcon();

        const backgroundColor = document.createElement('input');
        backgroundColor.type = 'color';
        backgroundColor.className = 'vhd-toolbar-color-input';
        backgroundColor.setAttribute('aria-label', this.t.toolbar.backgroundColor);
        backgroundColor.addEventListener('mousedown', () => this.#saveSelection());
        backgroundColor.addEventListener('input', () => {
            if (
                this.#runExternalFormattingCommand(
                    'hiliteColor',
                    backgroundColor.value
                )
            ) {
                return;
            }

            if (!this.#restoreSelection()) {
                return;
            }

            const shortcodes = this.#selectedInlineShortcodes();
            document.execCommand('hiliteColor', false, backgroundColor.value);
            this.#formatInlineShortcodes(shortcodes, 'hiliteColor', backgroundColor.value);
            this.#keepSelection();
        });
        backgroundColorControl.append(backgroundColor);

        const lineHeight = this.#lineHeightDropdown();
        const letterSpacing = this.#letterSpacingDropdown();

        const lists = this.#dropdown(
            this.t.toolbar.lists,
            listIcon(false),
            [
                {
                    label: this.t.toolbar.unorderedDisc,
                    icon: listStyleIcon('disc'),
                    action: () => this.#applyList(false, 'disc')
                },
                {
                    label: this.t.toolbar.unorderedSquare,
                    icon: listStyleIcon('square'),
                    action: () => this.#applyList(false, 'square')
                },
                {
                    label: this.t.toolbar.unorderedCircle,
                    icon: listStyleIcon('circle'),
                    action: () => this.#applyList(false, 'circle')
                },
                {
                    label: this.t.toolbar.orderedDecimal,
                    icon: listStyleIcon('decimal'),
                    action: () => this.#applyList(true, 'decimal')
                },
                {
                    label: this.t.toolbar.orderedLowerAlpha,
                    icon: listStyleIcon('lower-alpha'),
                    action: () => this.#applyList(true, 'lower-alpha')
                },
                {
                    label: this.t.toolbar.orderedUpperAlpha,
                    icon: listStyleIcon('upper-alpha'),
                    action: () => this.#applyList(true, 'upper-alpha')
                },
                {
                    label: this.t.toolbar.orderedLowerRoman,
                    icon: listStyleIcon('lower-roman'),
                    action: () => this.#applyList(true, 'lower-roman')
                },
                {
                    label: this.t.toolbar.orderedUpperRoman,
                    icon: listStyleIcon('upper-roman'),
                    action: () => this.#applyList(true, 'upper-roman')
                },
                {
                    label: this.t.toolbar.clearList,
                    icon: listStyleIcon('none'),
                    action: () => this.#clearListFormatting()
                }
            ],
            'list'
        );

        const alignment = this.#dropdown(
            this.t.toolbar.alignment,
            alignmentIcon('left'),
            [
                {
                    label: this.t.toolbar.alignLeft,
                    icon: alignmentIcon('left'),
                    action: () => this.#applyAlignment('left')
                },
                {
                    label: this.t.toolbar.alignCenter,
                    icon: alignmentIcon('center'),
                    action: () => this.#applyAlignment('center')
                },
                {
                    label: this.t.toolbar.alignRight,
                    icon: alignmentIcon('right'),
                    action: () => this.#applyAlignment('right')
                },
                {
                    label: this.t.toolbar.justify,
                    icon: alignmentIcon('justify'),
                    action: () => this.#applyAlignment('justify')
                }
            ],
            'alignment'
        );

        const undoButton = this.#actionButton(
            this.t.actions.undo,
            () => this.actions.undo?.(),
            historyIcon('undo')
        );

        const redoButton = this.#actionButton(
            this.t.actions.redo,
            () => this.actions.redo?.(),
            historyIcon('redo')
        );

        const clearFormattingButton = this.#actionButton(
            this.t.actions.clearFormatting,
            () => this.#clearFormatting(),
            clearFormattingIcon()
        );

        this.quoteButton = this.#actionButton(
            this.t.toolbar.quote,
            () => this.#toggleQuote(),
            '❝'
        );

        this.dropCapButton = this.#actionButton(
            this.t.toolbar.dropCap,
            () => {
                this.#restoreSelection();
                this.#runExternalFormattingCommand('dropCapToggle');
            },
            dropCapIcon()
        );

        const splitItems = [{
            label: this.t.toolbar.splitIntoText,
            action: () => this.actions.splitTextBlock(this.activeEditable)
        }];
        if (this.actions.insertSection) {
            splitItems.push({
                label: this.t.toolbar.insertSection,
                action: () => this.actions.insertSection(this.activeEditable)
            });
        }
        const split = this.#dropdown(
            this.t.toolbar.splitTextBlock,
            `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor"
                stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
                <path d="M3 3h18M3 6h12M3 18h18M3 21h12M3 12h2m3 0h2"/>
                <circle cx="14" cy="10" r="1.5"/><circle cx="14" cy="14" r="1.5"/>
                <path d="M15.4 10.7 22 15m-6.6-1.7L22 9"/>
            </svg>`,
            splitItems, 'split'
        );
        this.splitButton = split.querySelector('.vhd-toolbar-dropdown-trigger');
        this.splitButton.disabled = true;
        const splitText = split.querySelector('.vhd-toolbar-menu-item');
        splitText.setAttribute('aria-keyshortcuts', 'Control+Enter Meta+Enter');
        splitText.title += ' (Ctrl/Cmd + Enter)';

        const outdentButton = this.#actionButton(
            this.t.toolbar.outdent,
            () => this.#applyIndent('outdent'),
            indentIcon('outdent')
        );

        const indentButton = this.#actionButton(
            this.t.toolbar.indent,
            () => this.#applyIndent('indent'),
            indentIcon('indent')
        );

        const customActions = this.#customActionsDropdown();

        const versionBadge = document.createElement('button');
        versionBadge.type = 'button';
        versionBadge.className = 'vhd-version-badge';
        versionBadge.title = 'À propos de Vanilla HTML Designer';
        versionBadge.setAttribute('aria-label', 'À propos de Vanilla HTML Designer');
        versionBadge.innerHTML = brandLogoIcon();
        versionBadge.addEventListener('click', () => this.#showAboutDialog());

        const firstRow = document.createElement('div');
        firstRow.className = 'vhd-toolbar-row vhd-toolbar-row-primary';

        const secondRow = document.createElement('div');
        secondRow.className = 'vhd-toolbar-row vhd-toolbar-row-secondary';

        firstRow.append(
            // Paste at the current caret position
            this.#toolbarItem('pasteSpecial', this.#pasteSpecialDropdown()),
            this.#separator(),

            // History / reset
            this.#toolbarItem('undo', undoButton),
            this.#toolbarItem('redo', redoButton),
            this.#toolbarItem('clearFormatting', clearFormattingButton),
            this.#toolbarItem(
                'searchReplace',
                this.#actionButton(
                    this.t.toolbar.searchReplace,
                    () => this.actions.searchReplace?.(),
                    searchReplaceIcon()
                )
            ),
            this.#separator(),

            // Character formatting
            this.#toolbarItem('bold', this.#button(this.t.toolbar.bold, 'bold', null, '<strong>B</strong>')),
            this.#toolbarItem('italic', this.#button(this.t.toolbar.italic, 'italic', null, '<em>I</em>')),
            this.#toolbarItem('underline', this.#button(this.t.toolbar.underline, 'underline', null, '<u>U</u>')),
            this.#toolbarItem('strike', this.#button(this.t.toolbar.strike, 'strikeThrough', null, '<s>S</s>')),
            this.#toolbarItem(
                'superscript',
                this.#button(
                    this.t.toolbar.superscript,
                    'superscript',
                    null,
                    '<span class="vhd-toolbar-script-icon">x<sup>2</sup></span>'
                )
            ),
            this.#toolbarItem(
                'subscript',
                this.#button(
                    this.t.toolbar.subscript,
                    'subscript',
                    null,
                    '<span class="vhd-toolbar-script-icon">x<sub>2</sub></span>'
                )
            ),
            this.#toolbarItem('textColor', colorControl),
            this.#toolbarItem('backgroundColor', backgroundColorControl),
            this.#toolbarItem('letterSpacing', letterSpacing),
            this.#toolbarItem('fontFamily', fontFamily),
            this.#toolbarItem('fontSize', fontSize),
            this.#separator(),

            // Insertion
            this.#toolbarItem(
                'link',
                this.linkButton = this.#button(this.t.toolbar.link, 'createLink', null, '🔗')
            ),
            this.#toolbarItem(
                'inlineImage',
                this.#actionButton(
                    this.t.toolbar.inlineImage,
                    () => this.actions.insertInlineImage?.(this.activeEditable),
                    inlineImageIcon()
                )
            ),
            this.#toolbarItem(
                'video',
                this.#actionButton(
                    this.t.toolbar.video,
                    () => this.actions.insertVideo?.(this.activeEditable),
                    videoIcon()
                )
            ),
            this.#toolbarItem(
                'code',
                this.#actionButton(
                    this.t.toolbar.insertCode,
                    () => this.actions.insertCode?.(this.activeEditable),
                    insertCodeIcon()
                )
            ),
            this.#toolbarItem('emoji', this.#emojiDropdown()),
            this.#toolbarItem('specialCharacters', this.#specialCharacterDropdown())
        );

        secondRow.append(

            // Reusable user-defined composite styles
            this.#toolbarItem('compositeStyles', this.#compositeStylesDropdown()),
            this.#separator(),

            // Paragraph formatting
            this.#toolbarItem('paragraph', format),
            this.#toolbarItem('lineHeight', lineHeight),
            this.#toolbarItem('lists', lists),
            this.#toolbarItem('quote', this.quoteButton),
            this.#toolbarItem('alignment', alignment),
            this.#toolbarItem('outdent', outdentButton),
            this.#toolbarItem('indent', indentButton),
            this.#toolbarItem('dropCap', this.dropCapButton),
            this.#toolbarItem('splitTextBlock', split),
            this.#separator(),

            // Host application extensions
            ...(customActions
                ? [
                    this.#toolbarItem('customActions', customActions),
                    this.#separator()
                ]
                : []),

            // Output / preview
            this.#toolbarItem('shortcodeMode', this.#shortcodeModeControl()),
            this.#toolbarItem(
                'exportJson',
                this.#actionButton(
                    this.t.actions.exportJson,
                    () => this.actions.exportJson?.(),
                    codeIcon('json')
                )
            ),
            this.#toolbarItem(
                'exportHtml',
                this.#actionButton(
                    this.t.actions.exportHtml,
                    () => this.actions.exportHtml?.(),
                    codeIcon('html')
                )
            ),
            this.#toolbarItem(
                'preview',
                this.#actionButton(
                    this.t.actions.preview,
                    () => this.actions.preview?.(),
                    previewIcon()
                )
            ),
            this.#toolbarItem(
                'fullscreen',
                this.#actionButton(
                    this.t.actions.fullscreen,
                    () => this.actions.fullscreen?.(),
                    fullscreenIcon()
                )
            ),

            // Version / identity — intentionally never disableable
            versionBadge
        );

        this.element.append(firstRow, secondRow);

        this.#cleanupToolbarSeparators();
    }


    updateActiveStates() {
        this.splitButton.disabled = !textBlockCut(this.activeEditable);
        if (!(this.activeEditable instanceof HTMLElement)) {
            return;
        }

        const selection = window.getSelection();

        if (!selection || selection.rangeCount === 0) {
            return;
        }

        let node = selection.anchorNode;

        if (!node) {
            return;
        }

        if (node.nodeType === Node.TEXT_NODE) {
            node = node.parentElement;
        }

        if (!(node instanceof HTMLElement)) {
            return;
        }

        if (node !== this.activeEditable && !this.activeEditable.contains(node)) {
            return;
        }

        const ancestors = [];
        let current = node;

        while (current instanceof HTMLElement) {
            ancestors.push(current);

            if (current === this.activeEditable) {
                break;
            }

            current = current.parentElement;
        }

        const compositeElement = ancestors.find(element =>
            Boolean(element.dataset.vhdCompositeStyle)
        );
        const compositeStyle = compositeElement
            ? this.compositeStyles.find(style =>
                style.id === compositeElement.dataset.vhdCompositeStyle
            )
            : null;
        const appliedRevision = Number.parseInt(
            compositeElement?.dataset.vhdCompositeStyleRevision,
            10
        ) || 0;

        this.actions.compositeStyleContext?.(
            compositeStyle
                ? {
                    id: compositeStyle.id,
                    name: compositeStyle.name,
                    status: appliedRevision === compositeStyle.revision
                        ? 'current'
                        : 'outdated'
                }
                : compositeElement
                    ? {
                        id: compositeElement.dataset.vhdCompositeStyle,
                        name: compositeElement.dataset.vhdCompositeStyleName || '',
                        status: 'missing'
                    }
                    : null
        );

        const hasTag = (...tags) => ancestors.some(element =>
            tags.includes(element.tagName.toLowerCase())
        );

        const hasComputedStyle = predicate => ancestors.some(element =>
            predicate(window.getComputedStyle(element))
        );

        const states = {
            bold:
                hasTag('strong', 'b')
                || hasComputedStyle(style => {
                    const numericWeight = Number.parseInt(style.fontWeight, 10);
                    return style.fontWeight === 'bold'
                        || (!Number.isNaN(numericWeight) && numericWeight >= 600);
                }),

            italic:
                hasTag('em', 'i')
                || hasComputedStyle(style =>
                    style.fontStyle === 'italic' || style.fontStyle === 'oblique'
                ),

            underline:
                hasTag('u')
                || hasComputedStyle(style =>
                    style.textDecorationLine.includes('underline')
                ),

            strikeThrough:
                hasTag('s', 'strike', 'del')
                || hasComputedStyle(style =>
                    style.textDecorationLine.includes('line-through')
                ),

            superscript:
                hasTag('sup')
                || hasComputedStyle(style =>
                    style.verticalAlign === 'super'
                ),

            subscript:
                hasTag('sub')
                || hasComputedStyle(style =>
                    style.verticalAlign === 'sub'
                )
        };

        for (const [command, button] of this.commandButtons.entries()) {
            const active = Boolean(states[command]);
            button.classList.toggle('is-active', active);
            button.setAttribute('aria-pressed', active ? 'true' : 'false');
        }

        if (this.fontFamilySelect) {
            const normalizeFamily = value => String(value)
                .replaceAll('"', '')
                .replaceAll("'", '')
                .replace(/\s*,\s*/g, ',')
                .trim()
                .toLowerCase();

            const explicitFontElement = ancestors.find(element =>
                element !== this.activeEditable
                && (
                    element.style?.fontFamily
                    || (
                        element.tagName.toLowerCase() === 'font'
                        && element.getAttribute('face')
                    )
                )
            );

            if (!explicitFontElement) {
                this.fontFamilySelect.value = this.defaultFontOptionValue;
            } else {
                const explicitFamily = normalizeFamily(
                    explicitFontElement.style?.fontFamily
                    || explicitFontElement.getAttribute('face')
                    || ''
                );
                const explicitFirstFamily = explicitFamily.split(',')[0];
                const options = Array.from(this.fontFamilySelect.options);

                let match = options.find(option =>
                    normalizeFamily(option.value) === explicitFamily
                );

                if (!match) {
                    match = options.find(option =>
                        normalizeFamily(option.value).split(',')[0] === explicitFirstFamily
                    );
                }

                this.fontFamilySelect.value = match?.value
                    || this.defaultFontOptionValue;
            }
        }

        if (this.fontSizeSelect) {
            const styledElement = ancestors.find(element => element.style?.fontSize);
            const computedPixels = styledElement
                ? Number.parseFloat(window.getComputedStyle(styledElement).fontSize)
                : Number.parseFloat(window.getComputedStyle(node).fontSize);

            const computedPoints = computedPixels * 0.75;

            const availableSizes = Array.from(this.fontSizeSelect.options)
                .map(option => option.value)
                .filter(Boolean);

            const matchedSize = availableSizes.find(value =>
                Math.abs(Number(value) - computedPoints) < 0.25
            );

            this.fontSizeSelect.value = matchedSize || '12';
        }

        if (this.formatSelect) {
            const formatElement = ancestors.find(element => {
                const tag = element.tagName.toLowerCase();
                return ['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6'].includes(tag);
            });

            this.formatSelect.value = formatElement
                ? formatElement.tagName.toLowerCase()
                : 'p';
        }

        const link = ancestors.find(element =>
            element.tagName.toLowerCase() === 'a'
        );

        if (this.linkButton) {
            const active = Boolean(link);
            this.linkButton.classList.toggle('is-active', active);
            this.linkButton.setAttribute('aria-pressed', active ? 'true' : 'false');
        }

        const quote = ancestors.find(element =>
            element.tagName.toLowerCase() === 'blockquote'
        );

        if (this.quoteButton) {
            const active = Boolean(quote);
            this.quoteButton.classList.toggle('is-active', active);
            this.quoteButton.setAttribute('aria-pressed', active ? 'true' : 'false');
        }

        const dropCap = ancestors.find(element =>
            element.tagName.toLowerCase() === 'p'
            && element.classList.contains('vhd-drop-cap')
        );

        if (this.dropCapButton) {
            const active = Boolean(dropCap);
            this.dropCapButton.classList.toggle('is-active', active);
            this.dropCapButton.setAttribute('aria-pressed', active ? 'true' : 'false');
        }

        const list = ancestors.find(element => {
            const tag = element.tagName.toLowerCase();
            return tag === 'ul' || tag === 'ol';
        });

        if (this.listTrigger) {
            this.listTrigger.classList.toggle('is-active', Boolean(list));

            if (list) {
                this.listTrigger.dataset.listType = list.tagName.toLowerCase();
                this.listTrigger.dataset.listStyle = window.getComputedStyle(list).listStyleType;
            } else {
                delete this.listTrigger.dataset.listType;
                delete this.listTrigger.dataset.listStyle;
            }
        }

        if (this.alignmentTrigger) {
            const block = ancestors.find(element => {
                const display = window.getComputedStyle(element).display;
                return ['block', 'list-item', 'table-cell', 'flex', 'grid'].includes(display);
            }) || this.activeEditable;

            const alignment = window.getComputedStyle(block).textAlign;

            this.alignmentTrigger.classList.toggle(
                'is-active',
                ['center', 'right', 'justify'].includes(alignment)
            );

            this.alignmentTrigger.dataset.alignment = alignment;
        }
    }

    setActiveEditable(element) {
        this.activeEditable = element;
        this.updateActiveStates();
    }

    show() {
        this.element.hidden = false;
        this.updateActiveStates();
    }

    hide() {
        this.#closeMenus();
    }
}
