import { useQueryClient } from '@tanstack/react-query'

import { toast } from 'sonner'

import {
	useGetApiOrganizationsOrganizationslugBookingsBookingid,
	usePatchApiOrganizationsOrganizationslugBookingsBookingidCancel,
	usePatchApiOrganizationsOrganizationslugBookingsBookingidComplete,
} from '@/api/generated'

import { useOrganization } from '@/app/layouts/organization/organization-context'

import { BookingStatusBadge } from '@/components/booking-status-badge'

import { ConfirmationDialog } from '@/components/confirmation-dialog'

import { QueryFeedback } from '@/components/query-feedback'

import { Button } from '@/components/ui/button'

import { DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'

import { useBeforeDate } from '@/hooks/use-before-date'

import { formatBookingDate } from '@/lib/booking'

import { invalidateBookingQueries, invalidateOrganizationQueries } from '@/lib/react-query'

import type { OrganizationBooking } from './bookings-table'

export function BookingManagementDialog({ bookingId }: { bookingId: string }) {
	const { organization } = useOrganization()

	const query = useGetApiOrganizationsOrganizationslugBookingsBookingid(
		organization.slug,
		bookingId,
		{ query: { retry: false } }
	)

	return (
		<DialogContent>
			<DialogHeader>
				<DialogTitle>Booking details</DialogTitle>
				<DialogDescription>Booking information and available management actions.</DialogDescription>
			</DialogHeader>
			{query.isPending ? (
				<QueryFeedback loading />
			) : query.isError ? (
				<QueryFeedback
					message="Could not load this booking."
					onRetry={() => void query.refetch()}
				/>
			) : (
				query.data && <BookingContent item={query.data} />
			)}
		</DialogContent>
	)
}

function BookingContent({ item: { booking, court, customer } }: { item: OrganizationBooking }) {
	const { organization, isOwner } = useOrganization()

	const client = useQueryClient()

	const cancel = usePatchApiOrganizationsOrganizationslugBookingsBookingidCancel()

	const complete = usePatchApiOrganizationsOrganizationslugBookingsBookingidComplete()

	const beforeEnd = useBeforeDate(booking.endsAt)

	const busy = cancel.isPending || complete.isPending

	const canCancel = isOwner && beforeEnd && ['PENDING', 'CONFIRMED'].includes(booking.status)

	const canComplete = isOwner && !beforeEnd && booking.status === 'CONFIRMED'

	async function act(action: 'cancel' | 'complete') {
		try {
			await (action === 'cancel' ? cancel : complete).mutateAsync({
				organizationSlug: organization.slug,
				bookingId: booking.id,
			})

			toast.success(action === 'cancel' ? 'Booking canceled' : 'Booking completed')
		} finally {
			await Promise.all([
				invalidateOrganizationQueries(client, organization.slug),
				invalidateBookingQueries(client, court.id, booking.id),
			])
		}
	}

	return (
		<div className="space-y-4">
			<BookingStatusBadge status={booking.status} isExpired={booking.isExpired} />
			<dl className="space-y-3 text-sm">
				<div>
					<dt className="text-muted-foreground">Court</dt>
					<dd>{court.name}</dd>
				</div>
				<div>
					<dt className="text-muted-foreground">Customer</dt>
					<dd className="break-all">{customer.email}</dd>
				</div>
				<div>
					<dt className="text-muted-foreground">Schedule • São Paulo</dt>
					<dd>
						{formatBookingDate(booking.startsAt, 'DD MMM YYYY HH:mm')} –{' '}
						{formatBookingDate(booking.endsAt, 'HH:mm')}
					</dd>
				</div>
				<div>
					<dt className="text-muted-foreground">Booking value (informational)</dt>
					<dd>
						{(booking.price / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
					</dd>
				</div>
			</dl>
			{canCancel && (
				<ConfirmationDialog
					title="Cancel booking?"
					description="The time will become available again. This action cannot be undone."
					destructive
					onConfirm={() => act('cancel')}
				>
					<Button variant="destructive" disabled={busy}>
						Cancel booking
					</Button>
				</ConfirmationDialog>
			)}
			{canComplete && (
				<ConfirmationDialog
					title="Complete booking?"
					description="Confirm that this ended booking is complete. This action cannot be undone."
					onConfirm={() => act('complete')}
				>
					<Button disabled={busy}>Complete booking</Button>
				</ConfirmationDialog>
			)}
		</div>
	)
}
