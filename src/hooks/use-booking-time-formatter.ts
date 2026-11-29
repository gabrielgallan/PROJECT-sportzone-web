import { formatBookingDate } from '@/lib/booking'

interface UseFormatBookingIntervalInput {
	startDate: Date
	endDate: Date
}

export function useBookingTimeFormatter({ startDate, endDate }: UseFormatBookingIntervalInput) {
	return {
		intervalWithSeparator: `${formatBookingDate(startDate, 'HH:mm')} - ${formatBookingDate(endDate, 'HH:mm')}`,
	}
}
