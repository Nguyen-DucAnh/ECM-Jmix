import React from "react";
import {
    MdCreateNewFolder,
    MdUploadFile,
    MdDriveFolderUpload
} from 'react-icons/md';
import '../../../styles/NewMenu.css';

interface NewMenuProps {
    onCreateFolder: () => void;
    onUploadFile: () => void;
    onUploadFolder?: () => void;

}
export const NewMenu: React.FC<NewMenuProps> = ({
    onCreateFolder,
    onUploadFile,
    onUploadFolder,
}) => {
    return (
        <div className="new-menu">
            <div className="new-menu-item" onClick={onCreateFolder}>
                <MdCreateNewFolder size={20} />
                <span>New folder</span>
            </div>

            <div className="new-menu-item" onClick={onUploadFile}>
                <MdUploadFile size={20} />
                <span>File upload</span>
            </div>

            {onUploadFolder && (
                <div className="new-menu-item" onClick={onUploadFolder}>
                    <MdDriveFolderUpload size={20} />
                    <span>Folder upload</span>
                </div>
            )}
        </div>
    );
}
