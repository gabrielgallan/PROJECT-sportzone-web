import { useMemo } from 'react'
import type { GetApiBookings200 } from '@/api/generated'
import { formatBookingDate } from '@/lib/booking'

type BookingListItem = GetApiBookings200['data'][0]

export interface BookingsHistoryByDate {
	date: string
	items: BookingListItem[]
}

export function useBookingsHistoryByDate(
	bookings: GetApiBookings200['data'] | undefined
): BookingsHistoryByDate[] {
	return useMemo(() => {
		if (!bookings) {
			return []
		}

		const bookingsByDate = new Map<string, BookingsHistoryByDate>()

		const sortedBookings = [...bookings].sort(
			(a, b) => new Date(b.booking.createdAt).getTime() - new Date(a.booking.createdAt).getTime()
		)

		for (const item of sortedBookings) {
			const createdAt = new Date(item.booking.createdAt)
			const dateKey = formatBookingDate(createdAt, 'YYYY-MM-DD')
			const dateLabel = formatBookingDate(createdAt)
			const currentGroup = bookingsByDate.get(dateKey)

			if (currentGroup) {
				currentGroup.items.push(item)
			} else {
				bookingsByDate.set(dateKey, {
					date: dateLabel,
					items: [item],
				})
			}
		}

		return Array.from(bookingsByDate.values())
	}, [bookings])
}
