import { useRef, useState } from 'react'
import { postApiImages } from '@/api/generated'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { apiErrorMessage } from '@/lib/api-error'

export interface CourtImageValue {
	id: string
	url?: string
}
interface CourtImageFieldsProps {
	images: CourtImageValue[]
	coverId: string
	disabled: boolean
	onChange: (images: CourtImageValue[], coverId: string) => void
	onUploading: (uploading: boolean) => void
}

export function CourtImageFields({
	images,
	coverId,
	disabled,
	onChange,
	onUploading,
}: CourtImageFieldsProps) {
	const [error, setError] = useState('')
	const uploading = useRef(false)
	async function upload(files: FileList | null) {
		if (!files?.length || uploading.current) return
		uploading.current = true
		onUploading(true)
		setError('')
		const next = [...images]
		let cover = coverId
		try {
			for (const file of Array.from(files)) {
				const data = new FormData()
				data.append('file', file)
				const { image } = await postApiImages({ data })
				next.push({ id: image.id, url: image.link })
				cover ||= image.id
				onChange([...next], cover)
			}
		} catch (cause) {
			setError(
				apiErrorMessage(
					cause,
					'Image upload failed. Uploaded images have been kept; retry the remaining files.'
				)
			)
		} finally {
			uploading.current = false
			onUploading(false)
		}
	}
	return (
		<fieldset className="space-y-3" disabled={disabled}>
			<Label htmlFor="court-images">Images</Label>
			<Input
				id="court-images"
				type="file"
				accept="image/jpeg,image/png,image/webp"
				multiple
				onChange={(event) => {
					void upload(event.currentTarget.files)
					event.currentTarget.value = ''
				}}
			/>
			<p className="text-xs text-muted-foreground">
				Upload images and choose a cover. Existing images are preserved until you remove them.
			</p>
			{images.map((image, index) => (
				<div key={image.id} className="flex items-center gap-2">
					{image.url && (
						<img
							src={image.url}
							alt={`Court view ${index + 1}`}
							className="size-12 rounded object-cover"
						/>
					)}
					<Label className="flex flex-1 items-center gap-2">
						<input
							type="radio"
							name="cover"
							checked={coverId === image.id}
							onChange={() => onChange(images, image.id)}
						/>
						Image {index + 1}
						{coverId === image.id ? ' • Cover' : ''}
					</Label>
					<Button
						type="button"
						variant="ghost"
						size="sm"
						onClick={() => {
							const remaining = images.filter((item) => item.id !== image.id)
							onChange(remaining, image.id === coverId ? (remaining[0]?.id ?? '') : coverId)
						}}
					>
						Remove
					</Button>
				</div>
			))}
			{error && (
				<p role="alert" className="text-destructive">
					{error}
				</p>
			)}
		</fieldset>
	)
}
