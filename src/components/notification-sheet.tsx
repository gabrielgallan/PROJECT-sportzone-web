import { useQueryClient } from '@tanstack/react-query'
import { formatDistanceToNowStrict } from 'date-fns'
import { CheckCheck, Loader2 } from 'lucide-react'
import { type ReactNode, useEffect, useState } from 'react'
import { toast } from 'sonner'
import {
	type GetApiNotifications200,
	getApiNotificationsQueryKey,
	useGetApiNotifications,
	usePostApiNotificationsReadAll,
} from '@/api/generated'
import { Pagination } from './pagination'
import { QueryFeedback } from './query-feedback'
import { Button } from './ui/button'
import { Card, CardContent } from './ui/card'
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetHeader,
	SheetTitle,
	SheetTrigger,
} from './ui/sheet'

interface NotificationsSheetProps {
	children: ReactNode
}

interface NotificationCardProps {
	notification: GetApiNotifications200['data'][0]
}

function NotificationCard({ notification }: NotificationCardProps) {
	return (
		<Card className="bg-transparent">
			<CardContent>
				<div className="flex flex-col gap-1">
					<div className="flex justify-between">
						<div className="flex items-center gap-2">
							{notification.readAt === null && (
								<span className="h-1.5 w-1.5 rounded-full bg-primary" />
							)}
							<span className="text-sm font-medium">{notification.title}</span>
						</div>

						<div>
							<span className="text-xs text-muted-foreground/45">
								{formatDistanceToNowStrict(notification.createdAt, {
									addSuffix: true,
								})}
							</span>
						</div>
					</div>

					<span className="text-xs text-muted-foreground mt-2">{notification.content}</span>
				</div>
			</CardContent>
		</Card>
	)
}

function NotificationsSheet({ children }: NotificationsSheetProps) {
	const [isSheetOpen, setIsSheetOpen] = useState(false)
	const queryClient = useQueryClient()

	const [page, setPage] = useState(1)
	const query = useGetApiNotifications(
		{ page: String(page), limit: '10' },
		{ query: { enabled: isSheetOpen, retry: false } }
	)
	const { mutateAsync: readAllNotifications, isPending } = usePostApiNotificationsReadAll()
	const unreadNotifications = query.data?.data.filter((item) => item.readAt === null).length ?? 0
	useEffect(() => {
		if (query.data && page > Math.max(1, Math.ceil(query.data.meta.total / 10))) setPage(1)
	}, [query.data, page])

	async function handleMarkAllAsRead() {
		try {
			await readAllNotifications()

			await queryClient.invalidateQueries({
				queryKey: getApiNotificationsQueryKey(),
			})
		} catch {
			toast.error('Failed to mark all as read! Try again later.')
		}
	}

	return (
		<Sheet
			open={isSheetOpen}
			onOpenChange={(open) => {
				if (open) setPage(1)
				setIsSheetOpen(open)
			}}
		>
			<SheetTrigger asChild>{children}</SheetTrigger>
			<SheetContent side="right" className="overflow-auto">
				<SheetHeader>
					<SheetTitle>Notifications</SheetTitle>
					<SheetDescription>
						{query.isSuccess
							? `${unreadNotifications} unread notification(s) on this page.`
							: 'Your account notifications.'}
					</SheetDescription>
				</SheetHeader>
				<div className="flex flex-col px-4 gap-4">
					{query.isPending ? (
						<QueryFeedback loading />
					) : query.isError ? (
						<QueryFeedback
							message="Could not load notifications."
							onRetry={() => void query.refetch()}
						/>
					) : (
						<>
							<Button
								type="button"
								disabled={isPending || !query.data?.meta.total}
								onClick={handleMarkAllAsRead}
								variant="ghost"
								size="sm"
								className="ml-auto text-muted-foreground hover:text-primary"
							>
								{isPending ? (
									<Loader2 className="size-4 animate-spin" />
								) : (
									<>
										<CheckCheck className="size-4" />
										Mark all as read
									</>
								)}
							</Button>
							{!query.data?.data.length ? (
								<p className="text-sm text-muted-foreground">No notifications yet.</p>
							) : (
								query.data.data.map((notification) => (
									<NotificationCard key={notification.id} notification={notification} />
								))
							)}
							{query.data && (
								<Pagination
									page={page}
									limit={10}
									total={query.data.meta.total}
									onPageChange={setPage}
								/>
							)}
						</>
					)}
				</div>
			</SheetContent>
		</Sheet>
	)
}

export { NotificationsSheet }
