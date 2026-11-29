import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import { Loader2, Star } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import z from 'zod'
import {
	useGetApiCourtsCourtidReviews,
	useGetApiProfile,
	usePostApiCourtsCourtidReviews,
} from '@/api/generated'
import { Pagination } from '@/components/pagination'
import { getInitialsFromEmail, getInitialsFromName } from '@/components/profile-menu'
import { QueryFeedback } from '@/components/query-feedback'
import { RatingStars } from '@/components/rating-stars'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { formatRating } from '@/lib/format-rating'
import { CourtReviewComment } from './court-review-comment'

const reviewCourtFormSchema = z.object({
	rating: z.number().min(1, 'Select at least one star'),
	comment: z.string().min(3, 'Comment must have at least 3 characters'),
})

type ReviewCourtFormSchema = z.infer<typeof reviewCourtFormSchema>

interface ReviewsSectionProps {
	court: {
		id: string
		rating: number
		reviewsCount: number
	}
}

export function ReviewsSection({ court }: ReviewsSectionProps) {
	const [page, setPage] = useState<number>(1)

	const client = useQueryClient()
	useEffect(() => {
		if (window.location.hash === '#reviews') document.getElementById('reviews')?.scrollIntoView()
	}, [])
	const {
		register,
		control,
		handleSubmit,
		reset,
		formState: { errors: formErrors },
	} = useForm<ReviewCourtFormSchema>({
		resolver: zodResolver(reviewCourtFormSchema),
		defaultValues: {
			rating: 0,
			comment: '',
		},
	})

	const {
		data: courtReviews,
		isLoading,
		error,
		refetch,
	} = useGetApiCourtsCourtidReviews(court.id, {
		page: String(page),
		limit: '3',
	})

	const { data: profile } = useGetApiProfile()

	const { mutateAsync: reviewCourt, isPending: isReviewingCourt } = usePostApiCourtsCourtidReviews()

	async function handleReviewCourt(data: ReviewCourtFormSchema) {
		try {
			await reviewCourt({ courtId: court.id, data })

			toast.success('Review published successfully')
			setPage(1)
			await Promise.all([
				client.invalidateQueries({
					queryKey: [{ url: '/api/courts/:courtId/reviews', params: { courtId: court.id } }],
				}),
				client.invalidateQueries({
					queryKey: [{ url: '/api/courts/:courtId', params: { courtId: court.id } }],
				}),
			])

			reset({
				rating: 0,
				comment: '',
			})
		} catch {
			toast.error('Could not publish review', {
				description: 'Please try again in a few seconds.',
			})
		}
	}

	return (
		<section id="reviews" className="grid gap-4 scroll-mt-6">
			<div className="flex justify-between items-end">
				<h1 className="text-3xl font-semibold tracking-tight">Reviews</h1>

				<div className="flex items-center gap-2 text-sm">
					<div className="flex items-center gap-1 font-medium text-foreground">
						<Star className="size-4 fill-primary text-primary" />
						<span>{formatRating(court.rating)}</span>
					</div>

					<span className="text-muted-foreground">({court.reviewsCount})</span>
				</div>
			</div>

			<div className="space-y-4">
				{isLoading && <QueryFeedback loading />}
				{error && (
					<QueryFeedback
						message="Could not load reviews."
						onRetry={() => {
							void refetch()
						}}
					/>
				)}
				{courtReviews?.data.length === 0 && (
					<p className="text-sm text-muted-foreground">No reviews yet.</p>
				)}
				{courtReviews?.data.map((review) => (
					<CourtReviewComment
						key={`${review.author.email}-${review.review.createdAt}`}
						review={review}
					/>
				))}
			</div>

			<footer className="flex items-center justify-center">
				{courtReviews && courtReviews.meta.total > 3 && (
					<Pagination
						page={page}
						limit={3}
						total={courtReviews.meta.total}
						onPageChange={setPage}
					/>
				)}
			</footer>

			{profile && (
				<form onSubmit={handleSubmit(handleReviewCourt)}>
					<Card>
						<CardHeader>
							<div className="flex items-center gap-2">
								<Avatar className="size-10">
									<AvatarImage src={profile.user.avatarUrl ?? undefined} />
									<AvatarFallback>
										{profile.user.name
											? getInitialsFromName(profile.user.name)
											: getInitialsFromEmail(profile.user.email)}
									</AvatarFallback>
								</Avatar>

								<div className="flex flex-col gap-1">
									<CardTitle>{profile.user.name}</CardTitle>

									<Controller
										name="rating"
										control={control}
										render={({ field }) => (
											<RatingStars value={field.value} onChange={field.onChange} />
										)}
									/>
								</div>
							</div>
						</CardHeader>

						<CardContent className="flex flex-col gap-4">
							<Textarea
								placeholder="Leave your review about this court..."
								{...register('comment')}
							/>

							{formErrors && (
								<span className="text-xs text-rose-600 dark:text-rose-500">
									{formErrors.comment?.message || formErrors.rating?.message}
								</span>
							)}

							<Button className="ml-auto w-24" disabled={isReviewingCourt}>
								{isReviewingCourt ? <Loader2 className="animate-spin" /> : 'Publish'}
							</Button>
						</CardContent>
					</Card>
				</form>
			)}
		</section>
	)
}
