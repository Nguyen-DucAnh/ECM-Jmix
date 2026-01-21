import React from 'react';
import { MdFolder, MdInsertDriveFile, MdImage, MdPictureAsPdf } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';
import './FileView.css';

import {
    useGetMyDriveQuery,
    useGetSubFoldersQuery,
    useGetFilesQuery
} from '../folders/folderApi';

interface FileViewProps {
    folderId?: string;
}

export const FileView: React.FC<FileViewProps> = ({ folderId }) => {
    const navigate = useNavigate();

    // 1️⃣ Load MyDrive nếu chưa có folderId
    const {
        data: myDrive,
        isLoading: loadingRoot,
        error: rootError
    } = useGetMyDriveQuery(undefined, {
        skip: !!folderId
    });

    // 2️⃣ Folder hiện tại
    const activeFolderId = folderId || myDrive?.id;

    // 3️⃣ Load sub folders
    const {
        data: folders = [],
        isLoading: loadingFolders,
        error: folderError
    } = useGetSubFoldersQuery(activeFolderId!, {
        skip: !activeFolderId
    });

    // 4️⃣ Load files
    const {
        data: files = [],
        isLoading: loadingFiles,
        error: fileError
    } = useGetFilesQuery(activeFolderId!, {
        skip: !activeFolderId
    });

    if (loadingRoot || loadingFolders || loadingFiles) {
        return <div className="file-view-loading">Loading...</div>;
    }

    if (rootError || folderError || fileError) {
        return (
            <div className="file-view-error">
                <h3>Error loading folder contents</h3>
                <pre>
                    {JSON.stringify(rootError || folderError || fileError, null, 2)}
                </pre>
            </div>
        );
    }

    return (
        <main className="file-view">
            <div className="view-header">
                <h1 className="view-title">
                    {folderId ? 'Folder' : 'My Drive'}
                </h1>
            </div>

            {/* FOLDERS */}
            {folders.length > 0 && (
                <>
                    <div className="section-label">Folders</div>
                    <div className="grid-container">
                        {folders.map(folder => (
                            <div
                                key={folder.id}
                                className="folder-card"
                                onClick={() => navigate(`/folder/${folder.id}`)}
                            >
                                <MdFolder size={26} color="#5F6368" />
                                <span className="folder-name">{folder.name}</span>
                            </div>
                        ))}
                    </div>
                </>
            )}

            {/* FILES */}
            {files.length > 0 && (
                <>
                    <div className="section-label">Files</div>
                    <div className="grid-container">
                        {files.map(file => (
                            <div key={file.id}
                                className="file-card"
                                onContextMenu={(e) => handleContextMenu(e, file, 'file')}
                                onDoubleClick={() => {
                                    setPreviewFile({ id: file.id, name: file.name, extension: file.extension });
                                    setPreviewOpen(true);
                                }}
                            >
                                <div className="file-preview">
                                    <MdInsertDriveFile size={40} color="#E0E0E0" />
                                </div>
                                <div className="file-info">
                                    {file.extension?.toLowerCase() === 'pdf' && (
                                        <MdPictureAsPdf size={18} color="#EA4335" />
                                    )}
                                    {['png', 'jpg', 'jpeg'].includes(
                                        file.extension?.toLowerCase() || ''
                                    ) && (
                                            <MdImage size={18} color="#DB4437" />
                                        )}
                                    <span className="file-name">{file.name}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            )}

            {contextMenu && (
                <ContextMenu
                    x={contextMenu.x}
                    y={contextMenu.y}
                    items={contextMenu.items}
                    onClose={() => setContextMenu(null)}
                />
            )}

            {folders.length === 0 && files.length === 0 && (
                <div className="empty-view">
                    <p>This folder is empty</p>
                </div>
            )}
            {shareDialogOpen && shareItem && (
                <ShareDialog
                    open={shareDialogOpen}
                    item={shareItem}
                    onClose={() => setShareDialogOpen(false)}
                />
            )}
            {previewOpen && previewFile && (
                <FilePreviewDialog
                    open={previewOpen}
                    file={previewFile}
                    onClose={() => setPreviewOpen(false)}
                />
            )}
        </main>
    );
};
