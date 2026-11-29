import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { useAvailableDurations } from '@/hooks/use-avaliable-durations'

export interface TimeSlot {
	id: string
	time: string
	label: string
	available: boolean
}

const durationOptions = [1, 2, 3, 4, 5, 6]

interface BookingTimePickerProps {
	slots: TimeSlot[]
	selectedSlotTime: string | null
	selectedDuration: number | null
	onSelectTime: (time: string) => void
	onSelectDuration: (duration: number) => void
	timeErrorMessage?: string
	durationErrorMessage?: string
	isLoading?: boolean
	errorMessage?: string
	emptyMessage?: string
}

export function BookingTimePicker({
	slots,
	selectedSlotTime,
	selectedDuration,
	onSelectTime,
	onSelectDuration,
	timeErrorMessage,
	durationErrorMessage,
	isLoading = false,
	errorMessage,
	emptyMessage = 'No available times for this date.',
}: BookingTimePickerProps) {
	const selectedSlot = selectedSlotTime
		? (slots.find((slot) => slot.time === selectedSlotTime) ?? null)
		: null

	const avaliableHours = useAvailableDurations({
		slots,
		selectedSlot,
		durationOptions,
	})

	return (
		<div className="space-y-4">
			<div className="space-y-3">
				<Label>Available times</Label>

				{isLoading ? (
					<p className="rounded border bg-muted/40 px-3 py-6 text-center text-sm text-muted-foreground">
						Loading available times...
					</p>
				) : errorMessage ? (
					<p className="rounded border border-destructive/30 bg-destructive/10 px-3 py-6 text-center text-sm text-destructive">
						{errorMessage}
					</p>
				) : slots.length === 0 ? (
					<p className="rounded border bg-muted/40 px-3 py-6 text-center text-sm text-muted-foreground">
						{emptyMessage}
					</p>
				) : (
					<div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
						{slots.map((slot) => (
							<Button
								key={slot.id}
								type="button"
								className="rounded cursor-pointer"
								variant={slot.time === selectedSlotTime ? 'default' : 'outline'}
								disabled={!slot.available}
								onClick={() => onSelectTime(slot.time)}
							>
								{slot.label}
							</Button>
						))}
					</div>
				)}

				{timeErrorMessage ? <p className="text-sm text-destructive">{timeErrorMessage}</p> : null}
			</div>

			<div className="space-y-3">
				<Label>Duration</Label>

				<div className="grid grid-cols-4 gap-2">
					{avaliableHours.map((option) => (
						<Button
							key={option.hours}
							type="button"
							variant={selectedDuration === option.hours ? 'default' : 'outline'}
							className="rounded cursor-pointer"
							disabled={isLoading || !!errorMessage || !option.available}
							onClick={() => onSelectDuration(option.hours)}
						>
							{option.hours}h
						</Button>
					))}
				</div>

				{durationErrorMessage ? (
					<p className="text-sm text-destructive">{durationErrorMessage}</p>
				) : null}
			</div>
		</div>
	)
}
