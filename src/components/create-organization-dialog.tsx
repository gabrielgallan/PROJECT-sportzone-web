import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import { type ReactNode, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { z } from 'zod'
import { getApiOrganizationsQueryKey, usePostApiOrganizations } from '@/api/generated'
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
import { useOrganizations } from '@/hooks/use-organizations'
import { apiErrorMessage } from '@/lib/api-error'

const schema = z.object({ name: z.string().trim().min(1, 'Enter an organization name.') })

export function CreateOrganizationDialog({ children }: { children: ReactNode }) {
	const [open, setOpen] = useState(false)
	const [createdName, setCreatedName] = useState<string>()
	const [message, setMessage] = useState('')
	const client = useQueryClient()
	const navigate = useNavigate()
	const organizations = useOrganizations()
	const mutation = usePostApiOrganizations()
	const {
		register,
		handleSubmit,
		reset,
		formState: { errors, isSubmitting },
	} = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) })

	async function findCreated(name: string) {
		await client.invalidateQueries({ queryKey: getApiOrganizationsQueryKey() })
		const result = await organizations.refetch()
		const organization = result.data?.data.find(
			(item) => item.name === name && item.role === 'OWNER'
		)
		if (!organization || result.isError) {
			setMessage('Organization created. Retry loading it before creating another one.')
			return
		}
		setOpen(false)
		setCreatedName(undefined)
		reset()
		navigate(`/organizations/${organization.slug}`)
	}

	async function submit({ name }: z.infer<typeof schema>) {
		setMessage('')
		try {
			await mutation.mutateAsync({ data: { name, avatarUrl: null } })
			setCreatedName(name)
			toast.success('Organization created')
			await findCreated(name)
		} catch (cause) {
			setMessage(
				apiErrorMessage(
					cause,
					'Could not create the organization. Check your organizations before retrying if the connection was interrupted.'
				)
			)
		}
	}

	return (
		<Dialog
			open={open}
			onOpenChange={(value) => {
				if (!isSubmitting) setOpen(value)
			}}
		>
			<DialogTrigger asChild>{children}</DialogTrigger>
			<DialogContent showCloseButton={!isSubmitting}>
				<DialogHeader>
					<DialogTitle>New organization</DialogTitle>
					<DialogDescription>
						Create an organization to manage your courts and bookings.
					</DialogDescription>
				</DialogHeader>
				<form onSubmit={handleSubmit(submit)} className="space-y-4">
					<Label htmlFor="organization-name">Name</Label>
					<Input
						id="organization-name"
						{...register('name')}
						disabled={isSubmitting || !!createdName}
					/>
					{errors.name && (
						<p role="alert" className="text-destructive">
							{errors.name.message}
						</p>
					)}
					{message && <p role="alert">{message}</p>}
					<div className="flex justify-end gap-2">
						<Button
							type="button"
							variant="ghost"
							disabled={isSubmitting}
							onClick={() => setOpen(false)}
						>
							Close
						</Button>
						{createdName ? (
							<Button
								type="button"
								disabled={organizations.isFetching}
								onClick={() => void findCreated(createdName)}
							>
								Load organization
							</Button>
						) : (
							<Button type="submit" disabled={isSubmitting}>
								{isSubmitting ? 'Creating…' : 'Create organization'}
							</Button>
						)}
					</div>
				</form>
			</DialogContent>
		</Dialog>
	)
}
