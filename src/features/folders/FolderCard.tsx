import React from 'react';
import { MdFolder } from 'react-icons/md';
import '../../styles/FolderCard.css';
import type { FolderDto } from '../../types/folder';

interface Props {
  folder: FolderDto;
  onOpen: (folder: FolderDto) => void;
  onContextMenu: (e: React.MouseEvent, folder: FolderDto) => void;
}

export const FolderCard: React.FC<Props> = ({
  folder,
  onOpen,
  onContextMenu
}) => {
  return (
    <div
      className="folder-card"
      onClick={() => onOpen(folder)}
      onContextMenu={(e) => {
        e.preventDefault();
        onContextMenu(e, folder);
      }}
    >
      <MdFolder size={24} />
      <span className="folder-name">{folder.name}</span>
    </div>
  );
};
