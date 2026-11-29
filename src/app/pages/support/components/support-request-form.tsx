import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'

export function SupportRequestForm() {
	return (
		<Card>
			<CardContent className="space-y-4">
				<p id="support-unavailable" className="text-sm text-muted-foreground">
					Support requests are currently unavailable. This form does not send or save messages. See
					the answers alongside it for help with bookings and account access.
				</p>
				<fieldset disabled aria-describedby="support-unavailable" className="flex flex-col gap-4">
					<div className="grid gap-4 md:grid-cols-2">
						<div className="space-y-2">
							<Label htmlFor="support-name">Your name</Label>
							<Input id="support-name" />
						</div>
						<div className="space-y-2">
							<Label htmlFor="support-email">Your e-mail</Label>
							<Input id="support-email" type="email" />
						</div>
					</div>
					<div className="space-y-2">
						<Label htmlFor="support-subject">Subject</Label>
						<Select disabled>
							<SelectTrigger id="support-subject" className="w-full">
								<SelectValue placeholder="Select your subject..." />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="booking">Booking issue</SelectItem>
								<SelectItem value="account">Account access</SelectItem>
								<SelectItem value="court">Court problem</SelectItem>
								<SelectItem value="other">Other</SelectItem>
							</SelectContent>
						</Select>
					</div>
					<div className="space-y-2">
						<Label htmlFor="support-issue">Describe your issue</Label>
						<Textarea
							id="support-issue"
							placeholder="Describe your issue..."
							className="min-h-36 resize-y"
						/>
					</div>
					<Button disabled type="button" className="ml-auto">
						Send
					</Button>
				</fieldset>
			</CardContent>
		</Card>
	)
}
