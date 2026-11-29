import { zodResolver } from '@hookform/resolvers/zod'
import { Search, X } from 'lucide-react'
import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { useSearchParams } from 'react-router-dom'
import z from 'zod'
import { Button } from '@/components/ui/button'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@/components/ui/select'

const courtsFilterFormSchema = z.object({
	name: z.string(),
	status: z.string(),
})

type CourtsFilterFormType = z.infer<typeof courtsFilterFormSchema>

export function CourtsPageFilters() {
	const [searchParams, setSearchParams] = useSearchParams()

	const { register, handleSubmit, control, reset } = useForm<CourtsFilterFormType>({
		resolver: zodResolver(courtsFilterFormSchema),
		defaultValues: {
			name: searchParams.get('name') ?? '',
			status: searchParams.get('status') ?? 'all',
		},
	})

	useEffect(() => {
		reset({ name: searchParams.get('name') ?? '', status: searchParams.get('status') ?? 'all' })
	}, [searchParams, reset])
	function handleFilterCourts(data: CourtsFilterFormType) {
		setSearchParams((url) => {
			if (data.name.trim()) url.set('name', data.name.trim())
			else url.delete('name')
			url.delete('page')

			if (data.status === 'all') url.delete('status')
			else url.set('status', data.status)

			return url
		})
	}

	function handleClearFilters() {
		setSearchParams((url) => {
			url.delete('name')
			url.delete('page')
			url.delete('status')

			return url
		})

		reset()
	}

	return (
		<form onSubmit={handleSubmit(handleFilterCourts)}>
			<div className="flex flex-wrap gap-2">
				<InputGroup>
					<InputGroupInput {...register('name')} placeholder="Court name..." />
					<InputGroupAddon>
						<Search />
					</InputGroupAddon>
				</InputGroup>

				<Controller
					control={control}
					name="status"
					render={({ field }) => (
						<Select onValueChange={field.onChange} value={field.value}>
							<SelectTrigger>
								<SelectValue placeholder="Status" />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="all">All statuses</SelectItem>
								<SelectItem value="ONLINE">Online</SelectItem>
								<SelectItem value="PAUSED">Paused</SelectItem>
								<SelectItem value="PENDING">Pending confirmation</SelectItem>
								<SelectItem value="IN_MAINTENANCE">Maintenance</SelectItem>
							</SelectContent>
						</Select>
					)}
				/>

				<Button variant="secondary" type="submit">
					Search
				</Button>

				<Button variant="ghost" type="button" onClick={handleClearFilters}>
					<X className="size-4" />
					Clean filters
				</Button>
			</div>
		</form>
	)
}
