import { ChevronLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { type ApiBooking, formatBookingDate } from '@/lib/booking'

interface BookingDetailsHeaderProps {
	booking: ApiBooking
	courtName: string
}
export function BookingDetailsHeader({ booking, courtName }: BookingDetailsHeaderProps) {
	return (
		<header className="flex justify-between items-start gap-4">
			<div className="space-y-1">
				<h1 className="text-xl md:text-2xl font-semibold tracking-tight">Booking details</h1>
				<span className="text-sm md:text-base text-muted-foreground">
					View your reservation for {formatBookingDate(booking.startsAt, 'DD MMM')} at {courtName}
				</span>
			</div>
			<Link to="/my-bookings">
				<Button variant="ghost">
					<ChevronLeft className="size-4" />
					Back
				</Button>
			</Link>
		</header>
	)
}
