import { Mail } from 'lucide-react'
import type { GetApiProfile200 } from '@/api/generated'
import { InvitesSheet } from '@/components/invites-sheet'
import { PageBreadcrumb } from '@/components/page-breadcrumb'
import { ProfileMenu } from '@/components/profile-menu'
import { Button } from '@/components/ui/button'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { useInvites } from '@/hooks/use-invites'

export function OrganizationHeader({ user }: { user: GetApiProfile200['user'] }) {
	const invites = useInvites()
	const hasInvites = invites.data?.data.some((invite) => invite.status === 'PENDING') ?? false

	return (
		<header className="border-b p-4">
			<div className="flex items-center justify-between gap-2">
				<div className="flex items-center gap-2">
					<SidebarTrigger />

					<div className="hidden md:block">
						<PageBreadcrumb />
					</div>
				</div>

				<div className="flex justify-between md:justify-end w-full items-center gap-4">
					<InvitesSheet>
						<div className="relative">
							<Button
								aria-label="Invitations"
								type="button"
								variant="ghost"
								size="icon"
								className="rounded-full cursor-pointer p-4"
							>
								<Mail className="size-4" />
							</Button>
							{hasInvites && (
								<span className="absolute top-0.5 right-0.5 size-2 rounded-full bg-primary ring-2 ring-background" />
							)}
						</div>
					</InvitesSheet>

					<ProfileMenu user={user} organizationLayout />
				</div>
			</div>
		</header>
	)
}
