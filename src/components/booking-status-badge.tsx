import type { ApiBookingStatus } from '@/lib/booking'
import { cn } from '@/lib/utils'
import type { BookingStatus } from '@/types/booking'

export const bookingStatusMap: Record<ApiBookingStatus, string> = {
	CONFIRMED: 'Confirmed',
	PENDING: 'Pending',
	CANCELLED: 'Canceled',
	COMPLETED: 'Completed',
}

const bookingStatusClassMap: Record<ApiBookingStatus, string> = {
	CONFIRMED: 'bg-primary/10 text-primary',
	PENDING: 'bg-amber-500/10 text-amber-500',
	CANCELLED: 'bg-rose-600/10 text-rose-600',
	COMPLETED: 'bg-gray-500/10 text-gray-500',
}

export const bookingStatusColorMap: Record<ApiBookingStatus, string> = {
	CONFIRMED: 'primary',
	PENDING: 'amber-500',
	CANCELLED: 'rose-500',
	COMPLETED: 'gray-500',
}

export function normalizeBookingStatus(status: ApiBookingStatus | BookingStatus): ApiBookingStatus {
	return status === 'canceled' ? 'CANCELLED' : (status.toUpperCase() as ApiBookingStatus)
}

const dotClassMap: Record<ApiBookingStatus, string> = {
	CONFIRMED: 'bg-primary',
	PENDING: 'bg-amber-500',
	CANCELLED: 'bg-rose-500',
	COMPLETED: 'bg-gray-500',
}

interface BookingStatusBadgeProps {
	status: ApiBookingStatus | BookingStatus
	variant?: 'badge' | 'dot'
	isExpired?: boolean
}

export function BookingStatusBadge({
	status,
	variant = 'badge',
	isExpired = false,
}: BookingStatusBadgeProps) {
	const normalizedStatus = normalizeBookingStatus(status)
	const label =
		isExpired && normalizedStatus === 'PENDING' ? 'Expired' : bookingStatusMap[normalizedStatus]
	const bgSolid = dotClassMap[normalizedStatus]

	return (
		<>
			{variant === 'badge' ? (
				<span
					className={cn(
						'inline-flex h-fit items-center rounded-full px-3 py-1 text-xs font-medium',
						bookingStatusClassMap[normalizedStatus]
					)}
				>
					{label}
				</span>
			) : (
				<div className="flex gap-2 items-center">
					<span className={cn(['block h-1.5 w-1.5 rounded', bgSolid])} />
					{label}
				</div>
			)}
		</>
	)
}
