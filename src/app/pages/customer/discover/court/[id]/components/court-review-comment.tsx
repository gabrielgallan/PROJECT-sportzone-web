import { formatDistanceToNow } from 'date-fns'
import type { GetApiCourtsCourtidReviews200 } from '@/api/generated'
import { RatingStars } from '@/components/rating-stars'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface CourtReviewCommentProps {
	review: GetApiCourtsCourtidReviews200['data'][0]
}

export function CourtReviewComment({ review }: CourtReviewCommentProps) {
	return (
		<Card>
			<CardHeader className="flex justify-between">
				<div className="flex items-center gap-2">
					<img src={review.author.avatarUrl!} alt="" className="w-10 h-10 rounded-xl" />

					<div className="flex flex-col gap-1">
						<CardTitle>{review.author.name}</CardTitle>
						<RatingStars value={3} readOnly />
					</div>
				</div>

				<span className="mb-auto text-sm text-muted-foreground">
					{formatDistanceToNow(review.review.createdAt, { addSuffix: true })}
				</span>
			</CardHeader>
			<CardContent>
				<p>{review.review.comment}</p>
			</CardContent>
		</Card>
	)
}
