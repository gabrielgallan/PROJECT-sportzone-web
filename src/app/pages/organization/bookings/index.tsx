import { useOrganization } from '@/app/layouts/organization/organization-context'
import { PageTitle } from '@/components/page-title'
import TextFlip from '@/components/text-flip'
import { BookingsTable } from './components/bookings-table'
import { BookingsTableFilters } from './components/bookings-table-filters'

export function OrganizationBookingsPage() {
	const { organization } = useOrganization()

	return (
		<>
			<PageTitle title={`Bookings • ${organization.name}`} />
			<main className="space-y-6 p-6">
				<header>
					<TextFlip title="Booking registers from" words={[organization.name]} />
				</header>

				<div className="space-y-6">
					<BookingsTableFilters />

					<BookingsTable />
				</div>
			</main>
		</>
	)
}
