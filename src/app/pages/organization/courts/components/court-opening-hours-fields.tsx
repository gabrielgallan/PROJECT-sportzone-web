import type { UseFormRegisterReturn } from 'react-hook-form'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
	Field,
	FieldContent,
	FieldDescription,
	FieldLabel,
	FieldLegend,
	FieldSet,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'

export const courtWeekDays = [
	'Sunday',
	'Monday',
	'Tuesday',
	'Wednesday',
	'Thursday',
	'Friday',
	'Saturday',
]
export function formatCourtTime(value: number) {
	return `${String(Math.floor(value / 60)).padStart(2, '0')}:${String(value % 60).padStart(2, '0')}`
}

interface CourtOpeningHoursFieldsProps {
	openingHours?: { weekDay: number; opensAtInMinutes: number; closesAtInMinutes: number }[]
	disabled: boolean
	replaceHours: boolean
	onReplaceHours: (value: boolean) => void
	weekDays: number[]
	onWeekDaysChange: (value: number[]) => void
	opensInput: UseFormRegisterReturn<'opens'>
	closesInput: UseFormRegisterReturn<'closes'>
}

export function CourtOpeningHoursFields({
	openingHours,
	disabled,
	replaceHours,
	onReplaceHours,
	weekDays,
	onWeekDaysChange,
	opensInput,
	closesInput,
}: CourtOpeningHoursFieldsProps) {
	return (
		<FieldSet disabled={disabled}>
			<FieldLegend>Opening hours</FieldLegend>
			<FieldDescription>
				Choose when customers can book. All times use São Paulo time.
			</FieldDescription>
			{openingHours && (
				<>
					<div className="divide-y rounded-lg border px-3">
						{openingHours.length ? (
							[...openingHours]
								.sort((a, b) => a.weekDay - b.weekDay)
								.map((hours) => (
									<div
										key={hours.weekDay}
										className="flex items-center justify-between py-2.5 text-sm"
									>
										<span>{courtWeekDays[hours.weekDay]}</span>
										<span className="tabular-nums text-muted-foreground">
											{formatCourtTime(hours.opensAtInMinutes)} –{' '}
											{formatCourtTime(hours.closesAtInMinutes)}
										</span>
									</div>
								))
						) : (
							<p className="py-3 text-sm text-muted-foreground">No opening hours configured.</p>
						)}
					</div>
					<Field orientation="horizontal" className="rounded-lg border p-3">
						<FieldContent>
							<FieldLabel htmlFor="court-replace-hours">Change opening hours</FieldLabel>
							<FieldDescription>
								Replace the current schedule with one time range for the selected days.
							</FieldDescription>
						</FieldContent>
						<Switch
							id="court-replace-hours"
							checked={replaceHours}
							onCheckedChange={onReplaceHours}
							disabled={disabled}
						/>
					</Field>
				</>
			)}
			{replaceHours && (
				<>
					<div className="flex flex-wrap items-center justify-between gap-2">
						<div className="flex items-center gap-2 text-sm font-medium">
							Available days <Badge variant="secondary">{weekDays.length} / 7</Badge>
						</div>
						<div className="flex gap-1">
							<Button
								type="button"
								variant="ghost"
								size="sm"
								disabled={disabled}
								onClick={() => onWeekDaysChange([1, 2, 3, 4, 5])}
							>
								Weekdays
							</Button>
							<Button
								type="button"
								variant="ghost"
								size="sm"
								disabled={disabled}
								onClick={() => onWeekDaysChange([0, 1, 2, 3, 4, 5, 6])}
							>
								Every day
							</Button>
							<Button
								type="button"
								variant="ghost"
								size="sm"
								disabled={disabled || !weekDays.length}
								onClick={() => onWeekDaysChange([])}
							>
								Clear
							</Button>
						</div>
					</div>
					<div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
						{courtWeekDays.map((day, index) => (
							<Field
								key={day}
								orientation="horizontal"
								className="rounded-lg border border-input px-3 py-2.5 has-data-[state=checked]:border-primary/40 has-data-[state=checked]:bg-primary/5"
							>
								<Checkbox
									id={`court-weekday-${index}`}
									checked={weekDays.includes(index)}
									disabled={disabled}
									onCheckedChange={(checked) =>
										onWeekDaysChange(
											checked === true
												? [...weekDays, index]
												: weekDays.filter((value) => value !== index)
										)
									}
								/>
								<FieldLabel
									htmlFor={`court-weekday-${index}`}
									className="flex-1 cursor-pointer py-0.5"
								>
									{day.slice(0, 3)}
								</FieldLabel>
							</Field>
						))}
					</div>
					<div className="grid grid-cols-2 gap-4">
						<Field>
							<FieldLabel htmlFor="court-opens">Opens at</FieldLabel>
							<Input id="court-opens" type="time" {...opensInput} />
						</Field>
						<Field>
							<FieldLabel htmlFor="court-closes">Closes at</FieldLabel>
							<Input
								id="court-closes"
								placeholder="22:00"
								{...closesInput}
								aria-describedby="court-hours-help"
							/>
						</Field>
					</div>
					<FieldDescription id="court-hours-help">
						Use a full-hour duration, such as 08:00–22:00. For midnight closing, enter 24:00.
					</FieldDescription>
				</>
			)}
		</FieldSet>
	)
}
