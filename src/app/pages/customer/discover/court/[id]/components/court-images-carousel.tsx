import { useState } from 'react'

import type { CarouselApi } from '@/components/ui/carousel'
import {
	Carousel,
	CarouselContent,
	CarouselItem,
	CarouselNext,
	CarouselPrevious,
} from '@/components/ui/carousel'

interface CourtImageCarouselProps {
	images: string[]
	courtName: string
}

export function CourtImageCarousel({ images, courtName }: CourtImageCarouselProps) {
	const [api, setApi] = useState<CarouselApi>()
	const [selectedIndex, setSelectedIndex] = useState(0)

	const hasImages = images.length > 0
	const hasMultipleImages = images.length > 1

	function handleThumbnailClick(index: number) {
		api?.scrollTo(index)
		setSelectedIndex(index)
	}

	if (!hasImages) {
		return (
			<section aria-label={`${courtName} images`} className="grid">
				<div className="flex aspect-[4/3] w-full items-center justify-center rounded-xl border bg-muted">
					<span className="text-sm text-muted-foreground">No images available</span>
				</div>
			</section>
		)
	}

	return (
		<section aria-label={`${courtName} images`} className="grid gap-2 md:grid-cols-[1fr_4.5rem]">
			<Carousel
				setApi={(api) => {
					setApi(api)

					api?.on('select', () => {
						setSelectedIndex(api.selectedScrollSnap())
					})
				}}
				className="relative min-w-0"
			>
				<CarouselContent>
					{images.map((image, index) => (
						<CarouselItem key={`${image}`}>
							<div className="overflow-hidden rounded-xl border bg-muted">
								<img
									src={image}
									alt={`${courtName} court ${index + 1}`}
									className="aspect-4/3 w-full object-cover object-center"
									loading={index === 0 ? 'eager' : 'lazy'}
								/>
							</div>
						</CarouselItem>
					))}
				</CarouselContent>

				{hasMultipleImages && (
					<>
						<CarouselPrevious className="left-4" />
						<CarouselNext className="right-4" />
					</>
				)}
			</Carousel>

			{hasMultipleImages && (
				<div className="flex gap-2 overflow-x-auto pb-1 md:max-h-[calc(100vw*0.75)] md:flex-col md:overflow-y-auto md:overflow-x-hidden md:pb-0">
					{images.map((image, index) => (
						<button
							key={`${image}-thumb`}
							type="button"
							onClick={() => handleThumbnailClick(index)}
							className={`shrink-0 overflow-hidden rounded-lg border transition ${
								selectedIndex === index
									? 'border-primary ring-2 ring-primary/30'
									: 'border-border opacity-70 hover:opacity-100'
							}`}
						>
							<img
								src={image}
								alt={`Preview ${index + 1} of ${courtName}`}
								className="aspect-square w-16 object-cover object-center md:w-18"
								loading="lazy"
							/>
						</button>
					))}
				</div>
			)}
		</section>
	)
}
