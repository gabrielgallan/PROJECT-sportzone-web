import assert from 'node:assert/strict'
import Cookies from 'js-cookie'
import { queryClient } from '../src/lib/react-query'
import { clearSession, shouldExpireSession, startSession } from '../src/lib/session'

const jar = new Map<string, string>()
Object.defineProperty(globalThis, 'document', {
	configurable: true,
	value: Object.defineProperty({}, 'cookie', {
		get: () => Array.from(jar, ([key, value]) => `${key}=${value}`).join('; '),
		set: (value: string) => {
			const [pair] = value.split(';')
			const separator = pair.indexOf('=')
			const name = pair.slice(0, separator)
			const expires = /expires=([^;]+)/i.exec(value)?.[1]
			if (expires && new Date(expires).getTime() < Date.now()) jar.delete(name)
			else jar.set(name, pair.slice(separator + 1))
		},
	}),
})

let checks = 0
for (const [status, authorization, url, token, expected] of [
	[401, 'Bearer current', '/api/bookings', 'current', true],
	[401, 'Bearer old', '/api/bookings', 'current', false],
	[401, 'Bearer current', '/api/sessions', 'current', false],
	[401, 'Bearer current', '/api/sessions/google', 'current', false],
	[401, 'Bearer current', '/api/sessions/github', 'current', false],
	[401, undefined, '/api/bookings', 'current', false],
	[401, 'Bearer old', '/api/bookings', undefined, false],
	[403, 'Bearer current', '/api/bookings', 'current', false],
	[500, 'Bearer current', '/api/bookings', 'current', false],
	[undefined, 'Bearer current', '/api/bookings', 'current', false],
] as const) {
	assert.equal(shouldExpireSession(status, authorization, url, token), expected)
	checks++
}

queryClient.setQueryData(['private-account'], { email: 'old@mvp.test' })
let aborted = false
const pending = queryClient
	.fetchQuery({
		queryKey: ['private-in-flight'],
		queryFn: ({ signal }) =>
			new Promise((_, reject) => {
				signal.addEventListener(
					'abort',
					() => {
						aborted = true
						reject(new Error('aborted'))
					},
					{ once: true }
				)
			}),
	})
	.catch(() => {})
await startSession('new-token')
await pending
assert.equal(aborted, true)
assert.equal(queryClient.getQueryCache().getAll().length, 0)
assert.equal(Cookies.get('access-token'), 'new-token')
checks += 3
queryClient.setQueryData(['new-account'], { email: 'new@mvp.test' })
await clearSession()
assert.equal(Cookies.get('access-token'), undefined)
assert.equal(queryClient.getQueryCache().getAll().length, 0)
checks += 2
console.log(`${checks} session isolation and expiration checks passed.`)
