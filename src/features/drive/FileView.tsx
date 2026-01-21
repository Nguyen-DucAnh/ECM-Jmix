import React from 'react';
import { MdFolder, MdInsertDriveFile, MdImage, MdPictureAsPdf, MdOpenInNew, MdFileDownload, MdEdit, MdContentCopy, MdPersonAdd, MdInfoOutline, MdDeleteOutline } from 'react-icons/md';
import { useGetFolderContentsQuery, useGetRootFolderQuery } from '../folders/folderApi';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import './FileView.css';
import { ContextMenu } from '../../components/ui/ContextMenu';
import { ShareDialog } from '../../components/dialogs/ShareDialog';
import { FilePreviewDialog } from '../../components/dialogs/FilePreviewDialog';

interface FileViewProps {
    folderId?: string;
}

export const FileView: React.FC<FileViewProps> = ({ folderId }) => {
    console.log('👀 FileView Mounted. FolderId prop:', folderId);
    const navigate = useNavigate();
    const [manualDebug, setManualDebug] = React.useState<any>({ status: 'init' });
    const [contextMenu, setContextMenu] = React.useState<{ x: number, y: number, items: any[] } | null>(null);
    const [shareDialogOpen, setShareDialogOpen] = React.useState(false);
    const [shareItem, setShareItem] = React.useState<{ id: string; name: string; type: 'file' | 'folder' } | null>(null);
    const [previewFile, setPreviewFile] = React.useState<{ id: string; name: string; extension: string } | null>(null);
    const [previewOpen, setPreviewOpen] = React.useState(false);
    // @ts-ignore
    const token = useSelector((state: any) => state.auth.accessToken);

    React.useEffect(() => {
        if (!folderId && token) {
            setManualDebug((prev: any) => ({ ...prev, status: 'fetching...' }));
            fetch('http://localhost:8080/api/folders/root', {
                headers: { 'Authorization': `Bearer ${token}` }
            })
                .then(async res => {
                    const text = await res.text();
                    setManualDebug({
                        status: res.status,
                        statusText: res.statusText,
                        headers: Object.fromEntries(res.headers.entries()),
                        bodyText: text
                    });
                })
                .catch(err => setManualDebug({ status: 'error', error: err.message }));
        }
    }, [folderId, token]);

    // If no folderId, first get the root folder
    const { data: rootFolder, error: rootFolderError, isLoading: isLoadingRoot } = useGetRootFolderQuery(undefined, {
        skip: !!folderId
    });

    console.log('📂 Root Folder Response:', rootFolder);
    console.log('❌ Root Folder Error:', rootFolderError);
    console.log('⏳ Loading Root:', isLoadingRoot);


    // Use current folderId or the root folderId
    const activeFolderId = folderId || rootFolder?.id;
    console.log('🆔 Active Folder ID:', activeFolderId);

    const { data: contents, isLoading, error } = useGetFolderContentsQuery(activeFolderId || '', {
        skip: !activeFolderId
    });

    console.log('📁 Contents:', contents);
    console.log('❌ Contents Error:', error);
    console.log('⏳ Loading Contents:', isLoading);

    if (isLoadingRoot || isLoading) return <div className="file-view-loading">Loading folder contents...</div>;
    if (rootFolderError || error) {
        console.error('Error loading folder:', rootFolderError || error);
        return (
            <div className="file-view-error">
                <p>Error loading folder contents.</p>
                <pre style={{ fontSize: '12px', marginTop: '10px', textAlign: 'left' }}>
                    {JSON.stringify(rootFolderError || error, null, 2)}
                </pre>
            </div>
        );
    }

    const folders = contents?.subfolders || [];
    const files = contents?.files || [];

    const handleContextMenu = (e: React.MouseEvent, item: any, type: 'folder' | 'file') => {
        e.preventDefault();
        e.stopPropagation();

        const menuItems = [
            {
                label: 'Open',
                icon: <MdOpenInNew size={20} />,
                onClick: () => {
                    if (type === 'folder') {
                        navigate(`/folder/${item.id}`);
                    } else {
                        setPreviewFile({ id: item.id, name: item.name, extension: item.extension });
                        setPreviewOpen(true);
                    }
                }
            },
            {
                label: 'Download',
                icon: <MdFileDownload size={20} />,
                onClick: () => {
                    const link = document.createElement('a');
                    link.href = `http://localhost:8080/api/files/${item.id}/download`;
                    link.setAttribute('download', item.name);
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                }
            },
            {
                label: 'Rename',
                icon: <MdEdit size={20} />,
                onClick: () => console.log('Rename:', item.name),
                divider: true,
                shortcut: 'Ctrl+Alt+E'
            },
            {
                label: 'Make a copy',
                icon: <MdContentCopy size={20} />,
                onClick: () => console.log('Copy:', item.name),
                shortcut: 'Ctrl+C Ctrl+V'
            },
            {
                label: 'Share',
                icon: <MdPersonAdd size={20} />,
                onClick: () => {
                    setShareItem({ id: item.id, name: item.name, type });
                    setShareDialogOpen(true);
                },
                divider: true
            },
            {
                label: 'Organise',
                icon: <MdFolder size={20} />,
                onClick: () => console.log('Organise:', item.name)
            },
            {
                label: 'File information',
                icon: <MdInfoOutline size={20} />,
                onClick: () => console.log('Info:', item.name)
            },
            {
                label: 'Move to bin',
                icon: <MdDeleteOutline size={20} />,
                onClick: () => console.log('Move to bin:', item.name),
                divider: true,
                shortcut: 'Delete'
            }
        ];

        setContextMenu({
            x: e.clientX,
            y: e.clientY,
            items: menuItems
        });
    };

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
                                onClick={() => navigate(`/folder/${folder.id}`)}
                                onContextMenu={(e) => handleContextMenu(e, folder, 'folder')}
                            >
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
                            <div key={file.id}
                                className="file-card"
                                onContextMenu={(e) => handleContextMenu(e, file, 'file')}
                                onDoubleClick={() => {
                                    setPreviewFile({ id: file.id, name: file.name, extension: file.extension });
                                    setPreviewOpen(true);
                                }}
                            >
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
                    <div style={{ padding: 20, background: '#f0f0f0', marginTop: 20, textAlign: 'left' }}>
                        <h3>DEBUG INFO:</h3>
                        <p><strong>FolderId prop:</strong> {String(folderId)}</p>
                        <p><strong>Active Folder ID:</strong> {String(activeFolderId)}</p>
                        <p><strong>Root Folder Data:</strong></p>
                        <pre>{JSON.stringify(rootFolder, null, 2)}</pre>
                        <p><strong>Root Folder Error:</strong></p>
                        <pre>{JSON.stringify(rootFolderError, null, 2)}</pre>
                        <p><strong>Contents Data:</strong></p>
                        <pre>{JSON.stringify(contents, null, 2)}</pre>
                        <p><strong>Contents Error:</strong></p>
                        <pre>{JSON.stringify(error, null, 2)}</pre>
                        <p><strong>MANUAL FETCH RESULT:</strong></p>
                        <pre style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>{JSON.stringify(manualDebug, null, 2)}</pre>
                    </div>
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
