import { Link, useParams } from 'react-router-dom'
import {
	type GetApiBookingsBookingid200,
	useGetApiBookingsBookingid,
	useGetApiCourtsCourtid,
} from '@/api/generated'
import { PageTitle } from '@/components/page-title'
import { QueryFeedback } from '@/components/query-feedback'
import { BookingCourtCard } from './components/booking-court-card'
import { BookingDetailsHeader } from './components/booking-details-header'
import { BookingDetailsSidebar } from './components/booking-details-sidebar'
import { BookingScheduleCard } from './components/booking-schedule-card'
import { BookingStatusAlert } from './components/booking-status-alert'
import { BookingSummaryCard } from './components/booking-summary-card'

export function BookingDetailsPage() {
	const { bookingId } = useParams()
	const query = useGetApiBookingsBookingid(bookingId ?? '', {
		query: { enabled: !!bookingId, retry: false },
	})
	return (
		<>
			<PageTitle title="Booking Details" />
			{query.isLoading ? (
				<QueryFeedback loading />
			) : query.error || !query.data ? (
				<main className="p-6">
					<QueryFeedback
						message={
							query.error?.response?.status === 404
								? 'Booking not found or unavailable for your account.'
								: 'Could not load your booking.'
						}
						onRetry={() => {
							void query.refetch()
						}}
					>
						<Link to="/my-bookings">Back to My Bookings</Link>
					</QueryFeedback>
				</main>
			) : (
				<BookingDetailsContent details={query.data.booking} />
			)}
		</>
	)
}

function BookingDetailsContent({ details }: { details: GetApiBookingsBookingid200['booking'] }) {
	const { booking, court } = details
	const { data } = useGetApiCourtsCourtid(court.id, { query: { retry: false } })
	const supportPageParams = new URLSearchParams({
		subject: 'booking',
		issue: `Booking ID: ${booking.id}`,
	})
	return (
		<main className="mx-auto grid max-w-300 w-full gap-6 py-6 px-4">
			<BookingDetailsHeader booking={booking} courtName={court.name} />
			<BookingStatusAlert booking={booking} />
			<div className="grid gap-6 lg:grid-cols-[1fr_360px]">
				<div className="grid gap-6">
					<BookingCourtCard court={court} extraCourt={data?.court} />
					<BookingScheduleCard booking={booking} />
					<BookingSummaryCard booking={booking} />
				</div>
				<BookingDetailsSidebar
					booking={booking}
					courtId={court.id}
					supportPageSearch={supportPageParams.toString()}
				/>
			</div>
		</main>
	)
}
