import Cookies from 'js-cookie'
import { queryClient } from './react-query'

export async function clearSession() {
	Cookies.remove('access-token')
	await queryClient.cancelQueries()
	queryClient.clear()
}

export async function startSession(token: string) {
	await queryClient.cancelQueries()
	queryClient.clear()
	Cookies.set('access-token', token)
}

export function shouldExpireSession(
	status: number | undefined,
	authorization: unknown,
	url: string | undefined,
	currentToken: string | undefined
) {
	return (
		status === 401 &&
		!!currentToken &&
		authorization === `Bearer ${currentToken}` &&
		!/(?:^|\/)sessions(?:\/|$|\?)/.test(url ?? '')
	)
}
