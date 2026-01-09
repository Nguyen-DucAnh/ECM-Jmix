import { baseApi } from '../../services/baseApi';
import type { FileDescriptor } from '../files/fileApi';

export interface Folder {
    id: string;
    name: string;
    parent?: Folder;
    createdDate: string;
}

export interface FolderContents {
    folder: Folder;
    subfolders: Folder[];
    files: FileDescriptor[];
}

export interface CreateFolderRequest {
    name: string;
    parentId: string;
}

export const folderApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getFolderContents: builder.query<FolderContents, string>({
            query: (id) => `/api/folders/${id}`,
            providesTags: ['Folders'],
        }),

        getRootFolder: builder.query<Folder, void>({
            query: () => '/api/folders/root',
        }),

        createFolder: builder.mutation<Folder, CreateFolderRequest>({
            query: (data) => ({
                url: '/api/folders/create',
                method: 'POST',
                body: data,
            }),
            invalidatesTags: ['Folders'],
        }),

        deleteFolder: builder.mutation<void, string>({
            query: (id) => ({
                url: `/api/folders/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: ['Folders'],
        }),

        getFolderPath: builder.query<Folder[], string>({
            query: (id) => `/api/folders/${id}/path`,
        }),
    }),
});

export const {
    useGetFolderContentsQuery,
    useGetRootFolderQuery,
    useCreateFolderMutation,
    useDeleteFolderMutation,
    useGetFolderPathQuery,
} = folderApi;
