import { differenceInHours } from 'date-fns'
import { Loader2 } from 'lucide-react'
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

export function formatCurrency(value: number) {
	return new Intl.NumberFormat('en-US', {
		style: 'currency',
		currency: 'USD',
	}).format(value / 100)
}

interface CheckoutPricingCardProps {
	courtId: string
	startDate: Date
	endDate: Date
	pricePerHourInCents: number
}

export function CheckoutPricingCard({
	startDate,
	endDate,
	pricePerHourInCents,
	courtId,
}: CheckoutPricingCardProps) {
	const durationInHours = differenceInHours(endDate, startDate)
	const totalInCents = pricePerHourInCents * durationInHours

	const { mutateAsync: confirmBooking, isPending } = usePostApiCourtsCourtidBookings()

	async function handleConfirmBooking() {
		const toastId = toast.loading('Confirming your booking...')

		try {
			await confirmBooking({
				courtId,
				data: {
					startDate: startDate.toISOString(),
					endDate: endDate.toISOString(),
				},
			})

			toast.success('Booking confirmed successfully', {
				id: toastId,
				description: 'Your reservation was created. You can now continue to payment.',
			})
		} catch {
			toast.error('Could not confirm booking', {
				id: toastId,
				description: 'Please check your connection and try again.',
			})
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
						Total due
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
				<Button type="button" onClick={handleConfirmBooking} disabled={isPending} className="py-6">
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
					You can review the payment step after confirming this reservation summary.
				</p>
			</CardFooter>
		</Card>
	)
}
