import { useGetSharedWithMeQuery } from '../features/share/shareApi';
import { useLazyDownloadFileQuery } from '../features/files/fileApi';
import { MdFolder, MdInsertDriveFile, MdPerson, MdDownload } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';
import './SharedWithMePage.css';

export const SharedWithMePage: React.FC = () => {
    const navigate = useNavigate();
    const { data: sharedItems, isLoading, error } = useGetSharedWithMeQuery();
    const [triggerDownload] = useLazyDownloadFileQuery();

    const handleItemClick = async (item: any) => {
        if (item.type === 'folder') {
            navigate(`/folder/${item.id}`);
        } else {
            try {
                const { data: blob } = await triggerDownload(item.id);
                if (blob) {
                    const url = window.URL.createObjectURL(blob);
                    const link = document.createElement('a');
                    link.href = url;
                    link.download = item.name;
                    document.body.appendChild(link);
                    link.click();
                    link.remove();
                    window.URL.revokeObjectURL(url);
                }
            } catch (err) {
                console.error('Download failed:', err);
                alert('Could not download file. Please try again.');
            }
        }
    };

    if (isLoading) {
        return (
            <main className="shared-page">
                <div className="loading">Loading shared items...</div>
            </main>
        );
    }

    if (error) {
        return (
            <main className="shared-page">
                <div className="error">Error loading shared items. Please try again.</div>
            </main>
        );
    }

    return (
        <main className="shared-page">
            <div className="view-header">
                <h1 className="view-title">Shared with me</h1>
                <p className="view-subtitle">
                    {sharedItems?.length || 0} items shared with you
                </p>
            </div>

            {!sharedItems || sharedItems.length === 0 ? (
                <div className="empty-state">
                    <MdPerson size={64} color="#dadce0" />
                    <h2>No items shared with you yet</h2>
                    <p>When someone shares a file or folder with you, it will appear here</p>
                </div>
            ) : (
                <div className="shared-list">
                    {sharedItems.map((item) => (
                        <div key={item.id}
                            className="shared-item"
                            onClick={() => handleItemClick(item)}
                            title={`Open ${item.name}`}>
                            <div className="item-icon">
                                {item.type === 'folder' ? (
                                    <MdFolder size={24} color="#5F6368" />
                                ) : (
                                    <MdInsertDriveFile size={24} color="#5F6368" />
                                )}
                            </div>

                            <div className="item-details">
                                <div className="item-name">{item.name}</div>
                                <div className="item-meta">
                                    <span className="item-owner">
                                        <MdPerson size={14} />
                                        {item.owner}
                                    </span>
                                    <span className="item-date">
                                        Shared {item.sharedDate ? new Date(item.sharedDate).toLocaleDateString() : 'Recently'}
                                    </span>
                                </div>
                            </div>

                            <div className="item-actions">
                                {item.type === 'file' && (
                                    <button className="action-btn download-btn" onClick={(e) => {
                                        e.stopPropagation();
                                        handleItemClick(item);
                                    }}>
                                        <MdDownload />
                                    </button>
                                )}
                                <span className={`permission-badge permission-${item.permissionType.toLowerCase()}`}>
                                    {item.permissionType}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </main>
    );
};

export default SharedWithMePage;
