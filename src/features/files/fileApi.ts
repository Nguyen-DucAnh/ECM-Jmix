import { baseApi } from '../../services/baseApi';

export interface FileDescriptor {
    id: string;
    name: string;
    extension: string;
    size: number;
    lastModified: string;
    folder?: {
        id: string;
        name: string;
    };
}

export const fileApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        uploadFile: builder.mutation<FileDescriptor, FormData>({
            query: (formData) => ({
                url: '/api/files/upload',
                method: 'POST',
                body: formData,
            }),
            invalidatesTags: ['Folders'],
        }),

        downloadFile: builder.query<Blob, string>({
            query: (id) => ({
                url: `/api/files/${id}/download`,
                responseHandler: (response) => response.blob(),
            }),
        }),

        deleteFile: builder.mutation<void, string>({
            query: (id) => ({
                url: `/api/files/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: ['Folders'],
        }),

        getFileMetadata: builder.query<FileDescriptor, string>({
            query: (id) => `/api/files/${id}`,
        }),
    }),
});

export const {
    useUploadFileMutation,
    useLazyDownloadFileQuery,
    useDeleteFileMutation,
    useGetFileMetadataQuery,
} = fileApi;
