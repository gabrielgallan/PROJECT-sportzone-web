import { ChevronRight, HelpCircle, MessageCircle, Repeat2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useBeforeDate } from '@/hooks/use-before-date'
import type { ApiBooking } from '@/lib/booking'
import { CancelBookingModal } from './cancel-booking-modal'

interface BookingDetailsSidebarProps {
	booking: ApiBooking
	courtId: string
	supportPageSearch: string
}

export function BookingDetailsSidebar({
	booking,
	courtId,
	supportPageSearch,
}: BookingDetailsSidebarProps) {
	const isBeforeStart = useBeforeDate(booking.startsAt)
	const canCancel = isBeforeStart && ['PENDING', 'CONFIRMED'].includes(booking.status)

	return (
		<aside className="flex flex-col gap-4">
			<div className="space-y-4">
				{canCancel && (
					<CancelBookingModal bookingId={booking.id} courtId={courtId} canCancel={canCancel} />
				)}

				{['COMPLETED'].includes(booking.status) && (
					<Link to={`/discover/court/${courtId}`} className="block">
						<Card className="group hover:text-teal-500 cursor-pointer transition-colors">
							<CardContent className="flex items-center justify-between">
								<div className="space-y-2">
									<div className="flex items-center gap-2">
										<Repeat2 className="size-4" />
										<CardTitle className="text-sm">Book again</CardTitle>
									</div>

									<CardDescription className="text-xs">
										You like this play? Book in this court again
									</CardDescription>
								</div>

								<div>
									<ChevronRight className="size-4 text-muted-foreground group-hover:text-teal-500" />
								</div>
							</CardContent>
						</Card>
					</Link>
				)}

				{['COMPLETED'].includes(booking.status) && (
					<Link to={`/discover/court/${courtId}#reviews`} className="block">
						<Card className="group hover:text-amber-500 cursor-pointer transition-colors">
							<CardContent className="flex items-center justify-between">
								<div className="space-y-2">
									<div className="flex items-center gap-2">
										<MessageCircle className="size-4" />
										<CardTitle className="text-sm">Review this court</CardTitle>
									</div>

									<CardDescription className="text-xs" />
								</div>

								<div>
									<ChevronRight className="size-4 text-muted-foreground group-hover:text-amber-500" />
								</div>
							</CardContent>
						</Card>
					</Link>
				)}
			</div>

			<Card className="bg-muted-foreground/5">
				<CardHeader className="flex items-center gap-2">
					<HelpCircle className="size-4" />
					<CardTitle className="text-sm">Need help with this booking ?</CardTitle>
				</CardHeader>

				<CardContent>
					<Link to={`/support?${supportPageSearch}`}>
						<Button className="p-0" variant="link">
							Contact our support team
						</Button>
					</Link>
				</CardContent>
			</Card>
		</aside>
	)
}
