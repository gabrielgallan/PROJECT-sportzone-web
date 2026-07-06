import type { BookingStatusEnumKey } from '@/api/generated'
import { cn } from '@/lib/utils'

export const bookingStatusMap: Record<BookingStatusEnumKey, string> = {
	CONFIRMED: 'Confirmed',
	PENDING: 'Pending',
	CANCELLED: 'Canceled',
	COMPLETED: 'Completed',
}

const bookingStatusClassMap: Record<BookingStatusEnumKey, string> = {
	CONFIRMED: 'bg-primary/10 text-primary',
	PENDING: 'bg-amber-500/10 text-amber-500',
	CANCELLED: 'bg-rose-600/10 text-rose-600',
	COMPLETED: 'bg-gray-500/10 text-gray-500',
}

export const bookingStatusColorMap: Record<BookingStatusEnumKey, string> = {
	CONFIRMED: 'primary',
	PENDING: 'amber-500',
	CANCELLED: 'rose-500',
	COMPLETED: 'gray-500',
}

interface BookingStatusBadgeProps {
	status: BookingStatusEnumKey
	variant?: 'badge' | 'dot'
}

export function BookingStatusBadge({ status, variant = 'badge' }: BookingStatusBadgeProps) {
	const bgSolid = `bg-${bookingStatusColorMap[status]}`

	return (
		<>
			{variant === 'badge' ? (
				<span
					className={cn(
						'inline-flex h-fit items-center rounded-full px-3 py-1 text-xs font-medium',
						bookingStatusClassMap[status]
					)}
				>
					{bookingStatusMap[status]}
				</span>
			) : (
				<div className="flex gap-2 items-center">
					<span className={cn(['block h-1.5 w-1.5 rounded', bgSolid])} />
					{bookingStatusMap[status]}
				</div>
			)}
		</>
	)
}
