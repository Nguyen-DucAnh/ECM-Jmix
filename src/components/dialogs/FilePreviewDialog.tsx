import React from 'react';
import { MdClose, MdFileDownload } from 'react-icons/md';
import './FilePreviewDialog.css';

interface FilePreviewDialogProps {
    open: boolean;
    file: {
        id: string;
        name: string;
        extension: string;
    } | null;
    onClose: () => void;
}

export const FilePreviewDialog: React.FC<FilePreviewDialogProps> = ({ open, file, onClose }) => {
    if (!open || !file) return null;

    const downloadUrl = `http://localhost:8080/api/files/${file.id}/download`;
    const extension = file.extension?.toLowerCase();

    const renderPreview = () => {
        if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(extension)) {
            return (
                <div className="preview-image-container">
                    <img src={downloadUrl} alt={file.name} className="preview-image" />
                </div>
            );
        }

        if (extension === 'pdf') {
            return (
                <iframe
                    src={downloadUrl}
                    title={file.name}
                    className="preview-iframe"
                />
            );
        }

        if (['txt', 'json', 'xml', 'js', 'ts', 'html', 'css'].includes(extension)) {
            return (
                <iframe
                    src={downloadUrl}
                    title={file.name}
                    className="preview-text-iframe"
                />
            );
        }

        return (
            <div className="preview-unsupported">
                <p>Không hỗ trợ xem trước loại tệp này.</p>
                <a href={downloadUrl} download={file.name} className="preview-download-btn">
                    <MdFileDownload size={20} />
                    Tải về
                </a>
            </div>
        );
    };

    return (
        <div className="preview-overlay" onClick={onClose}>
            <div className="preview-container" onClick={(e) => e.stopPropagation()}>
                <div className="preview-header">
                    <span className="preview-title">{file.name}</span>
                    <div className="preview-actions">
                        <a href={downloadUrl} download={file.name} className="preview-action-btn" title="Tải xuống">
                            <MdFileDownload size={24} />
                        </a>
                        <button className="preview-action-btn" onClick={onClose} title="Đóng">
                            <MdClose size={24} />
                        </button>
                    </div>
                </div>
                <div className="preview-content">
                    {renderPreview()}
                </div>
            </div>
        </div>
    );
};
