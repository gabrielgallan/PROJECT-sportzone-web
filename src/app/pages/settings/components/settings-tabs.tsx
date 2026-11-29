import { Bell, SlidersHorizontal } from 'lucide-react'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { NotificationsSettingsTab } from './notifications-settings-tab'
import { PreferencesSettingsTab } from './preferences-settings-tab'

export function SettingsTabs() {
	return (
		<div>
			<Tabs defaultValue="preferences" className="w-full flex flex-col">
				<TabsList variant="default">
					<TabsTrigger value="preferences">
						<SlidersHorizontal />
						Preferences
					</TabsTrigger>

					<TabsTrigger value="notification">
						<Bell /> Notifications
					</TabsTrigger>
				</TabsList>

				<PreferencesSettingsTab />

				<NotificationsSettingsTab />
			</Tabs>
		</div>
	)
}
