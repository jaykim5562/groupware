import { Extension } from '@tiptap/core';

/**
 * Indent Extension — paragraph/heading 노드에 indent 속성 추가
 *
 * 1단계 = 2em, 최대 6단계까지 들여쓰기 가능
 *
 * 사용법:
 *   editor.chain().focus().indent().run()
 *   editor.chain().focus().outdent().run()
 */

declare module '@tiptap/core' {
    interface Commands<ReturnType> {
        indent: {
            indent: () => ReturnType;
            outdent: () => ReturnType;
        };
    }
}

const IndentExtension = Extension.create({
    name: 'indent',

    addOptions() {
        return {
            types: ['paragraph', 'heading'],
            minLevel: 0,
            maxLevel: 6,
            perLevel: 2, // em per indent level
        };
    },

    addGlobalAttributes() {
        return [
            {
                types: this.options.types,
                attributes: {
                    indent: {
                        default: 0,
                        parseHTML: (element: HTMLElement) => {
                            const marginLeft = element.style.marginLeft;
                            if (!marginLeft) return 0;
                            const value = parseInt(marginLeft, 10);
                            return isNaN(value) ? 0 : Math.round(value / (this.options.perLevel * 16));
                        },
                        renderHTML: (attributes: Record<string, any>) => {
                            if (!attributes.indent || attributes.indent <= 0) return {};
                            return {
                                style: `margin-left: ${attributes.indent * this.options.perLevel}em`,
                            };
                        },
                    },
                },
            },
        ];
    },

    addCommands() {
        return {
            indent:
                () =>
                    ({ tr, state, dispatch }) => {
                        const { selection } = state;
                        const { from, to } = selection;

                        state.doc.nodesBetween(from, to, (node, pos) => {
                            if (this.options.types.includes(node.type.name)) {
                                const currentIndent = node.attrs.indent || 0;
                                if (currentIndent < this.options.maxLevel) {
                                    if (dispatch) {
                                        tr.setNodeMarkup(pos, undefined, {
                                            ...node.attrs,
                                            indent: currentIndent + 1,
                                        });
                                    }
                                }
                            }
                        });

                        return true;
                    },
            outdent:
                () =>
                    ({ tr, state, dispatch }) => {
                        const { selection } = state;
                        const { from, to } = selection;

                        state.doc.nodesBetween(from, to, (node, pos) => {
                            if (this.options.types.includes(node.type.name)) {
                                const currentIndent = node.attrs.indent || 0;
                                if (currentIndent > this.options.minLevel) {
                                    if (dispatch) {
                                        tr.setNodeMarkup(pos, undefined, {
                                            ...node.attrs,
                                            indent: currentIndent - 1,
                                        });
                                    }
                                }
                            }
                        });

                        return true;
                    },
        };
    },

    addKeyboardShortcuts() {
        return {
            Tab: () => this.editor.commands.indent(),
            'Shift-Tab': () => this.editor.commands.outdent(),
        };
    },
});

export default IndentExtension;
