import { baseApi } from '../../services/baseApi';
import type { Folder } from '../folders/folderApi';
import type { FileDescriptor } from '../files/fileApi';

// --- DTOs matching Backend SharingController ---

export interface ShareUserRequest {
    recipientUsername: string;
    targetId: string;
    targetType: 'FOLDER' | 'FILE';
    permissionType: 'READ' | 'MODIFY' | 'FULL';
}

export interface ShareLinkRequest {
    targetId: string;
    targetType: 'FOLDER' | 'FILE';
    permissionType: 'READ' | 'MODIFY' | 'FULL';
    expiryDate?: string; // ISO 8601
}

export interface UnshareRequest {
    recipientUsername: string;
    targetId: string;
    targetType: 'FOLDER' | 'FILE';
}

export interface CheckPermissionRequest {
    targetId: string;
    targetType: 'FOLDER' | 'FILE';
}

export interface ShareLink {
    id: string;
    token: string;
    permissionType: string;
    expiryDate?: string;
    active: boolean;
    folder?: Folder;
    file?: FileDescriptor;
}

export interface PermissionItem {
    userId: string;
    username: string;
    email: string;
    fullName: string;
    avatarUrl?: string;
    permissionType: 'READ' | 'MODIFY' | 'FULL';
    isOwner: boolean;
}

export interface CheckPermissionResponse {
    permission: 'READ' | 'MODIFY' | 'FULL' | 'NONE';
    canAccess: boolean;
}

export interface SharedItem {
    id: string;
    name: string;
    type: 'FOLDER' | 'FILE' | 'DOCUMENT' | 'SPREADSHEET' | 'PRESENTATION' | 'PDF' | 'IMAGE' | 'VIDEO' | 'AUDIO' | 'ZIP' | 'TEXT' | 'CODE';
    owner: string;
    sharedDate: string;
    permissionType: string;
    active: boolean;
}

export const shareApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        // Share with a specific user
        shareWithUser: builder.mutation<void, ShareUserRequest>({
            query: (data) => ({
                url: '/api/sharing/user',
                method: 'POST',
                body: data,
            }),
            invalidatesTags: ['Shares'],
        }),

        // Create a public link
        shareByLink: builder.mutation<ShareLink, ShareLinkRequest>({
            query: (data) => ({
                url: '/api/sharing/link',
                method: 'POST',
                body: data,
            }),
            invalidatesTags: ['Shares'],
        }),

        // Unshare user
        unshareUser: builder.mutation<void, UnshareRequest>({
            query: (data) => ({
                url: '/api/sharing/user',
                method: 'DELETE',
                body: data,
            }),
            invalidatesTags: ['Shares'],
        }),

        // Unshare link (Revoke token)
        unshareLink: builder.mutation<void, string>({
            query: (token) => ({
                url: `/api/sharing/link/${token}`,
                method: 'DELETE',
            }),
            invalidatesTags: ['Shares'],
        }),

        // Get list of items shared with me
        getSharedWithMe: builder.query<SharedItem[], void>({
            query: () => '/api/sharing/me',
            providesTags: ['Shares'],
        }),

        // Check permission runtime
        checkPermission: builder.mutation<CheckPermissionResponse, CheckPermissionRequest>({
            query: (data) => ({
                url: '/api/sharing/check',
                method: 'POST',
                body: data,
            }),
        }),

        // Get Permissions List
        getPermissions: builder.query<PermissionItem[], { targetId: string; targetType: 'FOLDER' | 'FILE' }>({
            query: ({ targetId, targetType }) => `/api/sharing/permissions?targetId=${targetId}&targetType=${targetType}`,
            providesTags: ['Shares'],
        }),

        // Search users for suggestions
        searchUsers: builder.query<{ username: string; email: string }[], string>({
            query: (query) => `/api/sharing/search-users?query=${query}`,
        }),
    }),
});

export const {
    useShareWithUserMutation,
    useShareByLinkMutation,
    useUnshareUserMutation,
    useUnshareLinkMutation,
    useGetSharedWithMeQuery,
    useCheckPermissionMutation,
    useSearchUsersQuery,
    useGetPermissionsQuery,
} = shareApi;
