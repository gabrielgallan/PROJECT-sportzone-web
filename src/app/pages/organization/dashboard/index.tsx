import { useQuery } from '@tanstack/react-query'

import { useEffect } from 'react'

import { Link, useSearchParams } from 'react-router-dom'

import { z } from 'zod'

import {
	getApiOrganizationsOrganizationslugCourts,
	getApiOrganizationsOrganizationslugCourtsQueryKey,
	useGetApiOrganizationsOrganizationslugSummary,
} from '@/api/generated'

import { useOrganization } from '@/app/layouts/organization/organization-context'

import { PageTitle } from '@/components/page-title'

import { QueryFeedback } from '@/components/query-feedback'

import { Button } from '@/components/ui/button'

import { BookingsAmountCard } from './components/bookings-amount-card'

import { BookingsOverviewChart } from './components/bookings-overview-chart'

import { DashboardFilters } from './components/dashboard-filters'

export function DashboardPage() {
	const { organization, isOwner } = useOrganization()

	const [params, setParams] = useSearchParams()

	const parsed = z.enum(['today', '7_days', '30_days']).safeParse(params.get('period'))

	const period = parsed.success ? parsed.data : '30_days'

	const courtId = params.get('court') || undefined

	const courts = useQuery({
		queryKey: [...getApiOrganizationsOrganizationslugCourtsQueryKey(organization.slug), 'all'],
		queryFn: async ({ signal }) => {
			const first = await getApiOrganizationsOrganizationslugCourts(
				organization.slug,
				{ page: '1', limit: '100' },
				{ signal }
			)

			const rows = [...first.data]

			for (let page = 2; rows.length < first.meta.total; page++) {
				const next = await getApiOrganizationsOrganizationslugCourts(
					organization.slug,
					{ page: String(page), limit: '100' },
					{ signal }
				)

				if (!next.data.length) break

				rows.push(...next.data)
			}

			return rows
		},
		retry: false,
	})

	const validCourt = !courtId || courts.data?.some((court) => court.courtId === courtId)

	const summary = useGetApiOrganizationsOrganizationslugSummary(
		organization.slug,
		{ period, courtId },
		{ query: { enabled: courts.isSuccess && !!validCourt, retry: false } }
	)

	useEffect(() => {
		if ((params.has('period') && !parsed.success) || (courts.isSuccess && !validCourt))
			setParams(
				(url) => {
					if (!parsed.success) url.delete('period')
					if (!validCourt) url.delete('court')
					return url
				},
				{ replace: true }
			)
	}, [params, setParams, parsed.success, courts.isSuccess, validCourt])

	const counts = summary.data?.bookingsByStatus

	const total = counts ? Object.values(counts).reduce((sum, count) => sum + count, 0) : 0

	return (
		<>
			<PageTitle title={`Dashboard • ${organization.name}`} />
			<main className="flex flex-col gap-6 p-4 md:p-6">
				{courts.isPending ? (
					<QueryFeedback loading />
				) : courts.isError ? (
					<QueryFeedback
						message="Could not load dashboard courts."
						onRetry={() => void courts.refetch()}
					/>
				) : (
					<>
						<DashboardFilters
							courts={courts.data.map((court) => ({ id: court.courtId, name: court.name }))}
						/>
						{!courts.data.length ? (
							<QueryFeedback message="This organization has no courts yet.">
								<Button asChild>
									<Link
										to={`/organizations/${organization.slug}/courts${isOwner ? '?new=true' : ''}`}
									>
										{isOwner ? 'Register first court' : 'View courts'}
									</Link>
								</Button>
							</QueryFeedback>
						) : summary.isPending ? (
							<QueryFeedback loading />
						) : summary.isError ? (
							<QueryFeedback
								message="Could not load dashboard summary."
								onRetry={() => void summary.refetch()}
							/>
						) : (
							counts && (
								<>
									<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
										<BookingsAmountCard amount={total} />
										<BookingsAmountCard title="Confirmed bookings" amount={counts.CONFIRMED} />
										<BookingsAmountCard title="Completed bookings" amount={counts.COMPLETED} />
										<BookingsAmountCard title="Canceled bookings" amount={counts.CANCELLED} />
									</div>
									{!total && (
										<p className="text-sm text-muted-foreground">
											No bookings scheduled in this period.
										</p>
									)}
									{!!counts.PENDING && (
										<p className="text-sm text-muted-foreground">
											Total includes {counts.PENDING} legacy pending booking(s).
										</p>
									)}
									<BookingsOverviewChart
										data={summary.data.bookingsSeries.map((item) => ({
											label: `${item.date.slice(5, 7)}/${item.date.slice(8)}`,
											bookings: item.count,
										}))}
									/>
								</>
							)
						)}
					</>
				)}
			</main>
		</>
	)
}
