import { useSearchParams } from 'react-router-dom'
import z from 'zod'
import { type GetApiCourtsNearby200, useGetApiCourts, useGetApiCourtsNearby } from '@/api/generated'
import { DiscoverCourtCard } from '@/components/discover-court-card'
import { PageTitle } from '@/components/page-title'
import { Pagination } from '@/components/pagination'
import { DiscoverCourtFilters } from './components/discover-court-filters'

const LIMIT_PER_PAGE = 8

export function DiscoverPage() {
	const [searchParams, setSearchParams] = useSearchParams()

	const courtName = searchParams.get('name') ?? undefined
	const courtAddress = searchParams.get('address') ?? undefined
	const sport = searchParams.get('sports') ?? undefined

	const latitude = searchParams.get('latitude')
	const longitude = searchParams.get('longitude')

	const hasCoordinates = !!latitude && !!longitude

	const page = z.coerce.number().parse(searchParams.get('page') ?? '1')

	function handlePaginate(page: number) {
		setSearchParams((url) => {
			url.set('page', String(page))

			return url
		})
	}

	const { data: courts } = useGetApiCourts(
		{
			courtName,
			courtAddress,
			sportSlug: sport,
			page: String(page),
			limit: String(LIMIT_PER_PAGE),
		},
		{
			query: {
				enabled: !hasCoordinates,
			},
		}
	)

	const { data: nearbyCourts } = useGetApiCourtsNearby(
		{
			latitude: latitude,
			longitude: longitude,
		},
		{
			query: {
				enabled: hasCoordinates,
			},
		}
	)

	let courtsList: GetApiCourtsNearby200 | undefined

	if (hasCoordinates) {
		courtsList = nearbyCourts
	} else {
		courtsList = courts
	}

	return (
		<>
			<PageTitle title="Discover" />
			<main className="flex flex-col p-6 w-fit gap-6">
				<DiscoverCourtFilters />

				<div className="grid gap-6 md:grid-cols-3 2xl:grid-cols-4">
					{courtsList?.data.map((court) => {
						return <DiscoverCourtCard key={court.courtId} court={court} />
					})}
				</div>

				<footer>
					{courtsList && (
						<Pagination
							page={page}
							limit={LIMIT_PER_PAGE}
							total={courtsList.meta.total}
							onPageChange={handlePaginate}
						/>
					)}
				</footer>
			</main>
		</>
	)
}
