import { zodResolver } from '@hookform/resolvers/zod'
import { format } from 'date-fns'
import type { ReactNode } from 'react'
import { useEffect, useMemo, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import z from 'zod'
import { useGetApiCourtsCourtidTimeSlotsDate } from '@/api/generated'
import { DatePicker } from '@/components/date-picker'
import { Button } from '@/components/ui/button'
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import {
	bookingCalendarDate,
	formatBookingDate,
	HOUR_IN_MS,
	hasAvailableBookingRange,
	isValidBookingRange,
} from '@/lib/booking'
import { BookingTimePicker, type TimeSlot } from './booking-time-picker'

interface BookCourtDialogProps {
	court: {
		id: string
		name: string
	}
	children: ReactNode
}

const bookCourtFormSchema = z.object({
	date: z.date({
		error: 'Please select a booking date.',
	}),
	startTime: z.string().min(1, 'Please select an available time.'),
	duration: z
		.number({
			error: 'Please select how many hours you want to book.',
		})
		.min(1, 'Please select how many hours you want to book.'),
})

type BookCourtFormType = z.infer<typeof bookCourtFormSchema>

export function BookCourtDialog({ court, children }: BookCourtDialogProps) {
	const navigate = useNavigate()
	const [open, setOpen] = useState(false)

	const {
		control,
		handleSubmit,
		reset,
		setValue,
		watch,
		formState: { errors },
	} = useForm<BookCourtFormType>({
		resolver: zodResolver(bookCourtFormSchema),
		defaultValues: {
			date: bookingCalendarDate(),
			startTime: '',
			duration: 0,
		},
	})

	const selectedDate = watch('date')
	const selectedDuration = watch('duration')
	const selectedStartTime = watch('startTime')
	const formattedDate = selectedDate ? format(selectedDate, 'yyyy-MM-dd') : undefined

	const {
		data: timeSlots,
		error: apiError,
		isError,
		isFetching,
	} = useGetApiCourtsCourtidTimeSlotsDate(court.id, formattedDate, {
		query: {
			enabled: open && !!formattedDate,
			staleTime: 0,
			refetchOnMount: 'always',
		},
	})

	const slots = useMemo<TimeSlot[]>(
		() =>
			timeSlots?.timeSlots.map((slot) => ({
				id: slot.time,
				time: slot.time,
				label: formatBookingDate(slot.time, 'HH:mm'),
				available: slot.available,
			})) ?? [],
		[timeSlots]
	)

	useEffect(() => {
		if (
			selectedStartTime &&
			!slots.some((slot) => slot.time === selectedStartTime && slot.available)
		) {
			setValue('startTime', '')
			setValue('duration', 0)
		}
	}, [slots, selectedStartTime, setValue])

	function handleBookCourt(data: BookCourtFormType) {
		const start = new Date(data.startTime)
		const end = new Date(start)
		end.setTime(start.getTime() + data.duration * HOUR_IN_MS)
		if (!isValidBookingRange(start, end) || !hasAvailableBookingRange(slots, start, end)) {
			setValue('startTime', '')
			setValue('duration', 0)
			return
		}

		const searchParams = new URLSearchParams({
			start: start.toISOString(),
			end: end.toISOString(),
		})

		navigate(`/discover/court/${court.id}/checkout?${searchParams.toString()}`)
	}

	function handleOpenChange(nextOpen: boolean) {
		setOpen(nextOpen)

		if (nextOpen) {
			reset({
				date: bookingCalendarDate(),
				startTime: '',
				duration: 0,
			})
		}
	}

	const hasNoSlots = !isFetching && !isError && slots.length === 0
	const isSubmitDisabled =
		isFetching || isError || hasNoSlots || !selectedStartTime || selectedDuration <= 0
	const apiErrorMessage =
		apiError?.response?.data?.message ?? 'Could not load available times. Please try again.'

	return (
		<Dialog open={open} onOpenChange={handleOpenChange}>
			<DialogTrigger asChild>{children}</DialogTrigger>

			<DialogContent className="sm:max-w-lg">
				<DialogHeader>
					<DialogTitle>{court.name}</DialogTitle>
					<DialogDescription>Select date and time</DialogDescription>
				</DialogHeader>

				<form onSubmit={handleSubmit(handleBookCourt)} className="flex flex-col gap-4">
					<div className="space-y-2">
						<Label>Date</Label>
						<Controller
							control={control}
							name="date"
							render={({ field }) => (
								<DatePicker
									date={field.value}
									disabled={{
										before: bookingCalendarDate(),
										after: new Date(
											bookingCalendarDate().getFullYear(),
											bookingCalendarDate().getMonth(),
											bookingCalendarDate().getDate() + 90
										),
									}}
									onDateChange={(date) => {
										field.onChange(date)
										setValue('startTime', '', { shouldValidate: false })
										setValue('duration', 0, { shouldValidate: false })
									}}
								/>
							)}
						/>
						{errors.date?.message ? (
							<p className="text-sm text-destructive">{errors.date.message}</p>
						) : null}
					</div>

					<Controller
						control={control}
						name="startTime"
						render={({ field }) => (
							<BookingTimePicker
								slots={slots}
								selectedSlotTime={field.value || null}
								onSelectTime={(time) => {
									field.onChange(time)
									setValue('duration', 0, { shouldValidate: true })
								}}
								selectedDuration={selectedDuration > 0 ? selectedDuration : null}
								onSelectDuration={(duration) =>
									setValue('duration', duration, { shouldValidate: true })
								}
								timeErrorMessage={errors.startTime?.message}
								durationErrorMessage={errors.duration?.message}
								isLoading={isFetching}
								errorMessage={isError ? apiErrorMessage : undefined}
							/>
						)}
					/>

					<div className="flex gap-2">
						<DialogClose asChild>
							<Button type="button" variant="outline">
								Cancel
							</Button>
						</DialogClose>

						<Button type="submit" disabled={isSubmitDisabled}>
							Continue
						</Button>
					</div>
				</form>
			</DialogContent>
		</Dialog>
	)
}
