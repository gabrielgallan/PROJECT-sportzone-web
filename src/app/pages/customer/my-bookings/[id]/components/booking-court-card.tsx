import { MapPin } from 'lucide-react'
import type { GetApiBookingsBookingid200, GetApiCourtsCourtid200 } from '@/api/generated'
import { RatingStars } from '@/components/rating-stars'
import { Card, CardContent } from '@/components/ui/card'
import { formatRating } from '@/lib/format-rating'

interface BookingCourtCardProps {
	court: GetApiBookingsBookingid200['booking']['court']
	extraCourt?: GetApiCourtsCourtid200['court']
}
export function BookingCourtCard({ court, extraCourt }: BookingCourtCardProps) {
	return (
		<Card className="overflow-hidden py-0">
			<CardContent className="grid gap-2 p-0 md:grid-cols-[260px_1fr]">
				<div className="h-64 md:h-full bg-muted">
					{court.coverUrl ? (
						<img src={court.coverUrl} alt={court.name} className="size-full object-cover" />
					) : (
						<div className="flex h-full items-center justify-center text-muted-foreground">
							No image available
						</div>
					)}
				</div>
				<div className="grid gap-6 p-6">
					<div className="space-y-4">
						<h2 className="text-2xl font-semibold tracking-tight">{court.name}</h2>
						{extraCourt && (
							<div className="flex items-center gap-2">
								<RatingStars value={extraCourt.rating} readOnly />
								<p className="text-xs text-muted-foreground">({formatRating(extraCourt.rating)})</p>
							</div>
						)}
					</div>
					{extraCourt?.description && (
						<p className="text-muted-foreground leading-relaxed">{extraCourt.description}</p>
					)}
					<div className="flex items-center gap-2 text-primary">
						<MapPin className="size-5 shrink-0" />
						<span>{court.address}</span>
					</div>
				</div>
			</CardContent>
		</Card>
	)
}
