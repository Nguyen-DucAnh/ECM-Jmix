import React, { useState, useMemo } from 'react';
import {
  MdFolder,
  MdInsertDriveFile,
  MdImage,
  MdPictureAsPdf
} from 'react-icons/md';
import { useNavigate } from 'react-router-dom';
import './FileView.css';
import { FilterBar } from '../../components/filters/FilterBar';
import { getFileType, getIconForType, TYPE_OPTIONS, getDateRangeOptions } from '../../utils/fileTypeUtils';

import {
  useGetMyDriveQuery,
  useGetSubFoldersQuery,
  useGetFilesQuery
} from '../folders/folderApi';

import { FolderContextMenu } from '../../components/layout/menu/folder/FolderContextMenu';
import { FileContextMenu } from '../../components/layout/menu/file/FileContextMenu';
import { ShareDialog } from '../../components/dialogs/ShareDialog';

import type { FolderDto } from '../../types/folder';
import type { FileDto } from '../../types/file';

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

  // Share Dialog State
  const [shareDialogOpen, setShareDialogOpen] = React.useState(false);
  const [shareDialogItem, setShareDialogItem] = React.useState<{
    id: string;
    name: string;
    type: 'file' | 'folder';
  } | null>(null);

  // Filter State
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [selectedPeople, setSelectedPeople] = useState<string[]>([]);
  const [selectedDateRange, setSelectedDateRange] = useState<string | null>(null);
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

  const dateRangeOptions = getDateRangeOptions();

  // Get unique people from files (placeholder - will need owner field in FileDto)
  const peopleOptions = useMemo(() => {
    // TODO: Extract from files/folders when owner field is available
    return [];
  }, [files, folders]);

  // Filtered data
  const filteredFolders = useMemo(() => {
    let result = [...folders];
    
    // Filter by type (FOLDER)
    if (selectedType === 'FOLDER') {
      // Keep all folders when FOLDER type is selected
    } else if (selectedType) {
      // Hide folders when other types are selected
      result = [];
    }
    
    return result;
  }, [folders, selectedType]);

  const filteredFiles = useMemo(() => {
    let result = [...files];
    
    // Filter by type
    if (selectedType && selectedType !== 'FOLDER') {
      result = result.filter(file => {
        const fileType = getFileType(file.extension);
        return fileType === selectedType;
      });
    } else if (selectedType === 'FOLDER') {
      result = [];
    }
    
    // Filter by people (placeholder - will need owner field)
    if (selectedPeople.length > 0) {
      // TODO: Filter by owner when available
    }
    
    // Filter by date range (placeholder - will need modifiedDate field)
    if (selectedDateRange) {
      // TODO: Filter by modifiedDate when available
    }
    
    return result;
  }, [files, selectedType, selectedPeople, selectedDateRange]);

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
      onClick={(e) => {
        // Only close menus if clicking directly on main, not on filter bar
        if (e.target === e.currentTarget) {
          setFolderMenu(null);
          setFileMenu(null);
        }
      }}
    >
      <div className="view-header">
        <h1 className="view-title">
          {folderId ? 'Folder' : 'My Drive'}
        </h1>
      </div>

      {/* Filter Bar */}
      <FilterBar
        typeOptions={TYPE_OPTIONS}
        dateRangeOptions={dateRangeOptions}
        peopleOptions={peopleOptions}
        selectedType={selectedType}
        selectedPeople={selectedPeople}
        selectedDateRange={selectedDateRange}
        onTypeChange={setSelectedType}
        onPeopleChange={setSelectedPeople}
        onDateRangeChange={setSelectedDateRange}
        getIconForType={getIconForType}
      />

      {filteredFolders.length > 0 && (
        <>
          <div className="section-label">Folders</div>
          <div className="grid-container">
            {filteredFolders.map((folder: FolderDto) => (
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


      {filteredFiles.length > 0 && (
        <>
          <div className="section-label">Files</div>
          <div className="grid-container">
            {filteredFiles.map((file: FileDto) => (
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

      {filteredFolders.length === 0 && filteredFiles.length === 0 && (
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
          onShare={(folder) => {
            setShareDialogItem({
              id: folder.id,
              name: folder.name,
              type: 'folder'
            });
            setShareDialogOpen(true);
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
          onShare={(file) => {
            setShareDialogItem({
              id: file.id,
              name: file.name,
              type: 'file'
            });
            setShareDialogOpen(true);
            setFileMenu(null);
          }}
        />
      )}

      {shareDialogItem && (
        <ShareDialog
          open={shareDialogOpen}
          onClose={() => {
            setShareDialogOpen(false);
            setShareDialogItem(null);
          }}
          item={shareDialogItem}
        />
      )}
    </main>
  );
};
