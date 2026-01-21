import './FileContextMenu.css';
import {
  MdOpenInNew,
  MdDownload,
  MdEdit,
  MdContentCopy,
  MdShare,
  MdInfo,
  MdDelete
} from 'react-icons/md';

import type { FileDto } from '../../../../types/file';

interface Props {
  x: number;
  y: number;
  file: FileDto;
  onClose: () => void;
  onShare: (file: FileDto) => void;
}

export const FileContextMenu: React.FC<Props> = ({
  x,
  y,
  file,
  onClose,
  onShare
}) => {
  return (
    <>
      <div className="menu-overlay" onClick={onClose} />

      <div
        className="context-menu"
        style={{ top: y, left: x }}
      >
        <div className="menu-item">
          <MdOpenInNew /> Open with
        </div>

        <div className="menu-item">
          <MdDownload /> Download
        </div>

        <div className="menu-item">
          <MdEdit /> Rename
        </div>

        <div className="menu-item">
          <MdContentCopy /> Make a copy
        </div>

        <div className="menu-divider" />

        <div className="menu-item" onClick={() => onShare(file)}>
          <MdShare /> Share
        </div>

        <div className="menu-item">
          <MdInfo /> File information
        </div>

        <div className="menu-divider" />

        <div className="menu-item danger">
          <MdDelete /> Move to bin
        </div>
      </div>
    </>
  );
};
