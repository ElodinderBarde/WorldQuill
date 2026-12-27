import {useEffect, useState} from "react";
import MenuButton from '@/core/ui/menu/MenuButton.jsx';
import '@/core/ui/menu/ContextMenu.css';

export default function FolderNode({
                                       node,
                                       depth,
                                       onFolderSelect,
                                       onNoteSelect,
                                       onMoveFolder,
                                       onMoveNote,
                                       onContextMenu,
                                       selectedFolderId,
                                       selectedNoteId,
                                       collapseTrigger
                                   }) {
    const [open, setOpen] = useState(true);

    const hasChildren = node.children && node.children.length > 0;
    const hasNotes = node.notes && node.notes.length > 0;

    const indentStyle = { paddingLeft: depth * 14 + 8 };
    const isOpen = open && (hasChildren || hasNotes);
    // Guide line below the toggle arrow: shows which rows belong to the open folder.
    const guideStyle = { '--folder-guide-x': `${depth * 14 + 13}px` };

    // ----------------- DRAG HANDLER -----------------
    function handleFolderDragStart(e) {
        e.dataTransfer.setData("type", "folder");
        e.dataTransfer.setData("id", String(node.id));
    }

    function handleFolderDragOver(e) {
        e.preventDefault(); // Drop erlauben
    }

    function handleFolderDrop(e) {
        e.preventDefault();
        const type = e.dataTransfer.getData("type");
        const id = Number(e.dataTransfer.getData("id"));

        if (type === "folder") {
            onMoveFolder(id, node.id);
        } else if (type === "note") {
            onMoveNote(id, node.id);
        }
    }
    useEffect(() => {
        setOpen(false);
    }, [collapseTrigger]);
    
    
    
    return (
        <div className={"folder-node" + (isOpen ? " is-open" : "")}>
            {/* FOLDER-HEADER */}
            <div
                className={
                    "folder-header" +
                    (selectedFolderId === node.id ? " is-selected" : "")
                }
                style={indentStyle}
                onClick={() => onFolderSelect(node.id)}
                onContextMenu={(e) => onContextMenu(e, "folder", node.id)}
                draggable
                onDragStart={handleFolderDragStart}
                onDragOver={handleFolderDragOver}
                onDrop={handleFolderDrop}
            >
                {/* Pfeil / Toggle */}
                <span
                    className="folder-toggle"
                    onClick={(e) => {
                        e.stopPropagation();
                        setOpen(!open);
                    }}
                >
                    {hasChildren || hasNotes ? (open ? "▼" : "▶") : "•"}
                </span>

                {/* Icon + Name */}
                <span className="folder-icon">📁</span>
                <span className="folder-name">{node.name}</span>
                <MenuButton onOpen={(event) => onContextMenu(event, "folder", node.id)} />
            </div>

            {/* CHILDREN + NOTES */}
            {open && (
                <div className="folder-children" id={"folder"+node.id} style={guideStyle}>

                    {/* NOTES ALS „FILES“ */}
                    {hasNotes && node.notes.map(note => (
                        <div
                            key={note.id}
                            className={
                                "note-row" +
                                (selectedNoteId === note.id ? " is-selected" : "")
                            }
                            style={{ paddingLeft: depth * 14 + 28 }}
                            onClick={() => onNoteSelect(note.id)}
                            onContextMenu={(e) => onContextMenu(e, "note", note.id)}
                            draggable
                            onDragStart={(e) => {
                                e.dataTransfer.setData("type", "note");
                                e.dataTransfer.setData("id", String(note.id));
                            }}
                        >
                            <span className="note-icon">📄</span>
                            <span className="note-title">{note.title}</span>
                            <MenuButton onOpen={(event) => onContextMenu(event, "note", note.id)} />
                        </div>
                    ))}

                    {/* UNTERORDNER */}
                    {hasChildren && node.children.map(child => (
                        <FolderNode
                            key={child.id}
                            node={child}
                            depth={depth + 1}
                            collapseTrigger={collapseTrigger}
                            onFolderSelect={onFolderSelect}
                            onNoteSelect={onNoteSelect}
                            onMoveFolder={onMoveFolder}
                            onMoveNote={onMoveNote}
                            onContextMenu={onContextMenu}
                            selectedFolderId={selectedFolderId}
                            selectedNoteId={selectedNoteId}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}
