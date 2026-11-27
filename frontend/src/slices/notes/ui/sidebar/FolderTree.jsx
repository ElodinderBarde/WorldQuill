import { CONTEXT_ACTION, ENTRY_TYPE, useFolderTree } from '../../usecase/useFolderTree.js';
import FolderNode from './FolderNode.jsx';
import './FolderTree.css';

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

export default function FolderTree({ onSelectFolder, onSelectNote, selectedNoteId }) {
    const folderTree = useFolderTree(onSelectFolder);

    return (
        <div className="folder-tree-container">
            <div className="folder-tree-header">Folders</div>
            <button type="button" onClick={folderTree.collapseAll}>Alles einklappen</button>

            <div className="folder-tree-scroll">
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

            {folderTree.contextMenu && (
                <ContextMenu menu={folderTree.contextMenu} onAction={folderTree.runContextAction} onClose={folderTree.closeContextMenu} />
            )}
        </div>
    );
}
