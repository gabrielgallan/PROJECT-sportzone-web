import { Box, ChartArea, HelpCircle, Plus, Tickets, Users } from 'lucide-react'
import { NavLink, useParams } from 'react-router-dom'
import {
	Sidebar,
	SidebarContent,
	SidebarGroup,
	SidebarGroupContent,
	SidebarGroupLabel,
	SidebarHeader,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
	useSidebar,
} from '@/components/ui/sidebar'
import { useOrganization } from '../organization-context'
import { OrganizationSwitcher } from './org-switcher'

const sidebarGroups = [
	{
		label: 'Manage',
		items: [
			{
				title: 'Dashboard',
				url: '',
				icon: ChartArea,
			},
			{
				title: 'Courts',
				url: 'courts',
				icon: Box,
			},
			{
				title: 'Bookings',
				url: 'bookings',
				icon: Tickets,
			},
			{
				title: 'Members',
				url: 'members',
				icon: Users,
			},
		],
	},
	{
		label: 'Account',
		items: [
			{
				title: 'Support',
				url: 'support',
				icon: HelpCircle,
			},
		],
	},
]

export function OrganizationSidebar() {
	const { slug } = useParams()
	const { setOpenMobile } = useSidebar()
	const { isOwner } = useOrganization()
	return (
		<Sidebar>
			<SidebarHeader className="space-y-2">
				<OrganizationSwitcher />

				{isOwner && (
					<SidebarMenu>
						<SidebarMenuItem>
							<SidebarMenuButton asChild tooltip="Register Court">
								<NavLink
									to={`/organizations/${slug}/courts?new=true`}
									onClick={() => setOpenMobile(false)}
								>
									<Plus />
									<span>Register Court</span>
								</NavLink>
							</SidebarMenuButton>
						</SidebarMenuItem>
					</SidebarMenu>
				)}
			</SidebarHeader>
			<SidebarContent className="flex flex-col gap-5">
				{sidebarGroups.map((group) => {
					return (
						<SidebarGroup key={group.label}>
							<SidebarGroupLabel>{group.label}</SidebarGroupLabel>
							<SidebarGroupContent>
								<SidebarMenu className="flex flex-col gap-2">
									{group.items
										.filter((item) => isOwner || item.title !== 'Members')
										.map((item) => (
											<SidebarMenuItem key={item.title}>
												<SidebarMenuButton asChild tooltip={item.title}>
													<NavLink
														to={`/organizations/${slug}${item.url ? `/${item.url}` : ''}`}
														end={item.url === ''}
														onClick={() => setOpenMobile(false)}
														className={({ isActive }) =>
															isActive ? 'bg-accent text-accent-foreground' : ''
														}
													>
														{item.icon && <item.icon />}
														<span>{item.title}</span>
													</NavLink>
												</SidebarMenuButton>
											</SidebarMenuItem>
										))}
								</SidebarMenu>
							</SidebarGroupContent>
						</SidebarGroup>
					)
				})}
			</SidebarContent>
		</Sidebar>
	)
}
