import { useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { Ban, ChevronRight, Loader2 } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { usePatchApiBookingsBookingidCancel } from '@/api/generated'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from '@/components/ui/dialog'
import { invalidateBookingQueries } from '@/lib/react-query'

interface CancelBookingModalProps {
	bookingId: string
	courtId: string
	canCancel: boolean
}
export function CancelBookingModal({ bookingId, courtId, canCancel }: CancelBookingModalProps) {
	const [open, setOpen] = useState(false)
	const [error, setError] = useState('')
	const client = useQueryClient()
	const { mutateAsync: cancelBooking, isPending } = usePatchApiBookingsBookingidCancel({
		mutation: { retry: false },
	})
	async function handleCancel() {
		if (isPending || !canCancel) return
		setError('')
		try {
			await cancelBooking({ bookingId })
			setOpen(false)
			toast.success('Booking canceled')
			await invalidateBookingQueries(client, courtId, bookingId)
		} catch (failure) {
			setError(
				isAxiosError(failure)
					? (failure.response?.data?.message ??
							'Could not cancel. Check your bookings before trying again.')
					: 'Could not cancel this booking.'
			)
			await invalidateBookingQueries(client, courtId, bookingId)
		}
	}
	return (
		<Dialog
			open={open}
			onOpenChange={(value) => {
				if (!isPending) {
					setError('')
					setOpen(value)
				}
			}}
		>
			<DialogTrigger asChild>
				<button type="button" className="block w-full text-left" disabled={!canCancel}>
					<Card className="group hover:text-rose-500 cursor-pointer transition-colors">
						<CardContent className="flex items-center justify-between">
							<div className="space-y-2">
								<div className="flex items-center gap-2">
									<Ban className="size-4" />
									<CardTitle className="text-sm">Cancel this booking</CardTitle>
								</div>
								<CardDescription className="text-xs">
									You can cancel before your booking starts.
								</CardDescription>
							</div>
							<ChevronRight className="size-4" />
						</CardContent>
					</Card>
				</button>
			</DialogTrigger>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>Cancel booking</DialogTitle>
					<DialogDescription>
						Are you sure? This will release the reserved time. This action cannot be undone.
					</DialogDescription>
				</DialogHeader>
				{error && (
					<p role="alert" className="text-sm text-destructive">
						{error}
					</p>
				)}
				{!canCancel && (
					<p role="alert" className="text-sm text-destructive">
						This booking has already started and can no longer be canceled here.
					</p>
				)}
				<div className="flex justify-end gap-2">
					<DialogClose asChild>
						<Button variant="outline" disabled={isPending}>
							Keep booking
						</Button>
					</DialogClose>
					<Button onClick={handleCancel} disabled={isPending || !canCancel}>
						{isPending && <Loader2 className="size-4 animate-spin" />}Confirm cancellation
					</Button>
				</div>
			</DialogContent>
		</Dialog>
	)
}
