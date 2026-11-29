import { type ReactNode, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from '@/components/ui/dialog'
import { apiErrorMessage } from '@/lib/api-error'

interface ConfirmationDialogProps {
	children: ReactNode
	title: string
	description: string
	onConfirm: () => Promise<void>
	destructive?: boolean
}

export function ConfirmationDialog({
	children,
	title,
	description,
	onConfirm,
	destructive,
}: ConfirmationDialogProps) {
	const [open, setOpen] = useState(false)
	const [pending, setPending] = useState(false)
	const [error, setError] = useState('')
	const sending = useRef(false)
	async function confirm() {
		if (sending.current) return
		sending.current = true
		setPending(true)
		setError('')
		try {
			await onConfirm()
			setOpen(false)
		} catch (cause) {
			setError(
				apiErrorMessage(cause, 'Could not complete this action. Refresh the data before retrying.')
			)
		} finally {
			setPending(false)
			sending.current = false
		}
	}
	return (
		<Dialog
			open={open}
			onOpenChange={(value) => {
				if (!pending) {
					setOpen(value)
					setError('')
				}
			}}
		>
			<DialogTrigger asChild>{children}</DialogTrigger>
			<DialogContent showCloseButton={!pending}>
				<DialogHeader>
					<DialogTitle>{title}</DialogTitle>
					<DialogDescription>{description}</DialogDescription>
				</DialogHeader>
				{error && (
					<p role="alert" className="text-destructive">
						{error}
					</p>
				)}
				<div className="flex justify-end gap-2">
					<Button variant="outline" disabled={pending} onClick={() => setOpen(false)}>
						Back
					</Button>
					<Button
						variant={destructive ? 'destructive' : 'default'}
						disabled={pending}
						onClick={() => void confirm()}
					>
						{pending ? 'Saving…' : 'Confirm'}
					</Button>
				</div>
			</DialogContent>
		</Dialog>
	)
}
