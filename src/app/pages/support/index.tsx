import { PageTitle } from '@/components/page-title'
import { FaqCard } from './components/faq-card'
import { SupportRequestForm } from './components/support-request-form'

export function SupportPage() {
	return (
		<>
			<PageTitle title="Support" />
			<main className="mx-auto grid max-w-250 w-full gap-6 py-6 px-4">
				{/* Header */}
				<header>
					<div className="space-y-1">
						<h1 className="text-xl md:text-2xl font-semibold tracking-tight">How can we help?</h1>
						<span className="text-sm md:text-base text-muted-foreground">
							Find answers about bookings, courts and account access.
						</span>
					</div>
				</header>

				{/* Main grid */}
				<div className="grid gap-6 lg:grid-cols-[1fr_320px]">
					<div className="space-y-4">
						<SupportRequestForm />
					</div>

					{/* Sidebar */}
					<aside className="flex flex-col gap-4">
						<FaqCard />
					</aside>
				</div>
			</main>
		</>
	)
}
