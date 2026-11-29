import { zodResolver } from '@hookform/resolvers/zod'

import { useEffect } from 'react'

import { useForm } from 'react-hook-form'

import { useSearchParams } from 'react-router-dom'

import { z } from 'zod'

import { Button } from '@/components/ui/button'

import { Input } from '@/components/ui/input'

const schema = z.object({ name: z.string(), email: z.string() })

export function MembersTableFilters() {
	const [params, setParams] = useSearchParams()

	const { register, handleSubmit, reset } = useForm<z.infer<typeof schema>>({
		resolver: zodResolver(schema),
	})

	useEffect(() => {
		reset({ name: params.get('name') ?? '', email: params.get('email') ?? '' })
	}, [params, reset])

	return (
		<form
			className="flex flex-wrap gap-2"
			onSubmit={handleSubmit((data) =>
				setParams((url) => {
					url.delete('page')
					url.delete('role')
					for (const key of ['name', 'email'] as const) {
						if (data[key].trim()) url.set(key, data[key].trim())
						else url.delete(key)
					}
					return url
				})
			)}
		>
			<Input
				className="w-full sm:w-40"
				aria-label="Member name"
				placeholder="Name…"
				{...register('name')}
			/>
			<Input
				className="w-full sm:w-48"
				aria-label="Member email"
				placeholder="E-mail…"
				{...register('email')}
			/>
			<Button type="submit" variant="secondary">
				Search
			</Button>
			<Button type="button" variant="ghost" onClick={() => setParams({})}>
				Clear filters
			</Button>
		</form>
	)
}
