import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import { ChevronLeft, ChevronRight, Loader2 } from 'lucide-react'
import { useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import {
	type GetApiOrganizationsOrganizationslugCourtsCourtid200,
	type PutApiOrganizationsOrganizationslugCourtsCourtidMutationRequest,
	usePatchApiOrganizationsOrganizationslugCourtsCourtidStatus,
	usePostApiOrganizationsOrganizationslugCourts,
	usePutApiOrganizationsOrganizationslugCourtsCourtid,
} from '@/api/generated'
import { useOrganization } from '@/app/layouts/organization/organization-context'
import { ConfirmationDialog } from '@/components/confirmation-dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { FieldError } from '@/components/ui/field'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { apiErrorMessage } from '@/lib/api-error'
import { invalidateOrganizationQueries } from '@/lib/react-query'
import { CourtDetailsFields } from './court-details-fields'
import { CourtImageFields, type CourtImageValue } from './court-image-fields'
import { CourtOpeningHoursFields, formatCourtTime } from './court-opening-hours-fields'

type Court = GetApiOrganizationsOrganizationslugCourtsCourtid200['court']

const schema = z.object({
	name: z.string().trim().min(1, 'Enter a court name.'),
	description: z.string(),
	address: z.string().trim().min(1, 'Enter the court address.'),

	latitude: z
		.number({ error: 'Enter a valid latitude.' })
		.min(-90, 'Latitude must be between -90 and 90.')
		.max(90, 'Latitude must be between -90 and 90.'),
	longitude: z
		.number({ error: 'Enter a valid longitude.' })
		.min(-180, 'Longitude must be between -180 and 180.')
		.max(180, 'Longitude must be between -180 and 180.'),

	price: z
		.number({ error: 'Enter a valid hourly price.' })
		.nonnegative('Price cannot be negative.')
		.max(21474836.47)
		.refine(
			(value) => Math.abs(value * 100 - Math.round(value * 100)) < 0.000001,
			'Use at most two decimal places.'
		),

	opens: z.string(),
	closes: z.string(),
})

export type CourtFormValues = z.infer<typeof schema>

type FormTab = 'details' | 'photos' | 'availability'

function minutes(value: string) {
	if (!/^(?:(?:[01]\d|2[0-3]):[0-5]\d|24:00)$/.test(value)) return Number.NaN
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
	const [tab, setTab] = useState<FormTab>('details')

	const submitting = useRef(false)

	const {
		register,
		handleSubmit,
		trigger,
		setFocus,
		formState: { errors, isSubmitting, dirtyFields },
	} = useForm<CourtFormValues>({
		resolver: zodResolver(schema),
		defaultValues: {
			name: court?.name ?? '',
			description: court?.description ?? '',
			address: court?.address ?? '',
			latitude: court?.latitude,
			longitude: court?.longitude,

			price: (court?.pricePerHour ?? 0) / 100,
			opens: formatCourtTime(court?.openingHours[0]?.opensAtInMinutes ?? 480),
			closes: formatCourtTime(court?.openingHours[0]?.closesAtInMinutes ?? 1320),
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

	async function submit(values: CourtFormValues) {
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
				opensAtInMinutes >= 1440 ||
				closesAtInMinutes > 1440 ||
				closesAtInMinutes <= opensAtInMinutes ||
				(closesAtInMinutes - opensAtInMinutes) % 60 !== 0)
		) {
			setTab('availability')
			setMessage('Choose at least one day and a valid opening interval made of whole hours.')
			return
		}

		if ((!court || imageChanged) && !coverId) {
			setTab('photos')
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

	async function continueToNextTab() {
		setMessage('')
		if (tab === 'details') {
			if (
				await trigger(['name', 'address', 'latitude', 'longitude', 'price'], { shouldFocus: true })
			)
				setTab('photos')
		} else if (tab === 'photos') {
			if ((!court || imageChanged) && !coverId) {
				setMessage('Upload an image and choose a cover before continuing.')
				return
			}
			setTab('availability')
		}
	}
	return (
		<form
			noValidate
			onSubmit={handleSubmit(submit, (invalid) => {
				setTab('details')
				const first = Object.keys(invalid)[0] as keyof CourtFormValues | undefined
				if (first) requestAnimationFrame(() => setFocus(first))
			})}
			className="space-y-5"
		>
			<Tabs
				value={tab}
				onValueChange={(value) => {
					if (!busy && (value === 'details' || value === 'photos' || value === 'availability')) {
						setTab(value)
						setMessage('')
					}
				}}
			>
				<TabsList className="grid w-full grid-cols-3 mb-4">
					<TabsTrigger type="button" value="details" disabled={busy}>
						Details
					</TabsTrigger>
					<TabsTrigger type="button" value="photos" disabled={busy}>
						Photos
						{images.length > 0 && (
							<Badge variant="secondary" className="px-1.5">
								{images.length}
							</Badge>
						)}
					</TabsTrigger>
					<TabsTrigger type="button" value="availability" disabled={busy}>
						Availability
					</TabsTrigger>
				</TabsList>
				<TabsContent value="details" forceMount hidden={tab !== 'details'}>
					<CourtDetailsFields
						register={register}
						errors={errors}
						disabled={busy}
						sportIds={sportIds}
						onSportsChange={(ids) => {
							setSportIds(ids)
							setSportsChanged(true)
						}}
					/>
				</TabsContent>
				<TabsContent value="photos" forceMount hidden={tab !== 'photos'}>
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
				</TabsContent>
				<TabsContent value="availability" forceMount hidden={tab !== 'availability'}>
					<CourtOpeningHoursFields
						openingHours={court?.openingHours}
						disabled={busy}
						replaceHours={replaceHours}
						onReplaceHours={setReplaceHours}
						weekDays={weekDays}
						onWeekDaysChange={setWeekDays}
						opensInput={register('opens')}
						closesInput={register('closes')}
					/>
				</TabsContent>
			</Tabs>
			{court && (
				<>
					<Separator />
					<div className="space-y-3">
						<div className="flex items-center gap-2 text-sm font-medium">
							Court status<Badge variant="secondary">{court.status.replaceAll('_', ' ')}</Badge>
						</div>
						<p className="text-sm text-muted-foreground">
							Pausing or maintenance does not cancel existing bookings. Save detail changes before
							changing status.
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
											{value === 'ONLINE'
												? 'Publish'
												: value === 'PAUSED'
													? 'Pause'
													: 'Maintenance'}
										</Button>
									</ConfirmationDialog>
								))}
						</div>
					</div>
				</>
			)}
			{message && <FieldError role="alert">{message}</FieldError>}
			<div className="sticky bottom-0 flex items-center justify-between gap-3 border-t bg-popover pt-4">
				<Button type="button" variant="ghost" disabled={busy} onClick={onClose}>
					Cancel
				</Button>
				<div className="flex gap-2">
					{tab !== 'details' && (
						<Button
							type="button"
							variant="outline"
							disabled={busy}
							onClick={() => {
								setTab(tab === 'availability' ? 'photos' : 'details')
								setMessage('')
							}}
						>
							<ChevronLeft className="size-4" />
							Back
						</Button>
					)}
					{!court && tab !== 'availability' ? (
						<Button type="button" disabled={busy} onClick={() => void continueToNextTab()}>
							Continue
							<ChevronRight className="size-4" />
						</Button>
					) : (
						<Button type="submit" disabled={busy}>
							{busy && <Loader2 className="size-4 animate-spin" />}
							{uploading
								? 'Uploading…'
								: isSubmitting || changeStatus.isPending
									? 'Saving…'
									: court
										? 'Save changes'
										: 'Create court'}
						</Button>
					)}
				</div>
			</div>
		</form>
	)
}
