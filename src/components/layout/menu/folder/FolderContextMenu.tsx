import './FolderContextMenu.css';
import {
  MdEdit,
  MdShare,
  MdInfo,
  MdDelete,
  MdDownload
} from 'react-icons/md';

import type { FolderDto } from '../../../../types/folder';

interface Props {
  x: number;
  y: number;
  folder: FolderDto;
  onClose: () => void;
  onShare: (folder: FolderDto) => void;
}

export const FolderContextMenu: React.FC<Props> = ({
  x,
  y,
  folder,
  onClose,
  onShare
}) => {
  return (
    <>
      {/* Overlay click ra ngoài để đóng */}
      <div className="menu-overlay" onClick={onClose} />


      <div
        className="context-menu"
        style={{ top: y, left: x }}
      >

        <div className="menu-item">
          <MdDownload /> Download
        </div>

        <div className="menu-item">
          <MdEdit /> Rename
        </div>

        <div className="menu-divider" />

        <div className="menu-item" onClick={() => onShare(folder)}>
          <MdShare /> Share
        </div>

        <div className="menu-item">
          <MdInfo /> Folder information
        </div>

        <div className="menu-divider" />

        <div className="menu-item danger">
          <MdDelete /> Move to bin
        </div>
      </div>
    </>
  );
};
