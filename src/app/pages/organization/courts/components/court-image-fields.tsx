import { Check, ImageIcon, Loader2, Trash2 } from 'lucide-react'
import { useRef, useState } from 'react'
import { postApiImages } from '@/api/generated'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
	Field,
	FieldDescription,
	FieldError,
	FieldLabel,
	FieldLegend,
	FieldSet,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { apiErrorMessage } from '@/lib/api-error'

export interface CourtImageValue {
	id: string
	url?: string
	name?: string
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
	const [progress, setProgress] = useState<{ name: string; index: number; total: number }>()
	const uploading = useRef(false)
	async function upload(files: FileList | null) {
		if (!files?.length || uploading.current) return
		const selected = Array.from(files)
		const invalid = selected.find(
			(file) =>
				!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) ||
				file.size > 5 * 1024 * 1024
		)
		if (invalid) {
			setError(`${invalid.name}: choose a JPG, PNG or WebP file up to 5 MB.`)
			return
		}
		uploading.current = true
		onUploading(true)
		setError('')
		const next = [...images]
		let cover = coverId
		try {
			for (const [index, file] of selected.entries()) {
				setProgress({ name: file.name, index: index + 1, total: selected.length })
				const data = new FormData()
				data.append('file', file)
				const { image } = await postApiImages({ data })
				next.push({ id: image.id, url: image.link, name: file.name })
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
			setProgress(undefined)
			onUploading(false)
		}
	}
	return (
		<FieldSet disabled={disabled}>
			<FieldLegend>Court photos</FieldLegend>
			<FieldDescription>
				Your first photo becomes the cover shown in Discover. You can choose another cover at any
				time.
			</FieldDescription>
			<Field className="rounded-lg border border-dashed p-4" data-invalid={!!error}>
				<FieldLabel htmlFor="court-images">Add photos</FieldLabel>
				<Input
					id="court-images"
					type="file"
					accept="image/jpeg,image/png,image/webp"
					multiple
					disabled={disabled}
					aria-describedby="court-images-help"
					onChange={(event) => {
						void upload(event.currentTarget.files)
						event.currentTarget.value = ''
					}}
				/>
				<FieldDescription id="court-images-help">
					JPG, PNG or WebP, up to 5 MB per photo. You can select several files.
				</FieldDescription>
			</Field>
			{progress && (
				<div role="status" aria-live="polite" className="flex min-w-0 items-center gap-2 text-sm">
					<Loader2 className="size-4 shrink-0 animate-spin" />
					<span className="min-w-0 truncate">
						Uploading {progress.index} of {progress.total}: {progress.name}
					</span>
				</div>
			)}
			{error && <FieldError role="alert">{error}</FieldError>}
			{!images.length ? (
				<div className="flex flex-col items-center gap-2 rounded-lg border bg-muted/20 px-4 py-8 text-center">
					<ImageIcon className="size-7 text-muted-foreground" aria-hidden="true" />
					<p className="text-sm font-medium">No photos yet</p>
					<p className="max-w-xs text-sm text-muted-foreground">
						Add a photo so customers can recognize your court.
					</p>
				</div>
			) : (
				<div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
					{images.map((image, index) => (
						<div
							key={image.id}
							className={`min-w-0 overflow-hidden rounded-lg border ${coverId === image.id ? 'border-primary/50' : 'border-border'}`}
						>
							<div className="relative aspect-[4/3] bg-muted/30">
								{image.url ? (
									<img
										src={image.url}
										alt={`Court view ${index + 1}`}
										className="h-full w-full object-cover"
									/>
								) : (
									<div className="flex h-full flex-col items-center justify-center gap-2 text-muted-foreground">
										<ImageIcon className="size-6" aria-hidden="true" />
										<span className="text-xs">Saved photo {index + 1}</span>
									</div>
								)}
								{coverId === image.id && (
									<Badge className="absolute left-2 top-2 gap-1">
										<Check className="size-3" />
										Cover
									</Badge>
								)}
								<Button
									type="button"
									variant="secondary"
									size="icon-sm"
									className="absolute right-2 top-2"
									disabled={disabled}
									aria-label={`Remove photo ${index + 1}`}
									onClick={() => {
										const remaining = images.filter((item) => item.id !== image.id)
										onChange(remaining, image.id === coverId ? (remaining[0]?.id ?? '') : coverId)
									}}
								>
									<Trash2 className="size-3.5" />
								</Button>
							</div>
							<div className="space-y-2 p-2.5">
								<p
									className="truncate text-xs font-medium"
									title={image.name ?? `Photo ${index + 1}`}
								>
									{image.name ?? `Photo ${index + 1}`}
								</p>
								<Button
									type="button"
									variant="outline"
									size="sm"
									className="w-full"
									disabled={disabled || coverId === image.id}
									onClick={() => onChange(images, image.id)}
								>
									{coverId === image.id ? 'Selected cover' : 'Set as cover'}
								</Button>
							</div>
						</div>
					))}
				</div>
			)}
			{!!images.length && (
				<FieldDescription>
					{images.length} photo{images.length === 1 ? '' : 's'} added. Removing a photo here only
					updates this court when you save.
				</FieldDescription>
			)}
		</FieldSet>
	)
}
