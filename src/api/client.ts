import type { Client, RequestConfig, ResponseConfig } from '@kubb/plugin-client/clients/axios'

export type { Client, RequestConfig, ResponseErrorConfig } from '@kubb/plugin-client/clients/axios'

import axios from 'axios'
import Cookies from 'js-cookie'
import { env } from '@/env'
import { clearSession, shouldExpireSession } from '@/lib/session'

const api = axios.create({
	baseURL: env.VITE_API_URL,
})

api.interceptors.request.use((config) => {
	const token = Cookies.get('access-token')

	if (token) {
		config.headers.Authorization = `Bearer ${token}`
	}

	return config
})

api.interceptors.response.use(
	(response) => response,
	(error: unknown) => {
		if (
			axios.isAxiosError(error) &&
			shouldExpireSession(
				error.response?.status,
				error.config?.headers?.Authorization,
				error.config?.url,
				Cookies.get('access-token')
			)
		) {
			void clearSession().then(() => {
				if (!window.location.pathname.startsWith('/auth/')) window.location.replace('/auth/sign-in')
			})
		}
		return Promise.reject(error)
	}
)

const client: Client = <TResponseData, _TError = unknown, TRequestData = unknown>(
	config: RequestConfig<TRequestData>
): Promise<ResponseConfig<TResponseData>> =>
	api.request<TResponseData, ResponseConfig<TResponseData>>(config)

export default client
