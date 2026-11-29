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
				<div className="flex min-w-0 flex-1 items-center gap-2">
					<SidebarTrigger className="shrink-0" />

					<div className="hidden min-w-0 md:block">
						<PageBreadcrumb className="overflow-x-auto whitespace-nowrap [&_[data-slot=breadcrumb-list]]:flex-nowrap [&_[data-slot=breadcrumb-item]]:shrink-0" />
					</div>
				</div>

				<div className="flex shrink-0 items-center gap-4">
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
