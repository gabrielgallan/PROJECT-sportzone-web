import { useEffect } from 'react'
import { Link, Navigate, Outlet, useParams } from 'react-router-dom'
import { useGetApiProfile } from '@/api/generated'
import { QueryFeedback } from '@/components/query-feedback'
import { Button } from '@/components/ui/button'
import { SidebarProvider } from '@/components/ui/sidebar'
import { TooltipProvider } from '@/components/ui/tooltip'
import { useOrganizations } from '@/hooks/use-organizations'
import { OrganizationHeader } from './components/org-header'
import { OrganizationSidebar } from './components/org-sidebar'
import { OrganizationContext } from './organization-context'

export function OrganizationLayout() {
	const { slug } = useParams()
	const profile = useGetApiProfile({ query: { retry: false } })
	const organizations = useOrganizations()
	useEffect(() => {
		const revalidate = () => {
			void organizations.refetch()
		}
		window.addEventListener('focus', revalidate)
		return () => window.removeEventListener('focus', revalidate)
	}, [organizations.refetch])
	if (profile.error?.response?.status === 401) return <Navigate to="/auth/sign-in" replace />
	if (profile.isPending || organizations.isPending) return <QueryFeedback loading />
	if (profile.isError || organizations.isError)
		return (
			<QueryFeedback
				message="Could not load your organization."
				onRetry={() => {
					void profile.refetch()
					void organizations.refetch()
				}}
			/>
		)
	const organization = organizations.data?.data.find((item) => item.slug === slug)
	if (!profile.data?.user || !organization)
		return (
			<QueryFeedback message="Organization unavailable or you no longer have access.">
				<Button asChild variant="outline">
					<Link to="/settings">Your organizations</Link>
				</Button>
			</QueryFeedback>
		)
	return (
		<OrganizationContext value={organization}>
			<TooltipProvider>
				<SidebarProvider>
					<div className="flex min-h-screen w-full">
						<OrganizationSidebar />
						<main className="flex min-w-0 flex-1 flex-col">
							<OrganizationHeader user={profile.data.user} />
							<div key={organization.id}>
								<Outlet />
							</div>
						</main>
					</div>
				</SidebarProvider>
			</TooltipProvider>
		</OrganizationContext>
	)
}
