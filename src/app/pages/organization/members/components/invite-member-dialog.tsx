import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import { type ReactNode, useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { usePostApiOrganizationsOrganizationslugInvites } from '@/api/generated'
import { useOrganization } from '@/app/layouts/organization/organization-context'
import { Button } from '@/components/ui/button'
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { apiErrorMessage } from '@/lib/api-error'
import { invalidateOrganizationQueries } from '@/lib/react-query'

const schema = z.object({ email: z.email() })

export function InviteMemberDialog({ children }: { children: ReactNode }) {
	const { organization, isOwner } = useOrganization()

	const client = useQueryClient()

	const [open, setOpen] = useState(false)

	const [message, setMessage] = useState('')

	const mutation = usePostApiOrganizationsOrganizationslugInvites()

	const {
		register,
		handleSubmit,
		reset,
		formState: { isSubmitting, errors },
	} = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) })

	if (!isOwner) return null

	return (
		<Dialog
			open={open}
			onOpenChange={(value) => {
				if (!isSubmitting) {
					setOpen(value)
					if (value) {
						reset({ email: '' })
						setMessage('')
					}
				}
			}}
		>
			<DialogTrigger asChild>{children}</DialogTrigger>
			<DialogContent showCloseButton={!isSubmitting}>
				<DialogHeader>
					<DialogTitle>Invite new member</DialogTitle>
					<DialogDescription>
						Send an invitation to join this organization as a Member.
					</DialogDescription>
				</DialogHeader>
				<form
					className="space-y-4"
					onSubmit={handleSubmit(async ({ email }) => {
						setMessage('')

						try {
							await mutation.mutateAsync({
								organizationSlug: organization.slug,
								data: { email, role: 'MEMBER' },
							})
							toast.success('Invitation sent')
							setOpen(false)
						} catch (cause) {
							setMessage(apiErrorMessage(cause, 'Could not send the invitation.'))
						} finally {
							await invalidateOrganizationQueries(client, organization.slug)
						}
					})}
				>
					<Label htmlFor="invite-email">E-mail</Label>
					<Input id="invite-email" type="email" {...register('email')} disabled={isSubmitting} />
					{errors.email && (
						<p role="alert" className="text-destructive">
							{errors.email.message}
						</p>
					)}
					{message && (
						<p role="alert" className="text-destructive">
							{message}
						</p>
					)}
					<div className="flex justify-end gap-2">
						<Button
							type="button"
							variant="outline"
							disabled={isSubmitting}
							onClick={() => setOpen(false)}
						>
							Cancel
						</Button>
						<Button type="submit" disabled={isSubmitting}>
							{isSubmitting ? 'Sending…' : 'Send invite'}
						</Button>
					</div>
				</form>
			</DialogContent>
		</Dialog>
	)
}
