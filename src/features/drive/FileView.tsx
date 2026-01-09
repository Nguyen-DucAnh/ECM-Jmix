import React from 'react';
import { MdFolder, MdInsertDriveFile, MdImage, MdPictureAsPdf } from 'react-icons/md';
import { useGetFolderContentsQuery, useGetRootFolderQuery } from '../folders/folderApi';
import { useNavigate } from 'react-router-dom';
import './FileView.css';

interface FileViewProps {
    folderId?: string;
}

export const FileView: React.FC<FileViewProps> = ({ folderId }) => {
    const navigate = useNavigate();

    // If no folderId, first get the root folder
    const { data: rootFolder } = useGetRootFolderQuery(undefined, {
        skip: !!folderId
    });

    // Use current folderId or the root folderId
    const activeFolderId = folderId || rootFolder?.id;

    const { data: contents, isLoading, error } = useGetFolderContentsQuery(activeFolderId || '', {
        skip: !activeFolderId
    });

    if (isLoading) return <div className="file-view-loading">Loading folder contents...</div>;
    if (error) return <div className="file-view-error">Error loading folder contents.</div>;

    const folders = contents?.subfolders || [];
    const files = contents?.files || [];

    return (
        <main className="file-view">
            <div className="view-header">
                <h1 className="view-title">{contents?.folder?.name || 'My Drive'}</h1>
            </div>

            {folders.length > 0 && (
                <>
                    <div className="section-label">Folders</div>
                    <div className="grid-container">
                        {folders.map(folder => (
                            <div key={folder.id}
                                className="folder-card"
                                onClick={() => navigate(`/folder/${folder.id}`)}>
                                <MdFolder size={24} color="#5F6368" />
                                <span className="folder-name">{folder.name}</span>
                            </div>
                        ))}
                    </div>
                </>
            )}

            {files.length > 0 && (
                <>
                    <div className="section-label">Files</div>
                    <div className="grid-container">
                        {files.map(file => (
                            <div key={file.id} className="file-card">
                                <div className="file-preview">
                                    <MdInsertDriveFile size={48} color="#E0E0E0" />
                                </div>
                                <div className="file-info">
                                    {file.extension?.toLowerCase() === 'pdf' && <MdPictureAsPdf size={18} color="#EA4335" />}
                                    {['png', 'jpg', 'jpeg'].includes(file.extension?.toLowerCase() || '') && <MdImage size={18} color="#DB4437" />}
                                    <span className="file-name">{file.name}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            )}

            {folders.length === 0 && files.length === 0 && (
                <div className="empty-view">
                    <p>This folder is empty</p>
                </div>
            )}
        </main>
    );
};
