import { BadgeCheck, Building2, ChevronLeft, MapPin, Star } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useGetApiCourtsCourtid, useGetApiCourtsCourtidReviews } from '@/api/generated'
import { PageTitle } from '@/components/page-title'
import { RatingStars } from '@/components/rating-stars'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { getCourtDetails } from '@/mocks/courts'
import { BookCourtDialog } from './components/book-court-dialog'
import { CourtImageGallery } from './components/court-images-gallery'
import { CourtLocationMap } from './components/court-location-map'
import { CourtReviewComment } from './components/court-review-comment'

const courtMock = getCourtDetails('1')

export function CourtDetailsPage() {
	const { courtId } = useParams<{ courtId: string }>()

	const { data } = useGetApiCourtsCourtid(courtId)

	const { data: courtReviews } = useGetApiCourtsCourtidReviews(courtId)

	const [rate, setRate] = useState<number>(0)

	return (
		<>
			<PageTitle title="Court Details" />
			{data && (
				<main className="mx-auto grid max-w-300 w-full gap-6 py-6 px-4">
					<header className="flex justify-between">
						<div className="space-y-1">
							<h1 className="text-xl md:text-2xl font-semibold tracking-tight">
								{data.court.name}
							</h1>

							<div className="flex items-center gap-2 text-sm md:text-base text-muted-foreground">
								<Building2 className="size-4" />
								<span>org-name</span>
							</div>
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
									<span>{data.court.rating}</span>
								</div>

								<span className="text-xs md:text-base text-muted-foreground">
									({data.court.reviewsCount} reviews)
								</span>
							</div>
						</div>
					</header>

					<div className="grid gap-6 lg:grid-cols-[1fr_360px]">
						<div className="space-y-8">
							<CourtImageGallery courtName={data.court.name} images={data.court.images} />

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

							<section className="grid gap-4">
								<div className="flex justify-between items-end">
									<h1 className="text-3xl font-semibold tracking-tight">Reviews</h1>

									<div className="flex items-center gap-2 text-sm">
										<div className="flex items-center gap-1 font-medium text-foreground">
											<Star className="size-4 fill-primary text-primary" />
											<span>{data.court.rating}</span>
										</div>

										<span className="text-muted-foreground">({data.court.reviewsCount})</span>
									</div>
								</div>

								<div className="space-y-4">
									{courtReviews?.data.map((review) => (
										<CourtReviewComment key={review.author.email} review={review} />
									))}
								</div>

								<footer className="flex items-center justify-center">
									<span className="text-sm text-muted-foreground underline">See more</span>
								</footer>

								<form>
									<Card>
										<CardHeader>
											<div className="flex items-center gap-2">
												<img
													src="https://github.com/gabrielgallan.png"
													alt=""
													className="w-10 h-10 rounded-xl"
												/>

												<div className="flex flex-col gap-1">
													<CardTitle>Gabriel Gallan</CardTitle>
													<RatingStars value={rate} onChange={(value: number) => setRate(value)} />
												</div>
											</div>
										</CardHeader>

										<CardContent className="flex flex-col gap-4">
											<Textarea placeholder="Leave your review about this court..." />

											<Button className="w-fit">Publish</Button>
										</CardContent>
									</Card>
								</form>
							</section>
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

									<div className="flex items-center gap-2 font-semibold text-muted-foreground animate-pulse">
										<span className="block h-2 w-2 rounded-full bg-muted-foreground" />
										Available Now
									</div>

									<BookCourtDialog court={courtMock}>
										<Button
											type="button"
											className="w-full mt-6 py-6 text-sm hover:opacity-90 cursor-pointer"
										>
											<BadgeCheck className="size-4" />
											Book this court
										</Button>
									</BookCourtDialog>
								</CardContent>

								<div className="mx-auto">
									<span className="text-xs text-muted-foreground">
										Free cancellation up to 24 hours before booking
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
