import { useQuery } from '@tanstack/react-query'
import { getApiOrganizations, getApiOrganizationsQueryKey } from '@/api/generated'

export function useOrganizations() {
	return useQuery({
		queryKey: [...getApiOrganizationsQueryKey(), 'all'],
		queryFn: async ({ signal }) => {
			const first = await getApiOrganizations({ page: '1', limit: '100' }, { signal })
			const organizations = [...first.data]
			for (let page = 2; organizations.length < first.meta.total; page++) {
				const next = await getApiOrganizations({ page: String(page), limit: '100' }, { signal })
				if (!next.data.length) break
				organizations.push(...next.data)
			}
			return { ...first, data: organizations }
		},
		retry: false,
	})
}
