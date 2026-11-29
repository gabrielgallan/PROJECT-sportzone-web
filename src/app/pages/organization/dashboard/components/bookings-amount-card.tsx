import { Calendar } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
export function BookingsAmountCard({
	amount,
	title = 'Total bookings',
}: {
	amount: number
	title?: string
}) {
	return (
		<Card className="gap-4">
			<CardHeader className="flex items-center justify-between">
				<CardTitle className="text-base font-semibold">{title}</CardTitle>
				<div className="rounded-lg bg-primary/10 p-2 text-primary">
					<Calendar className="size-4" />
				</div>
			</CardHeader>
			<CardContent className="flex flex-col gap-2">
				<span className="text-2xl font-bold tracking-tight">{amount}</span>
				<p className="text-xs text-muted-foreground">Scheduled in the selected period.</p>
			</CardContent>
		</Card>
	)
}
