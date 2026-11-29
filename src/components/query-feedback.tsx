import type { ReactNode } from 'react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'

interface QueryFeedbackProps {
	loading?: boolean
	message?: string
	onRetry?: () => void
	children?: ReactNode
}

export function QueryFeedback({ loading, message, onRetry, children }: QueryFeedbackProps) {
	if (loading)
		return (
			<div role="status" aria-label="Loading" className="space-y-4 p-6">
				<Skeleton className="h-8 w-48" />
				<Skeleton className="h-40 w-full" />
			</div>
		)
	return (
		<Alert className="my-4">
			<AlertDescription className="space-y-3">
				<p>{message}</p>
				{onRetry && (
					<Button variant="outline" onClick={onRetry}>
						Try again
					</Button>
				)}
				{children}
			</AlertDescription>
		</Alert>
	)
}
