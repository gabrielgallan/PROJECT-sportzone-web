import { zodResolver } from '@hookform/resolvers/zod'
import { LocateIcon, Search, X } from 'lucide-react'
import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import z from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectLabel,
	SelectTrigger,
	SelectValue,
} from '@/components/ui/select'

const filterSchema = z.object({
	name: z.string().optional(),
	address: z.string().optional(),
	sports: z.enum(['all', 'soccer', 'volley', 'basketball', 'football']).optional(),
})

type FilterSchema = z.infer<typeof filterSchema>

export function DiscoverCourtFilters() {
	const [searchParams, setSearchParams] = useSearchParams()

	const { register, handleSubmit, control, reset } = useForm<FilterSchema>({
		resolver: zodResolver(filterSchema),
		defaultValues: {
			name: searchParams.get('name') ?? '',
			address: searchParams.get('address') ?? '',
			sports: (searchParams.get('sports') as FilterSchema['sports']) ?? 'all',
		},
	})

	useEffect(() => {
		const sports = filterSchema.shape.sports.safeParse(searchParams.get('sports') ?? 'all')
		reset({
			name: searchParams.get('name') ?? '',
			address: searchParams.get('address') ?? '',
			sports: sports.success ? sports.data : 'all',
		})
	}, [searchParams, reset])

	function handleFilter(data: FilterSchema) {
		setSearchParams((url) => {
			url.delete('latitude')
			url.delete('longitude')
			if (data.name?.trim()) {
				url.set('name', data.name.trim())
			} else {
				url.delete('name')
			}

			if (data.address?.trim()) {
				url.set('address', data.address.trim())
			} else {
				url.delete('address')
			}

			if (data.sports && data.sports !== 'all') {
				url.set('sports', data.sports)
			} else {
				url.delete('sports')
			}

			url.delete('page')

			return url
		})
	}

	function handleClearFilters() {
		setSearchParams((url) => {
			url.delete('name')
			url.delete('address')
			url.delete('sports')
			url.delete('latitude')
			url.delete('longitude')

			url.delete('page')

			return url
		})

		reset({
			name: '',
			address: '',
			sports: 'all',
		})
	}

	function handleUseCurrentLocation() {
		if (!navigator.geolocation) {
			toast.error('Geolocation is not supported by this browser.')
			return
		}

		navigator.geolocation.getCurrentPosition(
			(position) => {
				const latitude = position.coords.latitude
				const longitude = position.coords.longitude

				setSearchParams((url) => {
					url.delete('name')
					url.delete('address')
					url.delete('sports')

					url.set('latitude', String(latitude))
					url.set('longitude', String(longitude))

					url.delete('page')

					return url
				})
			},
			(error) => {
				switch (error.code) {
					case error.PERMISSION_DENIED:
						toast.error('Location permission denied.')
						break

					case error.POSITION_UNAVAILABLE:
						toast.error('Location unavailable.')
						break

					case error.TIMEOUT:
						toast.error('Location request timed out.')
						break

					default:
						toast.error('Could not get current location.')
				}
			},
			{
				enableHighAccuracy: true,
				timeout: 10000,
				maximumAge: 1000 * 60 * 5,
			}
		)
	}

	return (
		<form onSubmit={handleSubmit(handleFilter)}>
			<div className="flex w-full flex-col gap-3 md:w-fit md:flex-row md:items-center">
				<Label className="hidden md:block">Filters</Label>

				<div className="grid grid-cols-2 gap-2 md:contents">
					<Input placeholder="Court name" type="text" {...register('name')} />

					<Input placeholder="Location" type="text" {...register('address')} />

					<Controller
						control={control}
						name="sports"
						render={({ field }) => (
							<Select value={field.value} onValueChange={field.onChange}>
								<SelectTrigger className="h-9 w-full">
									<SelectValue placeholder="Sport type" />
								</SelectTrigger>

								<SelectContent>
									<SelectGroup>
										<SelectLabel>Sport type</SelectLabel>
										<SelectItem value="all">All</SelectItem>
										<SelectItem value="soccer">Soccer</SelectItem>
										<SelectItem value="volley">Volley</SelectItem>
										<SelectItem value="basketball">Basketball</SelectItem>
										<SelectItem value="football">Football</SelectItem>
									</SelectGroup>
								</SelectContent>
							</Select>
						)}
					/>

					<div className="flex gap-2">
						<Button
							type="submit"
							aria-label="Search courts"
							variant="secondary"
							className="flex-1 md:flex-none"
						>
							<Search className="size-4" />
						</Button>

						<Button
							type="button"
							variant="secondary"
							className="flex-1 md:flex-none"
							aria-label="Use current location"
							onClick={handleUseCurrentLocation}
						>
							<LocateIcon className="size-4" />
						</Button>
					</div>
				</div>

				<Button
					type="button"
					variant="ghost"
					className="ml-auto w-fit"
					onClick={handleClearFilters}
				>
					<X className="mr-2 size-4" />
					<span className="text-sm">Clear filters</span>
				</Button>
			</div>
		</form>
	)
}
