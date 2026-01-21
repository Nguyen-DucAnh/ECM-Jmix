import React from 'react';
import {
  MdFolder,
  MdInsertDriveFile,
  MdImage,
  MdPictureAsPdf
} from 'react-icons/md';
import { useNavigate } from 'react-router-dom';
import './FileView.css';

import {
  useGetMyDriveQuery,
  useGetSubFoldersQuery,
  useGetFilesQuery
} from '../folders/folderApi';

import { FolderContextMenu } from '../../components/layout/menu/folder/FolderContextMenu';
import { FileContextMenu } from '../../components/layout/menu/file/FileContextMenu';

import type { FolderDto } from '../../types/folder';
import type { FileDto } from '../../types/file';
import { ShareDialog } from '../../components/dialogs/ShareDialog';

interface FileViewProps {
  folderId?: string;
}

/* ================= CONTEXT MENU STATE ================= */

interface FolderMenuState {
  x: number;
  y: number;
  folder: FolderDto;
}

interface FileMenuState {
  x: number;
  y: number;
  file: FileDto;
}

export const FileView: React.FC<FileViewProps> = ({ folderId }) => {
  const navigate = useNavigate();

  const [folderMenu, setFolderMenu] =
    React.useState<FolderMenuState | null>(null);

  const [fileMenu, setFileMenu] =
    React.useState<FileMenuState | null>(null);

  const [shareTarget, setShareTarget] = React.useState<{ id: string; name: string; type: 'file' | 'folder' } | null>(null);
  const {
    data: myDrive,
    isLoading: loadingRoot,
    error: rootError
  } = useGetMyDriveQuery(undefined, {
    skip: !!folderId
  });

  const activeFolderId = folderId ?? myDrive?.id;

  const {
    data: folders = [],
    isLoading: loadingFolders,
    error: folderError
  } = useGetSubFoldersQuery(activeFolderId!, {
    skip: !activeFolderId
  });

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
    <main
      className="file-view"
      onClick={() => {
        setFolderMenu(null);
        setFileMenu(null);
      }}
    >
      <div className="view-header">
        <h1 className="view-title">
          {folderId ? 'Folder' : 'My Drive'}
        </h1>
      </div>

      {folders.length > 0 && (
        <>
          <div className="section-label">Folders</div>
          <div className="grid-container">
            {folders.map((folder: FolderDto) => (
              <div
                key={folder.id}
                className="folder-card"
                onClick={() => navigate(`/folder/${folder.id}`)}
                onContextMenu={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setFileMenu(null);
                  setFolderMenu({
                    x: e.clientX,
                    y: e.clientY,
                    folder
                  });
                }}
              >
                <MdFolder size={26} color="#5F6368" />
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
            {files.map((file: FileDto) => (
              <div
                key={file.id}
                className="file-card"
                onContextMenu={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setFolderMenu(null);
                  setFileMenu({
                    x: e.clientX,
                    y: e.clientY,
                    file
                  });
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

      {folders.length === 0 && files.length === 0 && (
        <div className="empty-view">
          <p>This folder is empty</p>
        </div>
      )}

      {folderMenu && (
        <FolderContextMenu
          x={folderMenu.x}
          y={folderMenu.y}
          folder={folderMenu.folder}
          onClose={() => setFolderMenu(null)}
          onShare={(f) => {
            setShareTarget({ id: f.id, name: f.name, type: 'folder' });
            setFolderMenu(null);
          }}
        />
      )}

      {fileMenu && (
        <FileContextMenu
          x={fileMenu.x}
          y={fileMenu.y}
          file={fileMenu.file}
          onClose={() => setFileMenu(null)}
          onShare={(f) => {
            setShareTarget({ id: f.id, name: f.name, type: 'file' });
            setFileMenu(null);
          }}
        />
      )}

      {shareTarget && (
        <ShareDialog
          open={!!shareTarget}
          item={shareTarget}
          onClose={() => setShareTarget(null)}
        />
      )}
    </main>
  );
};