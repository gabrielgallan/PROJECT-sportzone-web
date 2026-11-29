import { useTheme } from '@/components/theme-provider'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
	Field,
	FieldContent,
	FieldDescription,
	FieldGroup,
	FieldLabel,
} from '@/components/ui/field'
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { TabsContent } from '@/components/ui/tabs'

export function PreferencesSettingsTab() {
	const { theme, setTheme } = useTheme()
	return (
		<TabsContent value="preferences">
			<Card>
				<CardHeader>
					<CardTitle>My preferences</CardTitle>
					<CardDescription>Manage your general account settings and preferences.</CardDescription>
				</CardHeader>
				<CardContent className="flex flex-col gap-6">
					{/* Appearance */}
					<div className="flex flex-col gap-3">
						<p className="text-sm font-medium">Appearance</p>
						<FieldGroup>
							<Field orientation="horizontal">
								<FieldContent>
									<FieldLabel>Theme</FieldLabel>
									<FieldDescription>
										Choose light, dark or system. Applied immediately and saved on this device.
									</FieldDescription>
								</FieldContent>
								<Select
									value={theme}
									onValueChange={(value) => {
										if (value === 'light' || value === 'dark' || value === 'system') setTheme(value)
									}}
								>
									<SelectTrigger className="w-36">
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="light">Light</SelectItem>
										<SelectItem value="dark">Dark</SelectItem>
										<SelectItem value="system">System</SelectItem>
									</SelectContent>
								</Select>
							</Field>
						</FieldGroup>
					</div>

					<Separator />

					<div className="flex flex-col gap-3">
						<p className="text-sm font-medium">Language & Region</p>
						<FieldGroup>
							<Field orientation="horizontal">
								<FieldContent>
									<FieldLabel>Language</FieldLabel>
									<FieldDescription>
										The interface is available in English. Other languages are unavailable.
									</FieldDescription>
								</FieldContent>
								<Select defaultValue="en" disabled>
									<SelectTrigger className="w-36">
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="en">English</SelectItem>
										<SelectItem value="pt-BR">Português (BR)</SelectItem>
										<SelectItem value="es">Español</SelectItem>
									</SelectContent>
								</Select>
							</Field>
						</FieldGroup>
					</div>

					<Separator />

					<div className="flex flex-col gap-3">
						<p className="text-sm font-medium">Security</p>
						<FieldGroup>
							<Field orientation="horizontal">
								<FieldContent>
									<FieldLabel htmlFor="switch-2fa">Two-factor authentication</FieldLabel>
									<FieldDescription>
										Two-factor authentication is currently unavailable.
									</FieldDescription>
								</FieldContent>
								<Switch id="switch-2fa" disabled />
							</Field>

							<Field orientation="horizontal">
								<FieldContent>
									<FieldLabel htmlFor="switch-login-alerts">Login alerts</FieldLabel>
									<FieldDescription>
										Login alert preferences are currently unavailable.
									</FieldDescription>
								</FieldContent>
								<Switch id="switch-login-alerts" disabled />
							</Field>
						</FieldGroup>
					</div>
				</CardContent>
			</Card>
		</TabsContent>
	)
}
