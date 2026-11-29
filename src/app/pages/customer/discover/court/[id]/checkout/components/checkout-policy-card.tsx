import { CircleAlert, ShieldCheck } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export function CheckoutPolicyCard() {
	return (
		<Card>
			<CardHeader>
				<div className="flex items-center gap-3">
					<div className="rounded-lg p-2 bg-primary/15 text-primary">
						<ShieldCheck className="size-4" />
					</div>
					<div>
						<CardTitle>Cancellation policy</CardTitle>
						<CardDescription>Manage your reservation before it starts.</CardDescription>
					</div>
				</div>
			</CardHeader>

			<CardContent className="space-y-4">
				<p className="leading-relaxed text-muted-foreground">
					You can cancel your reservation any time before its start time through My Bookings.
				</p>

				<div className="flex items-center gap-2 text-muted-foreground/65 text-xs">
					<CircleAlert className="size-4" />
					<span>Your cancellation releases the reserved time for other players.</span>
				</div>
			</CardContent>
		</Card>
	)
}
