import { format } from 'date-fns'
import { ChevronDownIcon } from 'lucide-react'
import type { Matcher } from 'react-day-picker'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'

interface DatePickerProps {
	disabled?: Matcher | Matcher[]
	date: Date | undefined
	onDateChange: (date: Date) => void
}

export function DatePicker({ date, onDateChange, disabled }: DatePickerProps) {
	return (
		<Popover>
			<PopoverTrigger asChild>
				<Button
					variant="outline"
					data-empty={!date}
					className="w-full justify-between text-left font-normal data-[empty=true]:text-muted-foreground"
				>
					{date ? format(date, 'PPP') : <span>Pick a date</span>}
					<ChevronDownIcon />
				</Button>
			</PopoverTrigger>
			<PopoverContent className="w-auto p-0" align="end">
				<Calendar
					required
					disabled={disabled}
					mode="single"
					selected={date}
					onSelect={onDateChange}
					defaultMonth={date}
				/>
			</PopoverContent>
		</Popover>
	)
}
