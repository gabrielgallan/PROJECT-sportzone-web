import { useEffect, useState } from 'react'

import { useSearchParams } from 'react-router-dom'

import { z } from 'zod'

import {
	type GetApiOrganizationsOrganizationslugBookings200,
	useGetApiOrganizationsOrganizationslugBookings,
} from '@/api/generated'

import { useOrganization } from '@/app/layouts/organization/organization-context'

import { BookingStatusBadge } from '@/components/booking-status-badge'

import { Pagination } from '@/components/pagination'

import { QueryFeedback } from '@/components/query-feedback'

import { Button } from '@/components/ui/button'

import { Dialog, DialogTrigger } from '@/components/ui/dialog'

import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from '@/components/ui/table'

import { calendarDayToISO, formatBookingDate, parsePage } from '@/lib/booking'

import { BookingManagementDialog } from './booking-management-dialog'

export type OrganizationBooking = GetApiOrganizationsOrganizationslugBookings200['data'][number]

export function BookingsTable() {
	const { organization } = useOrganization()

	const [params, setParams] = useSearchParams()

	const [selected, setSelected] = useState<string | null>(null)

	const page = parsePage(params.get('page'))

	const status = z
		.enum(['PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED'])
		.safeParse(params.get('status'))

	const from = z.iso.date().safeParse(params.get('dateFrom')),
		to = z.iso.date().safeParse(params.get('dateTo'))

	const range = from.success && to.success && from.data <= to.data

	const query = useGetApiOrganizationsOrganizationslugBookings(
		organization.slug,
		{
			page: String(page),
			limit: '10',
			status: status.success ? status.data : undefined,
			dateFrom: range ? calendarDayToISO(new Date(`${from.data}T00:00:00`)) : undefined,
			dateTo: range ? calendarDayToISO(new Date(`${to.data}T00:00:00`), true) : undefined,
		},
		{ query: { retry: false } }
	)

	useEffect(() => {
		const invalidRange = (params.has('dateFrom') || params.has('dateTo')) && !range

		const invalidStatus = params.has('status') && !status.success

		if (
			invalidRange ||
			invalidStatus ||
			(params.has('page') && params.get('page') !== String(page)) ||
			(query.data && page > Math.max(1, Math.ceil(query.data.meta.total / 10)))
		)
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
	}, [params, setParams, range, status.success, page, query.data])

	if (query.isPending) return <QueryFeedback loading />

	if (query.isError)
		return <QueryFeedback message="Could not load bookings." onRetry={() => void query.refetch()} />

	return (
		<>
			{!query.data?.data.length ? (
				<QueryFeedback message="No bookings found for these filters." />
			) : (
				<div className="overflow-hidden rounded-sm border">
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>Court</TableHead>
								<TableHead>Customer</TableHead>
								<TableHead>Scheduled time • São Paulo</TableHead>
								<TableHead>Value</TableHead>
								<TableHead>Status</TableHead>
								<TableHead>Details</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{query.data.data.map(({ booking, court, customer }) => (
								<TableRow key={booking.id}>
									<TableCell>{court.name}</TableCell>
									<TableCell>{customer.email}</TableCell>
									<TableCell>
										{formatBookingDate(booking.startsAt, 'DD MMM YYYY HH:mm')} –{' '}
										{formatBookingDate(booking.endsAt, 'HH:mm')}
									</TableCell>
									<TableCell>
										{(booking.price / 100).toLocaleString('en-US', {
											style: 'currency',
											currency: 'USD',
										})}
									</TableCell>
									<TableCell>
										<BookingStatusBadge status={booking.status} isExpired={booking.isExpired} />
									</TableCell>
									<TableCell>
										<Dialog
											open={selected === booking.id}
											onOpenChange={(open) => setSelected(open ? booking.id : null)}
										>
											<DialogTrigger asChild>
												<Button variant="outline" size="sm">
													Details
												</Button>
											</DialogTrigger>
											{selected === booking.id && (
												<BookingManagementDialog bookingId={booking.id} />
											)}
										</Dialog>
									</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>
				</div>
			)}
			{query.data && (
				<Pagination
					page={page}
					limit={10}
					total={query.data.meta.total}
					onPageChange={(value) =>
						setParams((url) => {
							url.set('page', String(value))
							return url
						})
					}
				/>
			)}
		</>
	)
}
