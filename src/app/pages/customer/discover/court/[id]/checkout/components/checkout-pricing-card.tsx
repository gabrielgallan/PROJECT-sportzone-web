import { useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { differenceInHours } from 'date-fns'
import { Loader2 } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { usePostApiCourtsCourtidBookings } from '@/api/generated'
import { Button } from '@/components/ui/button'
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { isValidBookingRange } from '@/lib/booking'
import { invalidateBookingQueries } from '@/lib/react-query'

export function formatCurrency(value: number) {
	return new Intl.NumberFormat('en-US', {
		style: 'currency',
		currency: 'USD',
	}).format(value / 100)
}

interface CheckoutPricingCardProps {
	courtId: string
	canConfirm: boolean
	onRefresh: () => void
	startDate: Date
	endDate: Date
	pricePerHourInCents: number
}

export function CheckoutPricingCard({
	startDate,
	endDate,
	pricePerHourInCents,
	courtId,
	canConfirm,
	onRefresh,
}: CheckoutPricingCardProps) {
	const durationInHours = differenceInHours(endDate, startDate)
	const totalInCents = pricePerHourInCents * durationInHours

	const { mutateAsync: confirmBooking, isPending } = usePostApiCourtsCourtidBookings({
		mutation: { retry: false },
	})
	const navigate = useNavigate()
	const client = useQueryClient()
	const submitting = useRef(false)
	const [error, setError] = useState('')

	async function handleConfirmBooking() {
		if (submitting.current || !canConfirm || !isValidBookingRange(startDate, endDate)) {
			onRefresh()
			return
		}
		submitting.current = true
		setError('')
		const toastId = toast.loading('Confirming your booking...')

		try {
			const { bookingId } = await confirmBooking({
				courtId,
				data: {
					startDate: startDate.toISOString(),
					endDate: endDate.toISOString(),
				},
			})

			toast.success('Booking confirmed successfully', {
				id: toastId,
				description: 'Your reservation is ready.',
			})
			void invalidateBookingQueries(client, courtId, bookingId)
			navigate(`/my-bookings/${bookingId}`, { replace: true })
		} catch (failure) {
			const message =
				isAxiosError(failure) && failure.response
					? (failure.response.data?.message ?? 'Could not confirm this booking.')
					: 'Connection interrupted. Check My Bookings before trying again.'
			setError(message)
			toast.error('Could not confirm booking', { id: toastId, description: message })
			onRefresh()
		} finally {
			submitting.current = false
		}
	}

	return (
		<Card className="px-1 py-4">
			<CardHeader>
				<CardTitle>Price summary</CardTitle>
				<CardDescription>Everything looks ready for your booking confirmation.</CardDescription>
			</CardHeader>

			<CardContent className="grid gap-4">
				<div className="py-6">
					<p className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
						Estimated total
					</p>

					<div className="mt-3 flex items-end justify-between gap-3">
						<div>
							<p className="text-3xl font-semibold tracking-tight">
								{formatCurrency(totalInCents)}
							</p>
							<p className="text-sm text-muted-foreground">Secure your court instantly</p>
						</div>

						<div className="rounded-full bg-primary/8 px-3 py-1 text-xs font-medium text-primary">
							{durationInHours}h session
						</div>
					</div>
				</div>

				<div className="grid gap-3 text-sm">
					<div className="flex items-center justify-between">
						<span className="text-muted-foreground">Price per hour</span>
						<span>{formatCurrency(pricePerHourInCents)}</span>
					</div>

					<div className="flex items-center justify-between">
						<span className="text-muted-foreground">Duration</span>
						<span>
							{durationInHours} {durationInHours === 1 ? 'hour' : 'hours'}
						</span>
					</div>

					<div className="flex items-center justify-between">
						<span className="text-muted-foreground">Subtotal</span>
						<span>{formatCurrency(totalInCents)}</span>
					</div>
				</div>

				<Separator />

				<div className="flex items-center justify-between text-base font-semibold">
					<span>Total</span>
					<span>{formatCurrency(totalInCents)}</span>
				</div>
			</CardContent>

			<CardFooter className="flex-col items-stretch gap-4 border-0 bg-background">
				{error && (
					<div role="alert" className="text-sm text-destructive">
						<p>{error}</p>
						<Link to="/my-bookings" className="underline">
							Check My Bookings
						</Link>
						<br />
						<Link to={`/discover/court/${courtId}`} className="underline">
							Choose another time
						</Link>
					</div>
				)}
				<Button
					type="button"
					onClick={handleConfirmBooking}
					disabled={isPending || !canConfirm}
					className="py-6"
				>
					{isPending ? (
						<>
							<Loader2 className="size-4 animate-spin" />
							Confirming...
						</>
					) : (
						'Confirm booking'
					)}
				</Button>

				<p className="text-center text-xs leading-relaxed text-muted-foreground">
					Your reservation is confirmed immediately. No payment is processed in this app.
				</p>
			</CardFooter>
		</Card>
	)
}
