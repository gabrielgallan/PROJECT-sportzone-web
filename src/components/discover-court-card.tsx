import { MapPin, Star } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import type { GetApiCourts200 } from '@/api/generated'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { formatRating } from '@/lib/format-rating'

interface DiscoverCourtCardProps {
	court: GetApiCourts200['data'][0]
	hasVisited?: boolean
}

export function DiscoverCourtCard({ court, hasVisited = false }: DiscoverCourtCardProps) {
	const navigate = useNavigate()

	function handleOpenCourtPage() {
		const courtDetailsPage = `/discover/court/${court.courtId}`

		navigate(courtDetailsPage)
	}

	return (
		<Card className="overflow-hidden p-0 gap-0  max-h-85">
			<div className="aspect-video overflow-hidden">
				{court.coverUrl ? (
					<img src={court.coverUrl!} alt={court.name} className="h-full w-full object-cover" />
				) : (
					<div>
						<span className="block">No cover image registered...</span>
					</div>
				)}
			</div>

			<CardContent className="flex flex-col gap-4 justify-between p-5">
				<div className="space-y-2">
					<div className="flex items-start justify-between gap-3">
						<div className="min-w-0 flex-1 space-y-2">
							<h1 className="text-lg font-semibold truncate">{court.name}</h1>

							<div className="flex flex-wrap items-center gap-1">
								{court.sports.map((sport) => (
									<span
										key={sport.slug}
										className="rounded-sm bg-secondary px-3 py-0.5 text-xs text-secondary-foreground"
									>
										{sport.name}
									</span>
								))}
							</div>
						</div>

						<div className="flex items-center gap-1 text-sm text-muted-foreground shrink-0">
							{' '}
							{/* ← shrink-0 para o rating não encolher */}
							<Star className="size-4 fill-current" />
							<span>{formatRating(court.rating)}</span>
						</div>
					</div>

					<div className="flex items-center gap-2 text-xs md:text-sm text-muted-foreground min-w-0">
						{' '}
						{/* ← min-w-0 aqui também */}
						<MapPin className="size-3 md:size-4 shrink-0" /> {/* ← shrink-0 no ícone */}
						<p className="truncate">{court.address}</p>
					</div>
				</div>

				<Button
					type="button"
					variant={hasVisited ? 'secondary' : 'default'}
					onClick={handleOpenCourtPage}
					className="w-full py-5 hover:opacity-80 cursor-pointer"
				>
					<span className="font-semibold">{hasVisited ? 'Book again' : 'Book now'}</span>
				</Button>
			</CardContent>
		</Card>
	)
}
