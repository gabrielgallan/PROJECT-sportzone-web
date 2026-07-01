interface CourtImageGalleryProps {
	images: string[]
	courtName: string
	maxImages?: number
}

export function CourtImageGallery({ images, courtName, maxImages = 4 }: CourtImageGalleryProps) {
	const visibleImages = images.slice(0, maxImages)

	if (images.length === 0) {
		return (
			<section className="flex aspect-video w-full items-center justify-center rounded-xl bg-muted">
				<span className="text-sm text-muted-foreground">No images available</span>
			</section>
		)
	}

	if (visibleImages.length === 1) {
		return (
			<section className="overflow-hidden rounded-xl">
				<img
					src={visibleImages[0]}
					alt={`${courtName} img 1`}
					className="aspect-video w-full object-cover object-center"
				/>
			</section>
		)
	}

	if (visibleImages.length === 2) {
		return (
			<section className="grid gap-4 sm:grid-cols-2">
				{visibleImages.map((image, index) => (
					<div key={image} className="overflow-hidden rounded-xl">
						<img
							src={image}
							alt={`${courtName} img ${index + 1}`}
							className="aspect-4/3 w-full object-cover object-center"
						/>
					</div>
				))}
			</section>
		)
	}

	return (
		<section className="grid gap-4 sm:grid-cols-2">
			{visibleImages.map((image, index) => (
				<div key={image} className="overflow-hidden rounded-xl">
					<img
						src={image}
						alt={`${courtName} img ${index + 1}`}
						className="aspect-4/3 w-full object-cover object-center"
					/>
				</div>
			))}
		</section>
	)
}
