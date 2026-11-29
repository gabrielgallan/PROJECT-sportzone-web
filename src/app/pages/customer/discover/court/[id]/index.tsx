import { BadgeCheck, ChevronLeft, MapPin, Star } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { useGetApiCourtsCourtid } from '@/api/generated'
import { PageTitle } from '@/components/page-title'
import { QueryFeedback } from '@/components/query-feedback'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { formatRating } from '@/lib/format-rating'
import { BookCourtDialog } from './components/book-court-dialog'
import { CourtImageCarousel } from './components/court-images-carousel'
import { CourtLocationMap } from './components/court-location-map'
import { ReviewsSection } from './components/reviews-section'

export function CourtDetailsPage() {
	const { courtId } = useParams<{ courtId: string }>()

	const { data, isLoading, error, refetch } = useGetApiCourtsCourtid(courtId ?? '', {
		query: { enabled: !!courtId, retry: false },
	})
	if (isLoading) return <QueryFeedback loading />
	if (error || !data)
		return (
			<main className="p-6">
				<QueryFeedback
					message={
						error?.response?.status === 404 ? 'Court not found.' : 'Could not load this court.'
					}
					onRetry={() => {
						void refetch()
					}}
				>
					<Link to="/discover">Back to Discover</Link>
				</QueryFeedback>
			</main>
		)

	return (
		<>
			<PageTitle title="Court Details" />
			{data && (
				<main className="mx-auto grid max-w-300 w-full gap-6 py-6 px-4">
					<header className="flex justify-between items-end">
						<div className="space-y-1">
							<h1 className="text-xl md:text-2xl font-semibold tracking-tight">
								{data.court.name}
							</h1>
						</div>

						<div className="flex flex-col items-end justify-between">
							<Link to="/discover">
								<Button className="flex items-center justify-between py-4 mb-auto" variant="ghost">
									<ChevronLeft className="size-4" />
									Back
								</Button>
							</Link>

							<div className="flex items-center gap-2 text-sm">
								<div className="flex items-center gap-1 font-medium text-foreground">
									<Star className="size-4 fill-primary text-primary" />
									<span>{formatRating(data.court.rating)}</span>
								</div>

								<span className="text-xs md:text-base text-muted-foreground">
									({data.court.reviewsCount} reviews)
								</span>
							</div>
						</div>
					</header>

					<div className="grid gap-6 lg:grid-cols-[1fr_360px]">
						<div className="space-y-8">
							<CourtImageCarousel courtName={data.court.name} images={data.court.images} />

							<section className="space-y-4">
								<h1 className="text-3xl font-semibold tracking-tight">About this court</h1>

								<div className="space-y-2">
									<p className="leading-7 text-muted-foreground">{data.court.description}</p>
								</div>

								<div className="flex items-center gap-2 text-base">
									<MapPin className="size-5 text-primary" />
									<span>{data.court.address}</span>
								</div>

								<div className="h-100">
									<CourtLocationMap court={data.court} />
								</div>
							</section>

							{/* <section className="grid gap-4">
								<h1 className="text-3xl font-semibold tracking-tight">Amenities</h1>

								<div className="grid grid-cols-2 md:grid-cols-3 gap-4">
									{court.amenities.map((amenity) => (
										<CourtAmenityBadge key={amenity} amenity={amenity} />
									))}
								</div>
							</section> */}

							<ReviewsSection
								court={{
									id: data.court.courtId,
									rating: data.court.rating,
									reviewsCount: data.court.reviewsCount,
								}}
							/>
						</div>

						<aside className="lg:sticky lg:h-fit">
							<Card className="py-6">
								<CardContent className="space-y-4">
									<div>
										<span className="text-4xl font-semibold">
											{(data.court.pricePerHour / 100).toLocaleString('en-US', {
												style: 'currency',
												currency: 'USD',
											})}
										</span>
										<span className="text-sm text-muted-foreground"> / hour</span>
									</div>

									<div className="flex items-center gap-2 font-semibold text-muted-foreground">
										<span className="block h-2 w-2 rounded-full bg-muted-foreground" />
										{data.court.status === 'ONLINE' ? 'Open for bookings' : 'Currently unavailable'}
									</div>

									<BookCourtDialog court={{ id: data.court.courtId, name: data.court.name }}>
										<Button
											type="button"
											disabled={data.court.status !== 'ONLINE'}
											className="w-full mt-6 py-6 text-sm hover:opacity-90 cursor-pointer"
										>
											<BadgeCheck className="size-4" />
											Book this court
										</Button>
									</BookCourtDialog>
								</CardContent>

								<div className="mx-auto">
									<span className="text-xs text-muted-foreground">
										Cancel any time before your booking starts
									</span>
								</div>
							</Card>
						</aside>
					</div>
				</main>
			)}
		</>
	)
}
