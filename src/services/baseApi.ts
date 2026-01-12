import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

export const baseApi = createApi({
    reducerPath: 'api',
    baseQuery: fetchBaseQuery({
        baseUrl: 'http://localhost:8080',
        prepareHeaders: (headers, { getState }) => {
            const token = (getState() as any).auth?.accessToken
            console.log('🔑 Token from state:', token ? `${token.substring(0, 20)}...` : 'NO TOKEN')
            headers.set('Accept', 'application/json')
            if (token) {
                headers.set('authorization', `Bearer ${token}`)
            }
            return headers
        },
    }),
    tagTypes: ['Folders', 'Shares'],
    endpoints: () => ({}),
})
