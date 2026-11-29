import { useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useGetApiCourts, useGetApiCourtsNearby } from '@/api/generated'
import { DiscoverCourtCard } from '@/components/discover-court-card'
import { PageTitle } from '@/components/page-title'
import { Pagination } from '@/components/pagination'
import { QueryFeedback } from '@/components/query-feedback'
import { parsePage } from '@/lib/booking'
import { DiscoverCourtFilters } from './components/discover-court-filters'

const LIMIT_PER_PAGE = 8

export function DiscoverPage() {
	const [searchParams, setSearchParams] = useSearchParams()
	const latitude = searchParams.get('latitude')
	const longitude = searchParams.get('longitude')
	const hasCoordinates =
		latitude !== null &&
		longitude !== null &&
		latitude.trim() !== '' &&
		longitude.trim() !== '' &&
		Number.isFinite(Number(latitude)) &&
		Math.abs(Number(latitude)) <= 90 &&
		Number.isFinite(Number(longitude)) &&
		Math.abs(Number(longitude)) <= 180
	const page = parsePage(searchParams.get('page'))
	const courts = useGetApiCourts(
		{
			courtName: searchParams.get('name') || undefined,
			courtAddress: searchParams.get('address') || undefined,
			sportSlug: searchParams.get('sports') || undefined,
			page: String(page),
			limit: String(LIMIT_PER_PAGE),
		},
		{ query: { enabled: !hasCoordinates } }
	)
	const nearbyCourts = useGetApiCourtsNearby(
		{
			latitude: latitude ?? '',
			longitude: longitude ?? '',
			page: String(page),
			limit: String(LIMIT_PER_PAGE),
		},
		{ query: { enabled: hasCoordinates } }
	)
	const query = hasCoordinates ? nearbyCourts : courts
	const courtsList = query.data

	useEffect(() => {
		if (
			(searchParams.has('page') && searchParams.get('page') !== String(page)) ||
			(!hasCoordinates && (latitude !== null || longitude !== null)) ||
			(courtsList && page > 1 && (page - 1) * LIMIT_PER_PAGE >= courtsList.meta.total)
		) {
			setSearchParams(
				(params) => {
					params.delete('page')
					if (!hasCoordinates) {
						params.delete('latitude')
						params.delete('longitude')
					}
					return params
				},
				{ replace: true }
			)
		}
	}, [searchParams, setSearchParams, page, latitude, longitude, hasCoordinates, courtsList])

	function handlePaginate(nextPage: number) {
		setSearchParams((params) => {
			params.set('page', String(nextPage))
			return params
		})
	}

	return (
		<>
			<PageTitle title="Discover" />
			<main className="flex flex-col p-6 w-full gap-6">
				<DiscoverCourtFilters />
				{hasCoordinates && (
					<p className="text-sm text-muted-foreground">
						Showing courts within 10 km of your location. Search with filters to leave nearby mode.
					</p>
				)}
				{query.isLoading ? (
					<QueryFeedback loading />
				) : query.isError ? (
					<QueryFeedback
						message="Could not load courts."
						onRetry={() => {
							void query.refetch()
						}}
					/>
				) : courtsList?.data.length === 0 ? (
					<QueryFeedback message="No courts found. Try another location or clear your filters." />
				) : (
					<div className="grid gap-6 md:grid-cols-3 2xl:grid-cols-4">
						{courtsList?.data.map((court) => (
							<DiscoverCourtCard key={court.courtId} court={court} />
						))}
					</div>
				)}
				{courtsList && courtsList.meta.total > 0 && (
					<Pagination
						page={page}
						limit={LIMIT_PER_PAGE}
						total={courtsList.meta.total}
						onPageChange={handlePaginate}
					/>
				)}
			</main>
		</>
	)
}
