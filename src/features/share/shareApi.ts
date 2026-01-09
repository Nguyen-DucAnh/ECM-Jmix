import { baseApi } from '../../services/baseApi';
import type { Folder } from '../folders/folderApi';
import type { FileDescriptor } from '../files/fileApi';

export interface ShareLink {
    id: string;
    token: string;
    folder?: Folder;
    file?: FileDescriptor;
    owner: {
        id: string;
        username: string;
        email: string;
        displayName: string;
    };
    recipientEmail?: string;
    createdDate: string;
    expiryDate?: string;
    permissionType: 'READ' | 'MODIFY' | 'FULL';
    active: boolean;
    accessCount: number;
    message?: string;
}

export interface CreateShareRequest {
    folderId?: string;
    fileId?: string;
    recipientEmail?: string;
    permissionType?: 'READ' | 'MODIFY' | 'FULL';
    expiryDate?: string;
    message?: string;
}

export interface CreateShareResponse {
    shareLink: ShareLink;
    shareUrl: string;
}

export interface ShareDetails {
    shareLink: ShareLink;
    item: Folder | FileDescriptor;
    type: 'folder' | 'file';
    owner: any;
}

export interface ShareContents {
    folder: Folder;
    subfolders: Folder[];
    files: FileDescriptor[];
    permission: string;
}

export interface SharedItem {
    id: string;
    name: string;
    type: 'folder' | 'file';
    owner: string;
    sharedDate: string;
    permissionType: string;
    shareLink: ShareLink;
}

export interface UpdatePermissionRequest {
    id: string;
    permissionType: 'READ' | 'MODIFY' | 'FULL';
}

export interface RequestPermissionDto {
    shareLinkId: string;
    requestedPermission: 'MODIFY' | 'FULL';
    message?: string;
}

export interface PermissionRequest {
    id: string;
    shareLink: ShareLink;
    requesterEmail: string;
    requestedPermission: string;
    message?: string;
    status: 'PENDING' | 'APPROVED' | 'REJECTED';
    createdDate: string;
    respondedDate?: string;
    respondedBy?: any;
}

export const shareApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        createShare: builder.mutation<CreateShareResponse, CreateShareRequest>({
            query: (data) => ({
                url: '/api/share/create',
                method: 'POST',
                body: data,
            }),
            invalidatesTags: ['Shares'],
        }),

        getShareByToken: builder.query<ShareDetails, string>({
            query: (token) => `/api/share/${token}`,
        }),

        getSharedFolderContents: builder.query<ShareContents, { token: string; folderId?: string }>({
            query: ({ token, folderId }) => ({
                url: `/api/share/${token}/contents`,
                params: folderId ? { folderId } : undefined,
            }),
        }),

        getSharedWithMe: builder.query<SharedItem[], void>({
            query: () => '/api/share/shared-with-me',
            providesTags: ['Shares'],
        }),

        getMyShares: builder.query<ShareLink[], void>({
            query: () => '/api/share/my-shares',
            providesTags: ['Shares'],
        }),

        updatePermission: builder.mutation<ShareLink, UpdatePermissionRequest>({
            query: ({ id, permissionType }) => ({
                url: `/api/share/${id}/permissions`,
                method: 'PUT',
                body: { permissionType },
            }),
            invalidatesTags: ['Shares'],
        }),

        revokeShare: builder.mutation<void, string>({
            query: (id) => ({
                url: `/api/share/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: ['Shares'],
        }),

        requestPermission: builder.mutation<PermissionRequest, RequestPermissionDto>({
            query: (data) => ({
                url: '/api/share/request-permission',
                method: 'POST',
                body: data,
            }),
        }),

        approveRequest: builder.mutation<PermissionRequest, string>({
            query: (id) => ({
                url: `/api/share/request/${id}/approve`,
                method: 'PUT',
            }),
            invalidatesTags: ['Shares'],
        }),

        rejectRequest: builder.mutation<PermissionRequest, string>({
            query: (id) => ({
                url: `/api/share/request/${id}/reject`,
                method: 'PUT',
            }),
            invalidatesTags: ['Shares'],
        }),

        getPendingRequests: builder.query<PermissionRequest[], void>({
            query: () => '/api/share/requests/pending',
            providesTags: ['Shares'],
        }),
    }),
});

export const {
    useCreateShareMutation,
    useGetShareByTokenQuery,
    useGetSharedFolderContentsQuery,
    useGetSharedWithMeQuery,
    useGetMySharesQuery,
    useUpdatePermissionMutation,
    useRevokeShareMutation,
    useRequestPermissionMutation,
    useApproveRequestMutation,
    useRejectRequestMutation,
    useGetPendingRequestsQuery,
} = shareApi;
