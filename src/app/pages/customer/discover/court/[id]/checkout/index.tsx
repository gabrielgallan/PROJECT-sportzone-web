import { ChevronLeft } from 'lucide-react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useGetApiCourtsCourtid, useGetApiCourtsCourtidTimeSlotsDate } from '@/api/generated'
import { PageTitle } from '@/components/page-title'
import { QueryFeedback } from '@/components/query-feedback'
import { Button } from '@/components/ui/button'
import { useBeforeDate } from '@/hooks/use-before-date'
import {
	formatBookingDate,
	HOUR_IN_MS,
	hasAvailableBookingRange,
	isValidBookingRange,
} from '@/lib/booking'
import { CheckoutBookingCard } from './components/checkout-booking-card'
import { CheckoutPolicyCard } from './components/checkout-policy-card'
import { CheckoutPricingCard } from './components/checkout-pricing-card'

export function BookingCheckoutPage() {
	const [searchParams] = useSearchParams()
	const { courtId } = useParams<{ courtId: string }>()

	const startDate = new Date(searchParams.get('start') ?? '')
	const endDate = new Date(searchParams.get('end') ?? '')
	const hasDates = Number.isFinite(startDate.getTime()) && Number.isFinite(endDate.getTime())
	const beforeDeadline = useBeforeDate(
		hasDates ? new Date(startDate.getTime() - HOUR_IN_MS + 1).toISOString() : '1970-01-01T00:00:00Z'
	)
	const hasValidBookingRange = hasDates && beforeDeadline && isValidBookingRange(startDate, endDate)
	const courtQuery = useGetApiCourtsCourtid(courtId ?? '', {
		query: { enabled: !!courtId, retry: false, staleTime: 0 },
	})
	const slotsQuery = useGetApiCourtsCourtidTimeSlotsDate(
		courtId,
		hasValidBookingRange ? formatBookingDate(startDate, 'YYYY-MM-DD') : undefined,
		{
			query: {
				enabled: hasValidBookingRange && courtQuery.data?.court.status === 'ONLINE',
				staleTime: 0,
				refetchOnMount: 'always',
				retry: false,
			},
		}
	)
	const court = courtQuery.data
	const canConfirm =
		hasValidBookingRange &&
		court?.court.status === 'ONLINE' &&
		!slotsQuery.isFetching &&
		!courtQuery.isFetching &&
		hasAvailableBookingRange(slotsQuery.data?.timeSlots ?? [], startDate, endDate)
	if (!hasValidBookingRange)
		return (
			<main className="mx-auto max-w-300 p-6">
				<QueryFeedback message="This booking selection is invalid or no longer available. Select a new date and time.">
					<Link to={`/discover/court/${courtId}`}>Choose another time</Link>
				</QueryFeedback>
			</main>
		)
	if (courtQuery.isLoading || slotsQuery.isLoading) return <QueryFeedback loading />
	if (courtQuery.error || !court)
		return (
			<main className="p-6">
				<QueryFeedback
					message="Could not load this court."
					onRetry={() => {
						void courtQuery.refetch()
					}}
				>
					<Link to="/discover">Back to Discover</Link>
				</QueryFeedback>
			</main>
		)

	return (
		<>
			<PageTitle title="Booking Review" />

			{court && (
				<main className="mx-auto grid max-w-300 w-full gap-6 px-4 py-6">
					<header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
						<div className="max-w-2xl space-y-2">
							<div className="inline-flex items-center rounded-full border bg-muted/30 px-3 py-1 text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
								Booking review
							</div>

							<div className="space-y-2">
								<h1 className="text-2xl font-semibold tracking-tight">
									Review and confirm your booking
								</h1>
								<p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
									Review your court, schedule, and estimated amount before confirming your
									reservation.
								</p>
							</div>
						</div>

						<Link to={`/discover/court/${courtId}`}>
							<Button className="w-fit" variant="ghost">
								<ChevronLeft className="size-4" />
								Back
							</Button>
						</Link>
					</header>

					<div className="grid gap-6 md:grid-cols-[1fr_22rem]">
						<div className="space-y-6">
							<CheckoutBookingCard court={court.court} startDate={startDate} endDate={endDate} />

							<CheckoutPolicyCard />
							{!canConfirm && (
								<QueryFeedback
									message={
										slotsQuery.error
											? 'Could not check availability.'
											: 'This interval is no longer available. Choose another time.'
									}
									onRetry={() => {
										void slotsQuery.refetch()
										void courtQuery.refetch()
									}}
								>
									<Link to={`/discover/court/${courtId}`}>Choose another time</Link>
								</QueryFeedback>
							)}
						</div>

						<aside className="lg:top-6 lg:h-fit">
							<CheckoutPricingCard
								canConfirm={canConfirm}
								onRefresh={() => {
									void slotsQuery.refetch()
									void courtQuery.refetch()
								}}
								courtId={court.court.courtId}
								startDate={startDate}
								endDate={endDate}
								pricePerHourInCents={court.court.pricePerHour}
							/>
						</aside>
					</div>
				</main>
			)}
		</>
	)
}
