import { QueryClient } from '@tanstack/react-query'

export const queryClient = new QueryClient()

export async function invalidateOrganizationQueries(client: QueryClient, organizationSlug: string) {
	await client.invalidateQueries({
		predicate: ({ queryKey }) => {
			const key = queryKey[0] as
				| { url?: string; params?: { organizationSlug?: string } }
				| undefined
			return (
				key?.url?.startsWith('/api/organizations') === true &&
				(!key.params?.organizationSlug || key.params.organizationSlug === organizationSlug)
			)
		},
	})
}

export async function invalidateBookingQueries(
	client: QueryClient,
	courtId: string,
	bookingId?: string
) {
	await Promise.all([
		client.invalidateQueries({ queryKey: [{ url: '/api/bookings' }] }),
		client.invalidateQueries({
			queryKey: [{ url: '/api/courts/:courtId/time-slots/:date', params: { courtId } }],
		}),
		...(bookingId
			? [
					client.invalidateQueries({
						queryKey: [{ url: '/api/bookings/:bookingId', params: { bookingId } }],
					}),
				]
			: []),
	])
}
