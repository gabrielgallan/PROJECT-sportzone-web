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
		<form className="min-w-0 w-full lg:flex-1" onSubmit={handleSubmit(handleFilterCourts)}>
			<div className="flex flex-col w-fit gap-2 sm:flex-row sm:flex-wrap lg:flex-nowrap">
				<InputGroup className="sm:w-auto sm:min-w-40 sm:flex-1">
					<InputGroupInput {...register('name')} aria-label="Court name" placeholder="Court name" />
					<InputGroupAddon>
						<Search />
					</InputGroupAddon>
				</InputGroup>

				<Controller
					control={control}
					name="status"
					render={({ field }) => (
						<Select onValueChange={field.onChange} value={field.value}>
							<SelectTrigger aria-label="Court status" className="w-full sm:w-48 sm:shrink-0">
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

				<Button className="shrink-0" variant="secondary" type="submit">
					Search
				</Button>

				<Button className="shrink-0" variant="ghost" type="button" onClick={handleClearFilters}>
					<X className="size-4" />
					Clear filters
				</Button>
			</div>
		</form>
	)
}
