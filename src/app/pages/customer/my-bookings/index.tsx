import { Fragment, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { z } from 'zod'
import { useGetApiBookings } from '@/api/generated'
import { PageTitle } from '@/components/page-title'
import { Pagination } from '@/components/pagination'
import { QueryFeedback } from '@/components/query-feedback'
import { useBookingsHistoryByDate } from '@/hooks/use-bookings-history-by-date'
import { type ApiBookingStatus, calendarDayToISO, parsePage } from '@/lib/booking'
import { BookingHistoryCard } from './components/booking-history-card'
import { BookingsHistoryFilters } from './components/bookings-history-filters'

const LIMIT_PER_PAGE = 10
const statusSchema = z.enum(['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'])
export function BookingsPage() {
	const [params, setParams] = useSearchParams()
	const page = parsePage(params.get('page'))
	const status = statusSchema.safeParse(params.get('status'))
	const from = z.iso.date().safeParse(params.get('dateFrom'))
	const to = z.iso.date().safeParse(params.get('dateTo'))
	const hasRange = from.success && to.success && from.data <= to.data
	const query = useGetApiBookings({
		page: String(page),
		limit: String(LIMIT_PER_PAGE),
		status: status.success ? (status.data as ApiBookingStatus) : undefined,
		dateFrom: hasRange ? calendarDayToISO(new Date(`${from.data}T00:00:00`)) : undefined,
		dateTo: hasRange ? calendarDayToISO(new Date(`${to.data}T00:00:00`), true) : undefined,
	})
	const bookingsByDate = useBookingsHistoryByDate(query.data?.data)
	useEffect(() => {
		const invalidPage = params.has('page') && params.get('page') !== String(page)
		const invalidRange = (params.has('dateFrom') || params.has('dateTo')) && !hasRange
		const invalidStatus = params.has('status') && !status.success
		const outsidePage =
			query.data && page > 1 && (page - 1) * LIMIT_PER_PAGE >= query.data.meta.total
		if (invalidPage || invalidRange || invalidStatus || outsidePage)
			setParams(
				(url) => {
					url.delete('page')
					if (invalidRange) {
						url.delete('dateFrom')
						url.delete('dateTo')
					}
					if (invalidStatus) url.delete('status')
					return url
				},
				{ replace: true }
			)
	}, [params, setParams, page, hasRange, status.success, query.data])
	return (
		<>
			<PageTitle title="My Bookings" />
			<main className="flex flex-col p-6 gap-4">
				<BookingsHistoryFilters />
				{query.isLoading ? (
					<QueryFeedback loading />
				) : query.isError ? (
					<QueryFeedback
						message="Could not load your bookings."
						onRetry={() => {
							void query.refetch()
						}}
					/>
				) : query.data?.data.length === 0 ? (
					<QueryFeedback message="No bookings found. Try another period or discover a court to make your first booking." />
				) : (
					<div className="flex flex-col gap-2">
						{bookingsByDate.map(({ date, items }) => (
							<Fragment key={date}>
								<span className="text-base text-muted-foreground my-2">Created on {date}</span>
								<div className="space-y-4">
									{items.map((item) => (
										<BookingHistoryCard key={item.booking.id} item={item} />
									))}
								</div>
							</Fragment>
						))}
					</div>
				)}
				{query.data && query.data.meta.total > 0 && (
					<Pagination
						page={page}
						limit={LIMIT_PER_PAGE}
						total={query.data.meta.total}
						onPageChange={(next) =>
							setParams((url) => {
								url.set('page', String(next))
								return url
							})
						}
					/>
				)}
			</main>
		</>
	)
}
