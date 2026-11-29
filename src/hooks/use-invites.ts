import { useQuery } from '@tanstack/react-query'
import { getApiInvites, getApiInvitesQueryKey } from '@/api/generated'
export function useInvites() {
	return useQuery({
		queryKey: [...getApiInvitesQueryKey(), 'all'],
		queryFn: async ({ signal }) => {
			const first = await getApiInvites({ page: '1', limit: '100' }, { signal })
			const data = [...first.data]
			for (let page = 2; data.length < first.meta.total; page++) {
				const next = await getApiInvites({ page: String(page), limit: '100' }, { signal })
				if (!next.data.length) break
				data.push(...next.data)
			}
			return { ...first, data }
		},
		retry: false,
	})
}
