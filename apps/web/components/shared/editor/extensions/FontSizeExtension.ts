import { Extension } from '@tiptap/core';
import '@tiptap/extension-text-style';

/**
 * FontSize Extension — TextStyle mark에 fontSize 속성을 추가
 *
 * Color extension 등 다른 TextStyle 기반 extension과 호환됩니다.
 * addGlobalAttributes으로 속성만 추가하고, 커맨드에서는
 * updateAttributes를 사용하여 기존 속성을 보존합니다.
 *
 * 사용법:
 *   editor.chain().focus().setFontSize('16px').run()
 *   editor.chain().focus().unsetFontSize().run()
 */

declare module '@tiptap/core' {
    interface Commands<ReturnType> {
        fontSize: {
            setFontSize: (size: string) => ReturnType;
            unsetFontSize: () => ReturnType;
        };
    }
}

const FontSizeExtension = Extension.create({
    name: 'fontSize',

    addOptions() {
        return {
            types: ['textStyle'],
        };
    },

    addGlobalAttributes() {
        return [
            {
                types: this.options.types,
                attributes: {
                    fontSize: {
                        default: null,
                        parseHTML: (element: HTMLElement) =>
                            element.style.fontSize?.replace(/['"]+/g, '') || null,
                        renderHTML: (attributes: Record<string, any>) => {
                            if (!attributes.fontSize) return {};
                            return {
                                style: `font-size: ${attributes.fontSize}`,
                            };
                        },
                    },
                },
            },
        ];
    },

    addCommands() {
        return {
            setFontSize:
                (size: string) =>
                    ({ commands }) => {
                        return commands.setMark('textStyle', { fontSize: size });
                    },
            unsetFontSize:
                () =>
                    ({ chain }) => {
                        return chain()
                            .setMark('textStyle', { fontSize: null })
                            .removeEmptyTextStyle()
                            .run();
                    },
        };
    },
});

export default FontSizeExtension;
