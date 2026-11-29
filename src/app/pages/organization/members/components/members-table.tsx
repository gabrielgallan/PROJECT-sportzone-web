import { useQueryClient } from '@tanstack/react-query'

import { useEffect } from 'react'

import { useSearchParams } from 'react-router-dom'

import { toast } from 'sonner'

import {
	type GetApiOrganizationsOrganizationslugMembers200,
	useDeleteApiOrganizationsOrganizationslugMembersMemberid,
	useGetApiOrganizationsOrganizationslugMembers,
	usePatchApiOrganizationsOrganizationslugMembersMemberidRole,
	usePostApiOrganizationsOrganizationslugMembersMemberidTransferOwnership,
} from '@/api/generated'

import { useOrganization } from '@/app/layouts/organization/organization-context'

import { ConfirmationDialog } from '@/components/confirmation-dialog'

import { Pagination } from '@/components/pagination'

import { QueryFeedback } from '@/components/query-feedback'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

import { Button } from '@/components/ui/button'

import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from '@/components/ui/table'

import { formatBookingDate, parsePage } from '@/lib/booking'

import { invalidateOrganizationQueries } from '@/lib/react-query'

type Member = GetApiOrganizationsOrganizationslugMembers200['data'][number]

function MemberRow({ member }: { member: Member }) {
	const { organization } = useOrganization()

	const client = useQueryClient()

	const remove = useDeleteApiOrganizationsOrganizationslugMembersMemberid()

	const transfer = usePostApiOrganizationsOrganizationslugMembersMemberidTransferOwnership()

	const role = usePatchApiOrganizationsOrganizationslugMembersMemberidRole()

	const busy = remove.isPending || transfer.isPending || role.isPending

	async function act(action: 'remove' | 'transfer' | 'role') {
		const params = { organizationSlug: organization.slug, memberId: member.membership.id }

		try {
			if (action === 'role') await role.mutateAsync({ ...params, data: { role: 'MEMBER' } })
			else await (action === 'remove' ? remove : transfer).mutateAsync(params)

			toast.success(
				action === 'transfer'
					? 'Ownership transferred'
					: action === 'role'
						? 'Member role updated'
						: 'Member removed'
			)
		} finally {
			await invalidateOrganizationQueries(client, organization.slug)
		}
	}

	const owner = member.membership.role === 'OWNER'

	return (
		<TableRow>
			<TableCell>
				<Avatar>
					<AvatarImage src={member.user.avatarUrl ?? undefined} />
					<AvatarFallback>
						{(member.user.name || member.user.email).slice(0, 2).toUpperCase()}
					</AvatarFallback>
				</Avatar>
			</TableCell>
			<TableCell>{member.user.name || '—'}</TableCell>
			<TableCell>{member.user.email}</TableCell>
			<TableCell>{member.membership.role}</TableCell>
			<TableCell>{formatBookingDate(member.membership.createdAt, 'DD MMM YYYY')}</TableCell>
			<TableCell>
				<div className="flex gap-2">
					{member.membership.role === 'BILLING' && (
						<ConfirmationDialog
							title="Change to Member?"
							description={`Convert the legacy Billing role for ${member.user.email} to Member.`}
							onConfirm={() => act('role')}
						>
							<Button variant="outline" size="sm" disabled={busy}>
								Change to Member
							</Button>
						</ConfirmationDialog>
					)}
					{!owner && (
						<>
							<ConfirmationDialog
								title="Transfer ownership?"
								description={`${member.user.email} will become the owner. You will lose management access.`}
								onConfirm={() => act('transfer')}
							>
								<Button variant="outline" size="sm" disabled={busy}>
									Transfer ownership
								</Button>
							</ConfirmationDialog>
							<ConfirmationDialog
								title="Remove member?"
								description={`${member.user.email} will lose access to this organization.`}
								destructive
								onConfirm={() => act('remove')}
							>
								<Button variant="ghost" size="sm" disabled={busy}>
									Remove
								</Button>
							</ConfirmationDialog>
						</>
					)}
				</div>
			</TableCell>
		</TableRow>
	)
}

export function MembersTable() {
	const { organization, isOwner } = useOrganization()

	const [params, setParams] = useSearchParams()

	const page = parsePage(params.get('page'))

	const query = useGetApiOrganizationsOrganizationslugMembers(
		organization.slug,
		{
			page: String(page),
			limit: '10',
			name: params.get('name') || undefined,
			email: params.get('email') || undefined,
		},
		{ query: { enabled: isOwner, retry: false } }
	)

	useEffect(() => {
		if (
			(params.has('page') && params.get('page') !== String(page)) ||
			(query.data && page > Math.max(1, Math.ceil(query.data.meta.total / 10)))
		)
			setParams(
				(url) => {
					url.delete('page')
					return url
				},
				{ replace: true }
			)
	}, [params, setParams, page, query.data])

	if (!isOwner) return <QueryFeedback message="Only the owner can view and manage members." />

	if (query.isPending) return <QueryFeedback loading />

	if (query.isError)
		return <QueryFeedback message="Could not load members." onRetry={() => void query.refetch()} />

	return (
		<>
			{!query.data?.data.length ? (
				<QueryFeedback message="No members found for these filters." />
			) : (
				<div className="overflow-hidden rounded-sm border">
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead />
								<TableHead>Name</TableHead>
								<TableHead>E-mail</TableHead>
								<TableHead>Role</TableHead>
								<TableHead>Member since</TableHead>
								<TableHead>Actions</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{query.data.data.map((member) => (
								<MemberRow key={member.membership.id} member={member} />
							))}
						</TableBody>
					</Table>
				</div>
			)}
			{query.data && (
				<Pagination
					page={page}
					limit={10}
					total={query.data.meta.total}
					onPageChange={(value) =>
						setParams((url) => {
							url.set('page', String(value))
							return url
						})
					}
				/>
			)}
		</>
	)
}
