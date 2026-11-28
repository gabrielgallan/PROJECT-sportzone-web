import type { Client, RequestConfig, ResponseConfig } from '@kubb/plugin-client/clients/axios'

export type { Client, RequestConfig, ResponseErrorConfig } from '@kubb/plugin-client/clients/axios'

import axios from 'axios'
import Cookies from 'js-cookie'
import { env } from '@/env'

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

const client: Client = <TResponseData, _TError = unknown, TRequestData = unknown>(
	config: RequestConfig<TRequestData>
): Promise<ResponseConfig<TResponseData>> =>
	api.request<TResponseData, ResponseConfig<TResponseData>>(config)

export default client
