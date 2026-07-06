import { Fragment } from 'react'
import { useSearchParams } from 'react-router-dom'
import z from 'zod'
import { useGetApiBookings } from '@/api/generated'
import { PageTitle } from '@/components/page-title'
import { Pagination } from '@/components/pagination'
import { useBookingsHistoryByDate } from '@/hooks/use-bookings-history-by-date'
import { BookingHistoryCard } from './components/booking-history-card'
import { BookingsHistoryFilters } from './components/bookings-history-filters'

const LIMIT_PER_PAGE = 10

export function BookingsPage() {
	const [searchParams, setSearchParams] = useSearchParams()

	const page = z.coerce.number().parse(searchParams.get('page') ?? '1')

	const { data: bookingsList } = useGetApiBookings({
		page: String(page),
		limit: String(LIMIT_PER_PAGE),
	})

	const bookingsByDate = useBookingsHistoryByDate(bookingsList?.data)

	function handlePaginate(page: number) {
		setSearchParams((url) => {
			url.set('page', String(page))

			return url
		})
	}

	return (
		<>
			<PageTitle title="My Bookings" />

			{bookingsList && (
				<div className="flex flex-col p-6 gap-4">
					<BookingsHistoryFilters />

					<div className="flex flex-col gap-2">
						{bookingsByDate.map(({ date, items }) => {
							return (
								<Fragment key={date}>
									<span className="text-base text-muted-foreground my-2">{date}</span>

									<div className="space-y-4">
										{items.map((item) => (
											<BookingHistoryCard key={item.booking.id} item={item} />
										))}
									</div>
								</Fragment>
							)
						})}
					</div>

					<footer>
						<Pagination
							page={bookingsList.meta.page}
							limit={bookingsList.meta.limit}
							total={bookingsList.meta.total}
							onPageChange={handlePaginate}
						/>
					</footer>
				</div>
			)}
		</>
	)
}
