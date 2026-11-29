import { useState } from 'react'
import { useGetApiOrganizationsOrganizationslugCourtsCourtid } from '@/api/generated'
import { useOrganization } from '@/app/layouts/organization/organization-context'
import { QueryFeedback } from '@/components/query-feedback'
import { DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { CourtManagementForm } from './court-management-form'
export function CourtManagementModal({
	courtId,
	onClose,
}: {
	courtId?: string
	onClose: () => void
}) {
	const { organization, isOwner } = useOrganization()

	const query = useGetApiOrganizationsOrganizationslugCourtsCourtid(
		organization.slug,
		courtId ?? '',
		{ query: { enabled: !!courtId, retry: false, refetchOnMount: 'always' } }
	)

	const [busy, setBusy] = useState(false)

	return (
		<DialogContent
			className="sm:max-w-2xl max-h-[90dvh] overflow-y-auto"
			showCloseButton={!busy}
			onEscapeKeyDown={(event) => {
				if (busy) event.preventDefault()
			}}
			onPointerDownOutside={(event) => {
				if (busy) event.preventDefault()
			}}
		>
			<DialogHeader>
				<DialogTitle>{courtId ? 'Manage court' : 'New court'}</DialogTitle>
				<DialogDescription>
					Add the details, photos and availability customers need to book your court.
				</DialogDescription>
			</DialogHeader>
			{!isOwner ? (
				<QueryFeedback message="Only the owner can manage courts." />
			) : courtId && (query.isPending || (!query.isFetchedAfterMount && !query.isError)) ? (
				<QueryFeedback loading />
			) : courtId && query.isError ? (
				<QueryFeedback message="Could not load this court." onRetry={() => void query.refetch()} />
			) : (
				<CourtManagementForm
					key={courtId ?? 'new'}
					court={query.data?.court}
					onClose={onClose}
					onBusy={setBusy}
				/>
			)}
		</DialogContent>
	)
}
