import { baseApi } from '../../services/baseApi';
import type { FileDescriptor } from '../files/fileApi';

export interface Folder {
    id: string;
    name: string;
    parentId?: string | null;
    storage?: string | null;
}

export const folderApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({

        // ✅ ROOT MY DRIVE
        getMyDrive: builder.query<Folder, void>({
            query: () => 'api/drive/mydrive',
        }),

        // ✅ SUB FOLDERS
        getSubFolders: builder.query<Folder[], string>({
            query: (parentId) =>
                `api/drive/folders?parentId=${parentId}`,
        }),

        // ✅ FILES
        getFiles: builder.query<FileDescriptor[], string>({
            query: (folderId) =>
                `api/drive/files?folderId=${folderId}`,
        }),
    }),
});

export const {
    useGetMyDriveQuery,
    useGetSubFoldersQuery,
    useGetFilesQuery,
} = folderApi;
