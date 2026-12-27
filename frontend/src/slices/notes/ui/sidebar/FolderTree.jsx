import { CONTEXT_ACTION, ENTRY_TYPE, useFolderTree } from '../../usecase/useFolderTree.js';
import FolderNode from './FolderNode.jsx';
import OperatorTextEntries from './OperatorTextEntries.jsx';
import GuideTreeEntries from '@/slices/guide/ui/GuideTreeEntries.jsx';
import './FolderTree.css';
import RightClickHint from '@/core/ui/menu/RightClickHint.jsx';

function ContextMenu({ menu, onAction, onClose }) {
    return (
        <ul className="context-menu" style={{ top: menu.y, left: menu.x }} onMouseLeave={onClose}>
            <li onClick={() => onAction(CONTEXT_ACTION.NEW_FOLDER)}>New Folder</li>
            {menu.type === ENTRY_TYPE.FOLDER && <li onClick={() => onAction(CONTEXT_ACTION.NEW_NOTE)}>New Note</li>}
            <li onClick={() => onAction(CONTEXT_ACTION.RENAME)}>Rename</li>
            <li onClick={() => onAction(CONTEXT_ACTION.DELETE)}>Delete</li>
        </ul>
    );
}

/**
 * operatorTexts: null, or { selectedKey, onSelect } for the fixed entries of the operator texts (ADMIN).
 * guide: null, or { guide (useGuide), selectedPage, onSelectPage } for the fixed folder of the guide.
 */
export default function FolderTree({ onSelectFolder, onSelectNote, selectedNoteId, operatorTexts = null, guide = null }) {
    const folderTree = useFolderTree(onSelectFolder);

    return (
        <div className="folder-tree-container">
            <div className="folder-tree-header">Folders</div>
            <button type="button" onClick={folderTree.collapseAll}>Alles einklappen</button>

            <RightClickHint />
            <div className="folder-tree-scroll">
                {operatorTexts && <OperatorTextEntries selectedKey={operatorTexts.selectedKey} onSelect={operatorTexts.onSelect} />}
                {guide && !guide.guide.hidden && (
                    <GuideTreeEntries guide={guide.guide} selectedPage={guide.selectedPage} onSelectPage={guide.onSelectPage} />
                )}
                {folderTree.tree.map((root) => root.children?.map((child) => (
                    <FolderNode
                        key={child.id}
                        node={child}
                        depth={0}
                        collapseTrigger={folderTree.collapseTrigger}
                        onFolderSelect={folderTree.selectFolder}
                        onNoteSelect={onSelectNote}
                        onMoveFolder={folderTree.moveFolder}
                        onMoveNote={folderTree.moveNote}
                        onContextMenu={folderTree.openContextMenu}
                        selectedFolderId={folderTree.selectedFolderId}
                        selectedNoteId={selectedNoteId}
                    />
                )))}
            </div>

            {guide?.guide.hidden && (
                <button type="button" className="guide-tree__show" onClick={() => guide.guide.setHidden(false)}>Guide einblenden</button>
            )}

            {folderTree.contextMenu && (
                <ContextMenu menu={folderTree.contextMenu} onAction={folderTree.runContextAction} onClose={folderTree.closeContextMenu} />
            )}
        </div>
    );
}
