import { HelpCircle } from 'lucide-react'
import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from '@/components/ui/accordion'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export function FaqCard() {
	return (
		<Card>
			<CardHeader>
				<div className="flex items-center gap-2">
					<HelpCircle className="size-4 text-muted-foreground" />
					<CardTitle className="text-base">Common questions</CardTitle>
				</div>

				<CardDescription>Common questions about bookings and account access.</CardDescription>
			</CardHeader>
			<CardContent className="px-4">
				<Accordion type="single" collapsible>
					<AccordionItem value="cancel-booking">
						<AccordionTrigger>How to cancel a booking?</AccordionTrigger>
						<AccordionContent className="text-muted-foreground">
							Open My Bookings, select your reservation and choose Cancel booking before its start.
							Organization owners can cancel before the booking ends. Cancellation makes the time
							available again.
						</AccordionContent>
					</AccordionItem>

					<AccordionItem value="booking-details">
						<AccordionTrigger>Where can I find my reservation?</AccordionTrigger>
						<AccordionContent className="text-muted-foreground">
							A confirmed reservation appears in My Bookings. Open its details to see the court,
							scheduled time, informational value and current status. Times use São Paulo time.
						</AccordionContent>
					</AccordionItem>

					<AccordionItem value="account-access">
						<AccordionTrigger>How do I recover account access?</AccordionTrigger>
						<AccordionContent className="text-muted-foreground">
							Use Forgot your password on the sign-in page to request a recovery email. Follow the
							link to choose a new password. Delivery depends on the configured email service.
						</AccordionContent>
					</AccordionItem>
				</Accordion>
			</CardContent>
		</Card>
	)
}
