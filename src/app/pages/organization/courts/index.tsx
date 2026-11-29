import { Plus } from 'lucide-react'

import { useEffect, useState } from 'react'

import { useSearchParams } from 'react-router-dom'

import {
	type GetApiOrganizationsOrganizationslugCourtsQueryParams,
	useGetApiOrganizationsOrganizationslug,
	useGetApiOrganizationsOrganizationslugCourts,
} from '@/api/generated'

import { useOrganization } from '@/app/layouts/organization/organization-context'

import { PageTitle } from '@/components/page-title'

import { Pagination } from '@/components/pagination'

import { QueryFeedback } from '@/components/query-feedback'

import TextFlip from '@/components/text-flip'

import { Button } from '@/components/ui/button'

import { Dialog, DialogTrigger } from '@/components/ui/dialog'

import { parsePage } from '@/lib/booking'

import { InMaintenenceCourtsCard } from './components/cards/in-maintenence-courts-card'

import { OnlineCourtsCard } from './components/cards/online-courts-card'

import { PendingCourtsCard } from './components/cards/pending-courts-card'

import { TotalCourtsCard } from './components/cards/total-courts-card'

import { CourtManagementCard } from './components/court-management-card'

import { CourtManagementModal } from './components/court-management-modal'

import { CourtsPageFilters } from './components/courts-page-filters'

export function OrganizationCourtsPage() {
	const { organization, isOwner } = useOrganization()

	const [params, setParams] = useSearchParams()

	const page = parsePage(params.get('page'))

	const rawStatus = params.get('status')

	const status = ['ONLINE', 'PENDING', 'PAUSED', 'IN_MAINTENANCE'].includes(rawStatus ?? '')
		? (rawStatus as GetApiOrganizationsOrganizationslugCourtsQueryParams['status'])
		: undefined

	const list = useGetApiOrganizationsOrganizationslugCourts(
		organization.slug,
		{ page: String(page), limit: '9', name: params.get('name') || undefined, status },
		{ query: { retry: false } }
	)

	const counts = useGetApiOrganizationsOrganizationslug(organization.slug)

	const [editing, setEditing] = useState<string | null>(null)

	const newCourt = params.get('new') === 'true' && isOwner

	function close() {
		setEditing(null)
		setParams(
			(url) => {
				url.delete('new')
				return url
			},
			{ replace: true }
		)
	}

	useEffect(() => {
		if (
			(params.has('page') && params.get('page') !== String(page)) ||
			(list.data && page > Math.max(1, Math.ceil(list.data.meta.total / 9))) ||
			(rawStatus !== null && !status)
		) {
			setParams(
				(url) => {
					url.delete('page')
					if (!status) url.delete('status')
					return url
				},
				{ replace: true }
			)
		}
	}, [params, page, list.data, rawStatus, status, setParams])

	return (
		<>
			<PageTitle title={`Courts • ${organization.name}`} />
			<main className="space-y-6 p-4 md:p-6">
				<TextFlip title="Court management for" words={[organization.name]} />
				{counts.isPending ? (
					<QueryFeedback loading />
				) : counts.isError ? (
					<QueryFeedback
						message="Could not load court totals."
						onRetry={() => void counts.refetch()}
					/>
				) : (
					counts.data && (
						<div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
							<TotalCourtsCard amount={counts.data.courtsCount} />
							<OnlineCourtsCard
								total={counts.data.courtsCount}
								amount={counts.data.courtsByStatus.ONLINE}
							/>
							<InMaintenenceCourtsCard
								total={counts.data.courtsCount}
								amount={counts.data.courtsByStatus.IN_MAINTENANCE}
							/>
							<PendingCourtsCard
								total={counts.data.courtsCount}
								amount={counts.data.courtsByStatus.PAUSED}
								pending={counts.data.courtsByStatus.PENDING}
							/>
						</div>
					)
				)}
				<div className="flex flex-col gap-3 lg:flex-row lg:items-center">
					<CourtsPageFilters />
					{isOwner && (
						<Button
							className="w-full shrink-0 sm:w-auto sm:self-end lg:self-auto"
							onClick={() =>
								setParams((url) => {
									url.set('new', 'true')
									return url
								})
							}
						>
							<Plus className="size-4" />
							New
						</Button>
					)}
				</div>
				{list.isPending ? (
					<QueryFeedback loading />
				) : list.isError ? (
					<QueryFeedback message="Could not load courts." onRetry={() => void list.refetch()} />
				) : !list.data?.data.length ? (
					<QueryFeedback message="No courts found. Adjust your filters or register your first court." />
				) : (
					<div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
						{list.data.data.map((court) =>
							isOwner ? (
								<Dialog
									key={court.courtId}
									open={editing === court.courtId}
									onOpenChange={(open) => setEditing(open ? court.courtId : null)}
								>
									<DialogTrigger asChild>
										<button
											type="button"
											className="text-left rounded-xl focus-visible:outline-2 focus-visible:outline-ring"
											aria-label={`Manage ${court.name}`}
										>
											<CourtManagementCard court={court} />
										</button>
									</DialogTrigger>
									{editing === court.courtId && (
										<CourtManagementModal courtId={court.courtId} onClose={close} />
									)}
								</Dialog>
							) : (
								<CourtManagementCard key={court.courtId} court={court} />
							)
						)}
					</div>
				)}
				{list.data && !list.isError && (
					<Pagination
						page={page}
						limit={9}
						total={list.data.meta.total}
						onPageChange={(value) =>
							setParams((url) => {
								url.set('page', String(value))
								return url
							})
						}
					/>
				)}
				<Dialog
					open={newCourt}
					onOpenChange={(open) => {
						if (!open) close()
					}}
				>
					{newCourt && <CourtManagementModal onClose={close} />}
				</Dialog>
			</main>
		</>
	)
}
