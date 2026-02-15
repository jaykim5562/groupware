'use client';

import React, { useCallback, useRef, useState, useEffect } from 'react';
import type { Editor } from '@tiptap/react';
import type { ToolbarProps } from './types';
import {
    Bold,
    Italic,
    Underline,
    Strikethrough,
    AlignLeft,
    AlignCenter,
    AlignRight,
    AlignJustify,
    List,
    ListOrdered,
    Link as LinkIcon,
    Image as ImageIcon,
    Heading1,
    Heading2,
    Heading3,
    Table as TableIcon,
    TableCellsMerge,
    Columns3,
    Rows3,
    Trash2,
    Variable,
    Highlighter,
    Palette,
    Undo,
    Redo,
    Minus,
    Quote,
    Code,
    PaintBucket,
    Indent,
    Outdent,
    Sparkles,
} from 'lucide-react';

/* ─────────────────────────── 타입 ─────────────────────────── */

interface ToolbarButtonProps {
    onClick: () => void;
    isActive?: boolean;
    disabled?: boolean;
    title: string;
    children: React.ReactNode;
}

/* ────────────────────── 공통 버튼 컴포넌트 ────────────────────── */

function ToolbarButton({ onClick, isActive, disabled, title, children }: ToolbarButtonProps) {
    return (
        <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={onClick}
            disabled={disabled}
            title={title}
            className={`
        p-1.5 rounded-lg transition-all duration-150 
        ${isActive
                    ? 'bg-blue-100 text-blue-700 shadow-sm'
                    : 'text-gray-500 hover:bg-gray-100 hover:text-gray-800'
                }
        ${disabled ? 'opacity-30 cursor-not-allowed' : 'cursor-pointer'}
      `}
        >
            {children}
        </button>
    );
}

function Divider() {
    return <div className="w-px h-6 bg-gray-200 mx-1" />;
}

/* ─────────────── 색상 팔레트 팝업 컴포넌트 ─────────────── */

interface ColorPopupProps {
    title: string;
    colors: { color: string; label: string }[];
    isOpen: boolean;
    onClose: () => void;
    onSelect: (color: string) => void;
    onReset: () => void;
}

function ColorPopup({ title, colors, isOpen, onClose, onSelect, onReset }: ColorPopupProps) {
    const popupRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!isOpen) return;
        const handler = (e: MouseEvent) => {
            if (popupRef.current && !popupRef.current.contains(e.target as Node)) {
                onClose();
            }
        };
        // 약간의 지연을 두어 toggle 버튼의 click이 끝난 후에 리스너 등록
        const timer = setTimeout(() => {
            document.addEventListener('mousedown', handler);
        }, 10);
        return () => {
            clearTimeout(timer);
            document.removeEventListener('mousedown', handler);
        };
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return (
        <div
            ref={popupRef}
            className="editor-popup"
            onMouseDown={(e) => e.preventDefault()}
        >
            <div className="editor-popup-title">{title}</div>
            <div className="editor-color-grid">
                {colors.map((c) => (
                    <button
                        key={c.color}
                        type="button"
                        title={c.label}
                        onMouseDown={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            onSelect(c.color);
                        }}
                        className="editor-color-swatch"
                        style={{ backgroundColor: c.color }}
                    />
                ))}
            </div>
            <button
                type="button"
                onMouseDown={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onReset();
                }}
                className="editor-popup-reset"
            >
                {title} 초기화
            </button>
        </div>
    );
}

/* ─────────────── 특수문자 팝업 컴포넌트 ─────────────── */

interface SpecialCharPopupProps {
    isOpen: boolean;
    onClose: () => void;
    onSelect: (char: string) => void;
}

