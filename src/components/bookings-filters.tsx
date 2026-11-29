import { Search, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { DateRange } from 'react-day-picker'
import { useSearchParams } from 'react-router-dom'
import { z } from 'zod'
import { BookingStatusBadge } from '@/components/booking-status-badge'
import { DateRangePicker } from '@/components/date-range-picker'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectLabel,
	SelectTrigger,
	SelectValue,
} from '@/components/ui/select'
import type { ApiBookingStatus } from '@/lib/booking'

const statuses: ApiBookingStatus[] = ['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED']
function calendarDate(value: string | null) {
	return value && z.iso.date().safeParse(value).success ? new Date(`${value}T00:00:00`) : undefined
}
function dateParam(date: Date) {
	return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export function BookingsFilters() {
	const [params, setParams] = useSearchParams()
	const [status, setStatus] = useState('all')
	const [range, setRange] = useState<DateRange>()
	const [error, setError] = useState('')
	useEffect(() => {
		const selectedStatus = params.get('status')
		setStatus(
			selectedStatus && statuses.includes(selectedStatus as ApiBookingStatus)
				? selectedStatus
				: 'all'
		)
		const from = calendarDate(params.get('dateFrom'))
		const to = calendarDate(params.get('dateTo'))
		setRange(from && to ? { from, to } : undefined)
	}, [params])
	function handleFilter(event: React.FormEvent) {
		event.preventDefault()
		if (range?.from && !range.to) {
			setError('Select both the start and end of your scheduled date range.')
			return
		}
		setError('')
		setParams((url) => {
			url.delete('page')
			url.delete('name')
			if (status === 'all') url.delete('status')
			else url.set('status', status)
			if (range?.from && range.to) {
				url.set('dateFrom', dateParam(range.from))
				url.set('dateTo', dateParam(range.to))
			} else {
				url.delete('dateFrom')
				url.delete('dateTo')
			}
			return url
		})
	}
	return (
		<form onSubmit={handleFilter} className="space-y-2">
			<div className="flex flex-col gap-2 md:flex-row md:items-center">
				<Label>Scheduled date</Label>
				<DateRangePicker value={range} onChange={setRange} />
				<Select value={status} onValueChange={setStatus}>
					<SelectTrigger className="w-full md:w-40">
						<SelectValue placeholder="Status" />
					</SelectTrigger>
					<SelectContent>
						<SelectGroup>
							<SelectLabel>Status</SelectLabel>
							<SelectItem value="all">All</SelectItem>
							{statuses.map((value) => (
								<SelectItem key={value} value={value}>
									<BookingStatusBadge status={value} />
								</SelectItem>
							))}
						</SelectGroup>
					</SelectContent>
				</Select>
				<div className="grid grid-cols-2 gap-2 md:flex">
					<Button type="submit" variant="secondary">
						<Search className="size-4" />
						Search
					</Button>
					<Button
						type="button"
						variant="ghost"
						onClick={() => {
							setParams({})
							setStatus('all')
							setRange(undefined)
							setError('')
						}}
					>
						<X className="size-4" />
						Clear filters
					</Button>
				</div>
			</div>
			{error && (
				<p role="alert" className="text-sm text-destructive">
					{error}
				</p>
			)}
		</form>
	)
}
