import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import { useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import {
	type GetApiOrganizationsOrganizationslugCourtsCourtid200,
	type PutApiOrganizationsOrganizationslugCourtsCourtidMutationRequest,
	useGetApiSports,
	usePatchApiOrganizationsOrganizationslugCourtsCourtidStatus,
	usePostApiOrganizationsOrganizationslugCourts,
	usePutApiOrganizationsOrganizationslugCourtsCourtid,
} from '@/api/generated'
import { useOrganization } from '@/app/layouts/organization/organization-context'
import { ConfirmationDialog } from '@/components/confirmation-dialog'
import { QueryFeedback } from '@/components/query-feedback'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { apiErrorMessage } from '@/lib/api-error'
import { invalidateOrganizationQueries } from '@/lib/react-query'
import { CourtImageFields, type CourtImageValue } from './court-image-fields'

type Court = GetApiOrganizationsOrganizationslugCourtsCourtid200['court']

const schema = z.object({
	name: z.string().trim().min(1),
	description: z.string(),
	address: z.string().trim().min(1),

	latitude: z.number().min(-90).max(90),
	longitude: z.number().min(-180).max(180),

	price: z
		.number()
		.nonnegative()
		.max(21474836.47)
		.refine(
			(value) => Math.abs(value * 100 - Math.round(value * 100)) < 0.000001,
			'Use at most two decimal places.'
		),

	opens: z.string(),
	closes: z.string(),
})

type Values = z.infer<typeof schema>

const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

function time(value: number) {
	return `${String(Math.floor(value / 60)).padStart(2, '0')}:${String(value % 60).padStart(2, '0')}`
}

function minutes(value: string) {
	const [hours, mins] = value.split(':').map(Number)
	return hours * 60 + mins
}

export function CourtManagementForm({
	court,
	onClose,
	onBusy,
}: {
	court?: Court
	onClose: () => void
	onBusy: (busy: boolean) => void
}) {
	const { organization } = useOrganization()

	const slug = organization.slug

	const client = useQueryClient()

	const sports = useGetApiSports()

	const create = usePostApiOrganizationsOrganizationslugCourts()

	const edit = usePutApiOrganizationsOrganizationslugCourtsCourtid()

	const changeStatus = usePatchApiOrganizationsOrganizationslugCourtsCourtidStatus()

	const [images, setImages] = useState<CourtImageValue[]>(
		Array.from(
			new Set([...(court?.coverImageId ? [court.coverImageId] : []), ...(court?.imagesIds ?? [])])
		).map((id) => ({ id }))
	)

	const [coverId, setCoverId] = useState(court?.coverImageId ?? '')

	const [imageChanged, setImageChanged] = useState(false)

	const [sportIds, setSportIds] = useState(court?.sportIds ?? [])

	const [sportsChanged, setSportsChanged] = useState(false)

	const [weekDays, setWeekDays] = useState(
		court?.openingHours.map((item) => item.weekDay) ?? [1, 2, 3, 4, 5]
	)

	const [replaceHours, setReplaceHours] = useState(!court)

	const [uploading, setUploading] = useState(false)

	const [message, setMessage] = useState('')

	const submitting = useRef(false)

	const {
		register,
		handleSubmit,
		formState: { errors, isSubmitting, dirtyFields },
	} = useForm<Values>({
		resolver: zodResolver(schema),
		defaultValues: {
			name: court?.name ?? '',
			description: court?.description ?? '',
			address: court?.address ?? '',
			latitude: court?.latitude,
			longitude: court?.longitude,

			price: (court?.pricePerHour ?? 0) / 100,
			opens: time(court?.openingHours[0]?.opensAtInMinutes ?? 480),
			closes: time(court?.openingHours[0]?.closesAtInMinutes ?? 1320),
		},
	})

	const busy = uploading || isSubmitting || changeStatus.isPending

	async function refresh() {
		await Promise.all([
			invalidateOrganizationQueries(client, slug),
			client.invalidateQueries({
				predicate: ({ queryKey }) =>
					(queryKey[0] as { url?: string })?.url?.startsWith('/api/courts') === true,
			}),
		])
	}

	async function submit(values: Values) {
		if (submitting.current || uploading) return

		setMessage('')

		const opensAtInMinutes = minutes(values.opens),
			closesAtInMinutes = minutes(values.closes)

		if (
			replaceHours &&
			(!weekDays.length ||
				!Number.isFinite(opensAtInMinutes) ||
				!Number.isFinite(closesAtInMinutes) ||
				opensAtInMinutes < 0 ||
				closesAtInMinutes > 1440 ||
				closesAtInMinutes <= opensAtInMinutes ||
				(closesAtInMinutes - opensAtInMinutes) % 60 !== 0)
		) {
			setMessage('Choose at least one day and a valid opening interval made of whole hours.')
			return
		}

		if ((!court || imageChanged) && !coverId) {
			setMessage('Upload an image and choose a cover.')
			return
		}

		const data: PutApiOrganizationsOrganizationslugCourtsCourtidMutationRequest = {}

		if (!court || dirtyFields.name) data.name = values.name

		if (!court || dirtyFields.description) data.description = values.description || null

		if (!court || dirtyFields.address) data.address = values.address

		if (!court || dirtyFields.latitude) data.latitude = values.latitude

		if (!court || dirtyFields.longitude) data.longitude = values.longitude

		if (!court || dirtyFields.price) data.pricePerHour = Math.round(values.price * 100)

		if (!court || imageChanged) {
			data.coverImageId = coverId
			data.imagesIds = images.map((image) => image.id)
		}

		if (!court || sportsChanged) data.sportIds = sportIds

		if (replaceHours) Object.assign(data, { weekDays, opensAtInMinutes, closesAtInMinutes })

		if (!Object.keys(data).length) {
			onClose()
			return
		}

		submitting.current = true
		onBusy(true)

		try {
			if (court) await edit.mutateAsync({ organizationSlug: slug, courtId: court.id, data })
			else
				await create.mutateAsync({
					organizationSlug: slug,
					data: data as Parameters<typeof create.mutateAsync>[0]['data'],
				})

			toast.success(court ? 'Court updated' : 'Court created. Open it to publish when ready.')

			onClose()

			await refresh()
		} catch (cause) {
			setMessage(
				apiErrorMessage(
					cause,
					'Could not save the court. If the connection was interrupted, check the list before retrying.'
				)
			)
			await invalidateOrganizationQueries(client, slug)
		} finally {
			submitting.current = false
			onBusy(false)
		}
	}

	async function status(value: 'ONLINE' | 'PAUSED' | 'IN_MAINTENANCE') {
		if (!court) return

		onBusy(true)

		try {
			await changeStatus.mutateAsync({
				organizationSlug: slug,
				courtId: court.id,
				data: { status: value },
			})
			toast.success('Court status updated')
			onClose()
		} finally {
			await refresh()
			onBusy(false)
		}
	}

	return (
		<form onSubmit={handleSubmit(submit)} className="space-y-5">
			<fieldset disabled={busy} className="grid gap-4 sm:grid-cols-2">
				<div className="space-y-2 sm:col-span-2">
					<Label htmlFor="court-name">Name</Label>
					<Input id="court-name" {...register('name')} />
					{errors.name && <p role="alert">{errors.name.message}</p>}
				</div>
				<div className="space-y-2 sm:col-span-2">
					<Label htmlFor="court-description">Description</Label>
					<Input id="court-description" {...register('description')} />
				</div>
				<div className="space-y-2 sm:col-span-2">
					<Label htmlFor="court-address">Address</Label>
					<Input id="court-address" {...register('address')} />
					{errors.address && <p role="alert">{errors.address.message}</p>}
				</div>
				<div className="space-y-2">
					<Label htmlFor="court-latitude">Latitude</Label>
					<Input
						id="court-latitude"
						type="number"
						step="any"
						{...register('latitude', { valueAsNumber: true })}
					/>
					{errors.latitude && <p role="alert">{errors.latitude.message}</p>}
				</div>
				<div className="space-y-2">
					<Label htmlFor="court-longitude">Longitude</Label>
					<Input
						id="court-longitude"
						type="number"
						step="any"
						{...register('longitude', { valueAsNumber: true })}
					/>
					{errors.longitude && <p role="alert">{errors.longitude.message}</p>}
				</div>
				<div className="space-y-2">
					<Label htmlFor="court-price">Price per hour</Label>
					<Input
						id="court-price"
						type="number"
						min="0"
						step="0.01"
						{...register('price', { valueAsNumber: true })}
					/>
					{errors.price && <p role="alert">{errors.price.message}</p>}
				</div>
			</fieldset>
			<fieldset disabled={busy} className="space-y-2">
				<legend className="font-medium mb-2">Sports</legend>
				{sports.isPending ? (
					<p>Loading sports…</p>
				) : sports.isError ? (
					<QueryFeedback
						message="Could not load sports. Existing selections will be preserved."
						onRetry={() => void sports.refetch()}
					/>
				) : (
					<div className="flex flex-wrap gap-4">
						{sports.data?.sports.map((sport) => (
							<Label key={sport.id}>
								<input
									type="checkbox"
									checked={sportIds.includes(sport.id)}
									onChange={(event) => {
										setSportsChanged(true)
										setSportIds(
											event.target.checked
												? [...sportIds, sport.id]
												: sportIds.filter((id) => id !== sport.id)
										)
									}}
								/>
								{sport.name}
							</Label>
						))}
					</div>
				)}
			</fieldset>
			<CourtImageFields
				images={images}
				coverId={coverId}
				disabled={busy}
				onUploading={(value) => {
					setUploading(value)
					onBusy(value)
				}}
				onChange={(next, cover) => {
					setImages(next)
					setCoverId(cover)
					setImageChanged(true)
				}}
			/>
			<fieldset disabled={busy} className="space-y-3">
				<legend className="font-medium mb-2">Opening hours • São Paulo</legend>
				{court && (
					<>
						<p className="text-sm text-muted-foreground">
							{court.openingHours
								.map(
									(item) =>
										`${days[item.weekDay]} ${time(item.opensAtInMinutes)}–${time(item.closesAtInMinutes)}`
								)
								.join(' · ') || 'No opening hours'}
						</p>
						<Label>
							<input
								type="checkbox"
								checked={replaceHours}
								onChange={(event) => setReplaceHours(event.target.checked)}
							/>
							Replace opening hours for all selected days
						</Label>
					</>
				)}
				{replaceHours && (
					<>
						<div className="flex flex-wrap gap-3">
							{days.map((day, index) => (
								<Label key={day}>
									<input
										type="checkbox"
										checked={weekDays.includes(index)}
										onChange={(event) =>
											setWeekDays(
												event.target.checked
													? [...weekDays, index]
													: weekDays.filter((value) => value !== index)
											)
										}
									/>
									{day}
								</Label>
							))}
						</div>
						<div className="grid grid-cols-2 gap-4">
							<div className="space-y-2">
								<Label htmlFor="court-opens">Opens at</Label>
								<Input id="court-opens" type="time" {...register('opens')} />
							</div>
							<div className="space-y-2">
								<Label htmlFor="court-closes">Closes at (24:00 allowed)</Label>
								<Input
									id="court-closes"
									placeholder="22:00"
									{...register('closes')}
									pattern="(?:[01][0-9]|2[0-3]):[0-5][0-9]|24:00"
								/>
							</div>
						</div>
					</>
				)}
			</fieldset>
			{court && (
				<div className="space-y-2">
					<p className="text-sm">
						Current status: {court.status}. Pausing or maintenance does not cancel existing
						bookings.
					</p>
					<div className="flex flex-wrap gap-2">
						{(['ONLINE', 'PAUSED', 'IN_MAINTENANCE'] as const)
							.filter((value) => value !== court.status)
							.map((value) => (
								<ConfirmationDialog
									key={value}
									title={`Set court to ${value.toLowerCase().replaceAll('_', ' ')}?`}
									description="Existing bookings remain unchanged. Save any detail changes separately before changing status."
									onConfirm={() => status(value)}
								>
									<Button type="button" variant="outline" disabled={busy}>
										{value === 'ONLINE' ? 'Publish' : value === 'PAUSED' ? 'Pause' : 'Maintenance'}
									</Button>
								</ConfirmationDialog>
							))}
					</div>
				</div>
			)}
			{message && (
				<p role="alert" className="text-destructive">
					{message}
				</p>
			)}
			<div className="flex justify-end gap-2">
				<Button type="button" variant="ghost" disabled={busy} onClick={onClose}>
					Close
				</Button>
				<Button type="submit" disabled={busy}>
					{busy ? 'Saving…' : court ? 'Save' : 'Create court'}
				</Button>
			</div>
		</form>
	)
}