function SpecialCharPopup({ isOpen, onClose, onSelect }: SpecialCharPopupProps) {
    const popupRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!isOpen) return;
        const handler = (e: MouseEvent) => {
            if (popupRef.current && !popupRef.current.contains(e.target as Node)) {
                onClose();
            }
        };
        const timer = setTimeout(() => {
            document.addEventListener('mousedown', handler);
        }, 10);
        return () => {
            clearTimeout(timer);
            document.removeEventListener('mousedown', handler);
        };
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return (
        <div
            ref={popupRef}
            className="editor-popup editor-popup-wide"
            onMouseDown={(e) => e.preventDefault()}
        >
            <div className="editor-popup-title">특수문자</div>
            <div className="editor-special-char-grid">
                {SPECIAL_CHARS.map((char, idx) => (
                    <button
                        key={idx}
                        type="button"
                        onMouseDown={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            onSelect(char);
                        }}
                        className="editor-special-char-btn"
                        title={char}
                    >
                        {char}
                    </button>
                ))}
            </div>
        </div>
    );
}

/* ─────────────── 상수: 색상 팔레트 ─────────────── */

const TEXT_COLORS = [
    { color: '#000000', label: '검정' },
    { color: '#DC2626', label: '빨강' },
    { color: '#EA580C', label: '주황' },
    { color: '#CA8A04', label: '노랑' },
    { color: '#16A34A', label: '초록' },
    { color: '#2563EB', label: '파랑' },
    { color: '#7C3AED', label: '보라' },
    { color: '#DB2777', label: '분홍' },
    { color: '#64748B', label: '회색' },
    { color: '#0F766E', label: '청록' },
];

const HIGHLIGHT_COLORS = [
    { color: '#FEF08A', label: '노랑 형광' },
    { color: '#BBF7D0', label: '초록 형광' },
    { color: '#FBCFE8', label: '분홍 형광' },
    { color: '#BFDBFE', label: '파랑 형광' },
    { color: '#FED7AA', label: '주황 형광' },
    { color: '#E9D5FF', label: '보라 형광' },
];

const FONT_SIZES = [
    { value: '11px', label: '11' },
    { value: '12px', label: '12' },
    { value: '13px', label: '13' },
    { value: '14px', label: '14' },
    { value: '15px', label: '15' },
    { value: '16px', label: '16' },
    { value: '18px', label: '18' },
    { value: '20px', label: '20' },
    { value: '22px', label: '22' },
    { value: '24px', label: '24' },
    { value: '28px', label: '28' },
    { value: '32px', label: '32' },
];

/* ─────────────── 상수: 한국 문서 특수문자 ─────────────── */

const SPECIAL_CHARS = [
    '★', '☆', '※', '◎', '○', '●', '■', '□',
    '◆', '◇', '▲', '△', '▼', '▽', '◁', '▷',
    '→', '←', '↑', '↓', '↔', '⇒', '⇐', '⇔',
    '①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧',
    '㉠', '㉡', '㉢', '㉣', '㉤', '㈜', '㈔', '㈀',
    '♠', '♣', '♥', '♦', '☎', '✓', '✗', '⊙',
];

/* ────────────────────── 메인 툴바 컴포넌트 ────────────────────── */

