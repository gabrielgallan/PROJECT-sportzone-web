import type { GetApiProfile200 } from '@/api/generated'
import { getInitialsFromEmail, getInitialsFromName } from '@/components/profile-menu'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface EditProfileDialogProps {
	user: GetApiProfile200['user']
}

export function EditProfileDialog({ user }: EditProfileDialogProps) {
	const initials = user.name ? getInitialsFromName(user.name) : getInitialsFromEmail(user.email)
	return (
		<DialogContent>
			<DialogHeader>
				<DialogTitle>Your profile</DialogTitle>
				<DialogDescription>
					Profile editing and avatar changes are currently unavailable.
				</DialogDescription>
			</DialogHeader>
			<div className="flex flex-col gap-4">
				<Avatar className="size-17 mx-auto">
					<AvatarImage src={user.avatarUrl ?? undefined} />
					<AvatarFallback>{initials}</AvatarFallback>
				</Avatar>
				<div className="space-y-2">
					<Label htmlFor="profile-name">Name</Label>
					<Input id="profile-name" value={user.name ?? ''} readOnly />
				</div>
				<div className="space-y-2">
					<Label htmlFor="profile-email">E-mail</Label>
					<Input id="profile-email" type="email" value={user.email} readOnly />
				</div>
				<DialogClose asChild>
					<Button type="button" variant="outline" className="ml-auto">
						Close
					</Button>
				</DialogClose>
			</div>
		</DialogContent>
	)
}
