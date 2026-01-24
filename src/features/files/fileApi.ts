import { baseApi } from '../../services/baseApi';
import type { FileDto } from '../../types/file';

// Type alias for backward compatibility
export type FileDescriptor = FileDto;

export const fileApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    uploadFile: builder.mutation<void, FormData>({
      query: (formData) => {
        return {
          url: 'api/files/upload',
          method: 'POST',
          body: formData,
        }
      },
      invalidatesTags: ['Folders', 'Files'],
    }),

    downloadFile: builder.query<
      { blob: Blob; filename: string },
      string
    >({
      async queryFn(fileId, _api, _extraOptions, fetchWithBQ) {
        const result = await fetchWithBQ({
          url: `api/files/${fileId}/download`,
          responseHandler: (response) => response.blob(),
        });

        if (result.error) {
          return { error: result.error };
        }
        const response = result.meta?.response as Response | undefined;
        const disposition = response?.headers.get('content-disposition');

        let filename = 'download';
        if (disposition) {
          const match = disposition.match(/filename="?([^"]+)"?/);
          if (match?.[1]) {
            filename = decodeURIComponent(match[1]);
          }
        }

        return {
          data: {
            blob: result.data as Blob,
            filename,
          },
        };
      },
    }),
  }),
});

export const {
  useUploadFileMutation,
  useLazyDownloadFileQuery,
} = fileApi;
