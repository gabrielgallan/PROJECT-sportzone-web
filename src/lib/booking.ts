import dayjs from 'dayjs'
import timezone from 'dayjs/plugin/timezone'
import utc from 'dayjs/plugin/utc'
import type { GetApiBookings200 } from '@/api/generated'

dayjs.extend(utc)
dayjs.extend(timezone)

export const BOOKING_TIMEZONE = 'America/Sao_Paulo'
export const HOUR_IN_MS = 60 * 60 * 1000
export type ApiBooking = GetApiBookings200['data'][number]['booking']
export type ApiBookingStatus = ApiBooking['status']

export function formatBookingDate(value: Date | string, pattern = 'MMM DD, YYYY') {
	return dayjs(value).tz(BOOKING_TIMEZONE).format(pattern)
}

export function bookingCalendarDate(value: Date | string = new Date()) {
	const [year, month, day] = formatBookingDate(value, 'YYYY-MM-DD').split('-').map(Number)
	return new Date(year, month - 1, day)
}

export function calendarDayToISO(date: Date, endOfDay = false) {
	const day = dayjs.tz(dayjs(date).format('YYYY-MM-DD'), BOOKING_TIMEZONE)
	return (endOfDay ? day.endOf('day') : day.startOf('day')).toISOString()
}

export function isValidBookingRange(start: Date, end: Date, now = Date.now()) {
	const duration = end.getTime() - start.getTime()
	const daysAhead = dayjs(start)
		.tz(BOOKING_TIMEZONE)
		.startOf('day')
		.diff(dayjs(now).tz(BOOKING_TIMEZONE).startOf('day'), 'day')
	return (
		Number.isFinite(duration) &&
		duration >= HOUR_IN_MS &&
		duration <= 6 * HOUR_IN_MS &&
		duration % HOUR_IN_MS === 0 &&
		start.getTime() >= now + HOUR_IN_MS &&
		daysAhead <= 90
	)
}

export function hasAvailableBookingRange(
	slots: { time: string; available: boolean }[],
	start: Date,
	end: Date
) {
	const duration = (end.getTime() - start.getTime()) / HOUR_IN_MS
	return (
		Number.isInteger(duration) &&
		duration > 0 &&
		Array.from({ length: duration }, (_, index) =>
			slots.some(
				(slot) =>
					slot.available && new Date(slot.time).getTime() === start.getTime() + index * HOUR_IN_MS
			)
		).every(Boolean)
	)
}

export function parsePage(value: string | null) {
	const page = Number(value ?? 1)
	return Number.isSafeInteger(page) && page > 0 ? page : 1
}
