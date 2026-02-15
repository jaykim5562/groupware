import { Extension } from '@tiptap/core';
import { Plugin, PluginKey } from '@tiptap/pm/state';

/**
 * PreserveMarksExtension
 *
 * Bold, Italic 등 inline mark를 토글할 때 기존에 적용된 textStyle(color, fontSize 등)
 * mark가 사라지는 TipTap/ProseMirror 문제를 해결합니다.
 *
 * ProseMirror의 appendTransaction 훅을 사용하여, mark 토글 트랜잭션 후에
 * 누락된 textStyle marks를 자동으로 복원합니다.
 */
const pluginKey = new PluginKey('preserveMarks');

const PreserveMarksExtension = Extension.create({
    name: 'preserveMarks',

    addProseMirrorPlugins() {
        return [
            new Plugin({
                key: pluginKey,
                appendTransaction(transactions, oldState, newState) {
                    // 아무 변경이 없으면 무시
                    if (!transactions.some((tr) => tr.docChanged)) return null;

                    const oldDoc = oldState.doc;
                    const newDoc = newState.doc;

                    // 문서 크기가 다르면 mark 보존 대상이 아님 (텍스트 추가/삭제)
                    if (oldDoc.content.size !== newDoc.content.size) return null;

                    const tr = newState.tr;
                    let modified = false;

                    // 새 문서의 각 텍스트 노드를 순회
                    newDoc.descendants((newNode, newPos) => {
                        if (!newNode.isText) return;

                        // 같은 위치의 이전 문서 노드 확인
                        const oldResolved = oldDoc.resolve(newPos);
                        const oldNodeIndex = oldResolved.index();
                        const oldParent = oldResolved.parent;

                        if (oldNodeIndex >= oldParent.childCount) return;

                        const oldNode = oldParent.child(oldNodeIndex);
                        if (!oldNode.isText) return;

                        // 텍스트 내용이 같을 때만 mark 비교
                        if (oldNode.text !== newNode.text) return;

                        // 이전 노드에 있던 textStyle mark 찾기
                        const oldTextStyleMark = oldNode.marks.find(
                            (m) => m.type.name === 'textStyle'
                        );

                        if (!oldTextStyleMark) return;

                        // 새 노드에서 textStyle mark가 사라졌는지 확인
                        const newTextStyleMark = newNode.marks.find(
                            (m) => m.type.name === 'textStyle'
                        );

                        // textStyle mark가 사라졌으면 복원
                        if (!newTextStyleMark) {
                            // textStyle mark에 실제 속성이 있을 때만 복원
                            const attrs = oldTextStyleMark.attrs;
                            const hasContent = Object.values(attrs).some(
                                (v) => v !== null && v !== undefined && v !== ''
                            );

                            if (hasContent) {
                                tr.addMark(
                                    newPos,
                                    newPos + newNode.nodeSize,
                                    oldTextStyleMark
                                );
                                modified = true;
                            }
                        }
                    });

                    return modified ? tr : null;
                },
            }),
        ];
    },
});

export default PreserveMarksExtension;
