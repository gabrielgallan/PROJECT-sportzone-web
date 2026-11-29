import { Star } from 'lucide-react'
import { useState } from 'react'

interface RatingStarsProps {
	value?: number
	onChange?: (value: number) => void
	readOnly?: boolean
}
export function RatingStars({ value = 0, onChange, readOnly = false }: RatingStarsProps) {
	const [hovered, setHovered] = useState(0)
	const active = hovered || value
	return (
		<div className="flex items-center gap-1">
			{[1, 2, 3, 4, 5].map((rating) => {
				const star = (
					<Star
						key={rating}
						className={`size-4 transition-colors duration-100 ${rating <= active ? 'fill-primary text-primary' : 'text-muted-foreground'}`}
					/>
				)
				return readOnly ? (
					<span key={rating}>{star}</span>
				) : (
					<button
						key={rating}
						type="button"
						aria-label={`Rate ${rating} ${rating === 1 ? 'star' : 'stars'}`}
						aria-pressed={value === rating}
						className="inline-flex cursor-pointer rounded focus-visible:outline-2 focus-visible:outline-ring"
						onMouseEnter={() => setHovered(rating)}
						onMouseLeave={() => setHovered(0)}
						onFocus={() => setHovered(rating)}
						onBlur={() => setHovered(0)}
						onClick={() => onChange?.(rating)}
					>
						{star}
					</button>
				)
			})}
		</div>
	)
}
