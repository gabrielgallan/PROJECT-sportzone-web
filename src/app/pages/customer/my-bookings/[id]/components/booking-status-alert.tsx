import { Ban, CalendarCheck, CheckCheck, Clock, type LucideIcon } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import type { ApiBooking, ApiBookingStatus } from '@/lib/booking'
import { cn } from '@/lib/utils'

interface BookingStatusAlertProps {
	booking: ApiBooking
}

interface StatusAlertMapItem {
	icon: LucideIcon
	title: string
	description: string
	className: string
}

const statusAlertMap: Record<ApiBookingStatus, StatusAlertMapItem> = {
	CONFIRMED: {
		icon: CheckCheck,
		title: 'Booking confirmed!',
		description: 'Your booking is confirmed and ready.',
		className: 'text-primary bg-primary/10',
	},
	CANCELLED: {
		icon: Ban,
		title: 'Booking canceled',
		description: 'This booking has been canceled.',
		className: 'text-rose-500 bg-rose-500/10',
	},
	COMPLETED: {
		icon: CalendarCheck,
		title: 'Booking already completed',
		description: 'This booking has already taken place.',
		className: 'text-muted-foreground bg-muted/40',
	},
	PENDING: {
		icon: Clock,
		title: 'Pending booking',
		description: 'Your booking is pending and waiting for confirmation.',
		className: 'text-yellow-600 bg-yellow-500/10',
	},
}

export function BookingStatusAlert({ booking }: BookingStatusAlertProps) {
	const { icon: Icon, title, description, className } = statusAlertMap[booking.status]

	return (
		<Alert className={cn(['flex items-center p-0 border-0', className])}>
			<div className="p-6">
				<Icon className="size-6" />
			</div>
			<div>
				<AlertTitle className="font-semibold">
					{booking.isExpired ? 'Booking expired' : title}
				</AlertTitle>
				<AlertDescription>
					{booking.isExpired
						? 'This pending reservation expired and no longer holds the court. Choose a new available time.'
						: description}
				</AlertDescription>
			</div>
		</Alert>
	)
}
