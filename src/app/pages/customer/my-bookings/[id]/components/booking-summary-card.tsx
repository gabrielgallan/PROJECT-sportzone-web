import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import type { ApiBooking } from '@/lib/booking'

export function BookingSummaryCard({ booking }: { booking: ApiBooking }) {
	const hours =
		(new Date(booking.endsAt).getTime() - new Date(booking.startsAt).getTime()) / 3600000
	const amount = (booking.price / 100).toLocaleString('en-US', {
		style: 'currency',
		currency: 'USD',
	})
	return (
		<Card>
			<CardHeader>
				<CardTitle>Booking summary</CardTitle>
			</CardHeader>
			<CardContent className="grid gap-4">
				<div className="flex items-center justify-between text-sm">
					<span className="text-muted-foreground">Duration</span>
					<span>{hours}h</span>
				</div>
				<Separator />
				<div className="flex items-center justify-between font-semibold">
					<span>Total</span>
					<span>{amount}</span>
				</div>
			</CardContent>
		</Card>
	)
}
