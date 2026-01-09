import { baseApi } from '../../services/baseApi'

export const authApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        login: builder.mutation<any, { username: string; password: string }>({
            query: ({ username, password }) => ({
                url: '/oauth2/token',
                method: 'POST',
                headers: {
                    Authorization: `Basic ${btoa('ecm-jmix:my-secret')}`, // Updated client-id based on previous context, verify secret!
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: `grant_type=password&username=${username}&password=${password}`,
            }),
        }),
    }),
})

export const { useLoginMutation } = authApi
