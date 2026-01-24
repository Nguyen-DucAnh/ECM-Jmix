import { baseApi } from '../../services/baseApi';
import type { Folder, FolderDto } from '../../types/folder';
import type { FileDto } from '../../types/file';

// Re-export Folder type for use in other modules
export type { Folder };

export const folderApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({

        // ✅ ROOT MY DRIVE
        getMyDrive: builder.query<FolderDto, void>({
            query: () => 'api/drive/mydrive',
            providesTags: ['Folders'],
        }),

        // ✅ SUB FOLDERS
        getSubFolders: builder.query<FolderDto[], string>({
            query: (parentId) =>
                `api/drive/folders?parentId=${parentId}`,
            providesTags: ['Folders'],
        }),

        // ✅ FILES
        getFiles: builder.query<FileDto[], string>({
            query: (folderId) =>
                `api/drive/files?folderId=${folderId}`,
            providesTags: ['Files'],
        }),
    }),
});

export const {
    useGetMyDriveQuery,
    useGetSubFoldersQuery,
    useGetFilesQuery,
} = folderApi;
