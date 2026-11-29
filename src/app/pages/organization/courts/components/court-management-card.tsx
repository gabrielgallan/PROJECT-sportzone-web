import { MapPin } from 'lucide-react'
import type { GetApiOrganizationsOrganizationslugCourts200 } from '@/api/generated'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'

interface CourtManagementCardProps {
	court: GetApiOrganizationsOrganizationslugCourts200['data'][number]
}

export function CourtManagementCard({ court }: CourtManagementCardProps) {
	return (
		<Card className="transition-all p-0 hover:bg-muted/15 cursor-pointer">
			<CardContent className="space-y-4 p-4">
				<div className="space-y-3">
					<div className="flex items-start justify-between gap-4">
						<div className="flex flex-col gap-2 text-left">
							<h2 className="text-lg font-semibold">{court.name}</h2>
							<Badge variant="secondary">{court.status.replaceAll('_', ' ')}</Badge>

							<div className="flex flex-wrap h-5 items-center gap-1">
								{court.sports.slice(0, 2).map((sport) => (
									<span
										key={sport.slug}
										className="rounded-sm bg-secondary px-3 py-0.5 text-xs text-secondary-foreground"
									>
										{sport.name}
									</span>
								))}
							</div>

							<div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
								<MapPin className="size-4" />
								<p className="line-clamp-1">{court.address}</p>
							</div>
						</div>

						<div>
							<p className="text-lg font-semibold">
								{(court.pricePerHour / 100).toLocaleString('en-US', {
									style: 'currency',
									currency: 'USD',
									minimumFractionDigits: 2,
									maximumFractionDigits: 2,
								})}

								<span className="ml-1 text-xs font-normal text-muted-foreground">/ hour</span>
							</p>
						</div>
					</div>
				</div>
			</CardContent>
		</Card>
	)
}