export default function Toolbar({ editor, mode, uploadHandler }: ToolbarProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [fontColorOpen, setFontColorOpen] = useState(false);
    const [highlightColorOpen, setHighlightColorOpen] = useState(false);
    const [specialCharOpen, setSpecialCharOpen] = useState(false);

    const handleImageUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !editor) return;

        try {
            let url: string;
            if (uploadHandler) {
                url = await uploadHandler(file);
            } else {
                url = await new Promise<string>((resolve) => {
                    const reader = new FileReader();
                    reader.onload = () => resolve(reader.result as string);
                    reader.readAsDataURL(file);
                });
            }
            editor.chain().focus().setImage({ src: url }).run();
        } catch (err) {
            console.error('이미지 업로드 실패:', err);
        }

        if (fileInputRef.current) fileInputRef.current.value = '';
    }, [editor, uploadHandler]);

    const handleLinkInsert = useCallback(() => {
        if (!editor) return;

        const previousUrl = editor.getAttributes('link').href || '';
        const url = window.prompt('링크 URL을 입력하세요:', previousUrl);

        if (url === null) return;

        if (url === '') {
            editor.chain().focus().extendMarkRange('link').unsetLink().run();
        } else {
            editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
        }
    }, [editor]);

    const handleInsertVariable = useCallback(() => {
        if (!editor) return;
        const name = window.prompt('삽입할 변수명을 입력하세요 (예: applicant_name):');
        if (!name) return;
        (editor.chain().focus() as any).insertVariable(name).run();
    }, [editor]);

    const handleInsertTable = useCallback(() => {
        if (!editor) return;
        editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run();
    }, [editor]);

    const handleSetFontSize = useCallback((size: string) => {
        if (!editor) return;
        if (size === '') {
            (editor.chain().focus() as any).unsetFontSize().run();
        } else {
            (editor.chain().focus() as any).setFontSize(size).run();
        }
    }, [editor]);

    // 색상 핸들러들 - onMouseDown에서 직접 호출되므로 focus 유지
    const handleSetColor = useCallback((color: string) => {
        if (!editor) return;
        editor.chain().focus().setColor(color).run();
        setFontColorOpen(false);
    }, [editor]);

    const handleUnsetColor = useCallback(() => {
        if (!editor) return;
        editor.chain().focus().unsetColor().run();
        setFontColorOpen(false);
    }, [editor]);

    const handleSetHighlight = useCallback((color: string) => {
        if (!editor) return;
        editor.chain().focus().toggleHighlight({ color }).run();
        setHighlightColorOpen(false);
    }, [editor]);

    const handleUnsetHighlight = useCallback(() => {
        if (!editor) return;
        editor.chain().focus().unsetHighlight().run();
        setHighlightColorOpen(false);
    }, [editor]);

    const handleInsertSpecialChar = useCallback((char: string) => {
        if (!editor) return;
        editor.chain().focus().insertContent(char).run();
        setSpecialCharOpen(false);
    }, [editor]);

    if (!editor) return null;

    const iconSize = 16;

    // 현재 글자 크기 가져오기
    const currentFontSize = editor.getAttributes('textStyle')?.fontSize || '';

    return (
        <div className="editor-toolbar sticky top-0 z-20 flex flex-wrap items-center gap-0.5 px-3 py-2 border-b border-gray-200 bg-gray-50/80 backdrop-blur-sm rounded-t-2xl">
            {/* ── 실행취소/다시실행 ── */}
            <ToolbarButton
                onClick={() => editor.chain().focus().undo().run()}
                disabled={!editor.can().undo()}
                title="실행취소 (Ctrl+Z)"
            >
                <Undo size={iconSize} />
            </ToolbarButton>
            <ToolbarButton
                onClick={() => editor.chain().focus().redo().run()}
                disabled={!editor.can().redo()}
                title="다시실행 (Ctrl+Y)"
            >
                <Redo size={iconSize} />
            </ToolbarButton>

            <Divider />

            {/* ── 제목 ── */}
            <ToolbarButton
                onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
                isActive={editor.isActive('heading', { level: 1 })}
                title="제목 1"
            >
                <Heading1 size={iconSize} />
            </ToolbarButton>
            <ToolbarButton
                onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
                isActive={editor.isActive('heading', { level: 2 })}
                title="제목 2"
            >
                <Heading2 size={iconSize} />
            </ToolbarButton>
            <ToolbarButton
                onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
                isActive={editor.isActive('heading', { level: 3 })}
                title="제목 3"
            >
                <Heading3 size={iconSize} />
            </ToolbarButton>

            <Divider />

            {/* ── 글자 크기 ── */}
            <div className="relative" title="글자 크기">
                <select
                    value={currentFontSize}
                    onChange={(e) => handleSetFontSize(e.target.value)}
                    className="editor-font-size-select"
                >
                    <option value="">크기</option>
                    {FONT_SIZES.map((s) => (
                        <option key={s.value} value={s.value}>
                            {s.label}
                        </option>
                    ))}
                </select>
            </div>

            <Divider />

            {/* ── 인라인 서식 ── */}
            <ToolbarButton
                onClick={() => editor.chain().focus().toggleBold().run()}
                isActive={editor.isActive('bold')}
                title="굵게"
            >
                <Bold size={iconSize} />
            </ToolbarButton>
            <ToolbarButton
                onClick={() => editor.chain().focus().toggleItalic().run()}
                isActive={editor.isActive('italic')}
                title="기울임"
            >
                <Italic size={iconSize} />
            </ToolbarButton>
            <ToolbarButton
                onClick={() => editor.chain().focus().toggleUnderline().run()}
                isActive={editor.isActive('underline')}
                title="밑줄"
            >
                <Underline size={iconSize} />
            </ToolbarButton>
            <ToolbarButton
                onClick={() => editor.chain().focus().toggleStrike().run()}
                isActive={editor.isActive('strike')}
                title="취소선"
            >
                <Strikethrough size={iconSize} />
            </ToolbarButton>
            <ToolbarButton
                onClick={() => editor.chain().focus().toggleHighlight().run()}
                isActive={editor.isActive('highlight')}
                title="형광펜"
            >
                <Highlighter size={iconSize} />
            </ToolbarButton>
            <ToolbarButton
                onClick={() => editor.chain().focus().toggleCode().run()}
                isActive={editor.isActive('code')}
                title="인라인 코드"
            >
                <Code size={iconSize} />
            </ToolbarButton>

            <Divider />

            {/* ── 글자색 팔레트 ── */}
            <div className="relative">
                <ToolbarButton
                    onClick={() => {
                        setFontColorOpen(!fontColorOpen);
                        setHighlightColorOpen(false);
                        setSpecialCharOpen(false);
                    }}
                    title="글자색"
                >
                    <Palette size={iconSize} />
                </ToolbarButton>
                <ColorPopup
                    title="글자색"
                    colors={TEXT_COLORS}
                    isOpen={fontColorOpen}
                    onClose={() => setFontColorOpen(false)}
                    onSelect={handleSetColor}
                    onReset={handleUnsetColor}
                />
            </div>

            {/* ── 글자 배경색 팔레트 ── */}
            <div className="relative">
                <ToolbarButton
                    onClick={() => {
                        setHighlightColorOpen(!highlightColorOpen);
                        setFontColorOpen(false);
                        setSpecialCharOpen(false);
                    }}
                    title="글자 배경색"
                >
                    <PaintBucket size={iconSize} />
                </ToolbarButton>
                <ColorPopup
                    title="배경색"
                    colors={HIGHLIGHT_COLORS}
                    isOpen={highlightColorOpen}
                    onClose={() => setHighlightColorOpen(false)}
                    onSelect={handleSetHighlight}
                    onReset={handleUnsetHighlight}
                />
            </div>

            <Divider />

            {/* ── 정렬 ── */}
            <ToolbarButton
                onClick={() => editor.chain().focus().setTextAlign('left').run()}
                isActive={editor.isActive({ textAlign: 'left' })}
                title="왼쪽 정렬"
            >
                <AlignLeft size={iconSize} />
            </ToolbarButton>
            <ToolbarButton
                onClick={() => editor.chain().focus().setTextAlign('center').run()}
                isActive={editor.isActive({ textAlign: 'center' })}
                title="가운데 정렬"
            >
                <AlignCenter size={iconSize} />
            </ToolbarButton>
            <ToolbarButton
                onClick={() => editor.chain().focus().setTextAlign('right').run()}
                isActive={editor.isActive({ textAlign: 'right' })}
                title="오른쪽 정렬"
            >
                <AlignRight size={iconSize} />
            </ToolbarButton>
            <ToolbarButton
                onClick={() => editor.chain().focus().setTextAlign('justify').run()}
                isActive={editor.isActive({ textAlign: 'justify' })}
                title="양쪽 정렬"
            >
                <AlignJustify size={iconSize} />
            </ToolbarButton>

            <Divider />

            {/* ── 들여쓰기 ── */}
            <ToolbarButton
                onClick={() => (editor.commands as any).indent()}
                title="들여쓰기 (Tab)"
            >
                <Indent size={iconSize} />
            </ToolbarButton>
            <ToolbarButton
                onClick={() => (editor.commands as any).outdent()}
                title="내어쓰기 (Shift+Tab)"
            >
                <Outdent size={iconSize} />
            </ToolbarButton>

            <Divider />

            {/* ── 목록 ── */}
            <ToolbarButton
                onClick={() => editor.chain().focus().toggleBulletList().run()}
                isActive={editor.isActive('bulletList')}
                title="글머리 기호"
            >
                <List size={iconSize} />
            </ToolbarButton>
            <ToolbarButton
                onClick={() => editor.chain().focus().toggleOrderedList().run()}
                isActive={editor.isActive('orderedList')}
                title="번호 목록"
            >
                <ListOrdered size={iconSize} />
            </ToolbarButton>
            <ToolbarButton
                onClick={() => editor.chain().focus().toggleBlockquote().run()}
                isActive={editor.isActive('blockquote')}
                title="인용구"
            >
                <Quote size={iconSize} />
            </ToolbarButton>
            <ToolbarButton
                onClick={() => editor.chain().focus().setHorizontalRule().run()}
                title="구분선"
            >
                <Minus size={iconSize} />
            </ToolbarButton>

            <Divider />

            {/* ── 링크 & 이미지 ── */}
            <ToolbarButton
                onClick={handleLinkInsert}
                isActive={editor.isActive('link')}
                title="링크 삽입"
            >
                <LinkIcon size={iconSize} />
            </ToolbarButton>
            <ToolbarButton
                onClick={() => fileInputRef.current?.click()}
                title="이미지 업로드"
            >
                <ImageIcon size={iconSize} />
            </ToolbarButton>
            <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
            />

            {/* ── 특수문자 삽입 ── */}
            <div className="relative">
                <ToolbarButton
                    onClick={() => {
                        setSpecialCharOpen(!specialCharOpen);
                        setFontColorOpen(false);
                        setHighlightColorOpen(false);
                    }}
                    title="특수문자 삽입"
                >
                    <Sparkles size={iconSize} />
                </ToolbarButton>
                <SpecialCharPopup
                    isOpen={specialCharOpen}
                    onClose={() => setSpecialCharOpen(false)}
                    onSelect={handleInsertSpecialChar}
                />
            </div>

            {/* ── 표 관련 (approval, admin 모드) ── */}
            {(mode === 'approval' || mode === 'admin') && (
                <>
                    <Divider />
                    <ToolbarButton onClick={handleInsertTable} title="표 삽입">
                        <TableIcon size={iconSize} />
                    </ToolbarButton>
                    {editor.isActive('table') && (
                        <>
                            <ToolbarButton
                                onClick={() => editor.chain().focus().addColumnAfter().run()}
                                title="열 추가"
                            >
                                <Columns3 size={iconSize} />
                            </ToolbarButton>
                            <ToolbarButton
                                onClick={() => editor.chain().focus().addRowAfter().run()}
                                title="행 추가"
                            >
                                <Rows3 size={iconSize} />
                            </ToolbarButton>
                            <ToolbarButton
                                onClick={() => editor.chain().focus().mergeCells().run()}
                                title="셀 병합"
                            >
                                <TableCellsMerge size={iconSize} />
                            </ToolbarButton>
                            <ToolbarButton
                                onClick={() => editor.chain().focus().deleteTable().run()}
                                title="표 삭제"
                            >
                                <Trash2 size={iconSize} />
                            </ToolbarButton>
                        </>
                    )}
                </>
            )}

            {/* ── 변수 삽입 (admin 모드) ── */}
            {mode === 'admin' && (
                <>
                    <Divider />
                    <ToolbarButton onClick={handleInsertVariable} title="변수 삽입">
                        <Variable size={iconSize} />
                        <span className="ml-1 text-xs font-semibold hidden sm:inline">변수</span>
                    </ToolbarButton>
                </>
            )}
        </div>
    );
}
