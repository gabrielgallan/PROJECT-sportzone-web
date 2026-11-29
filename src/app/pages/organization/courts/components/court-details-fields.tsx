import type { FieldErrors, UseFormRegister } from 'react-hook-form'
import { useGetApiSports } from '@/api/generated'
import { QueryFeedback } from '@/components/query-feedback'
import { Checkbox } from '@/components/ui/checkbox'
import {
	Field,
	FieldDescription,
	FieldError,
	FieldGroup,
	FieldLabel,
	FieldLegend,
	FieldSet,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import {
	InputGroup,
	InputGroupAddon,
	InputGroupInput,
	InputGroupText,
} from '@/components/ui/input-group'
import { Textarea } from '@/components/ui/textarea'
import type { CourtFormValues } from './court-management-form'

interface CourtDetailsFieldsProps {
	register: UseFormRegister<CourtFormValues>
	errors: FieldErrors<CourtFormValues>
	disabled: boolean
	sportIds: string[]
	onSportsChange: (ids: string[]) => void
}

export function CourtDetailsFields({
	register,
	errors,
	disabled,
	sportIds,
	onSportsChange,
}: CourtDetailsFieldsProps) {
	const sports = useGetApiSports()
	return (
		<FieldGroup>
			<FieldSet disabled={disabled}>
				<FieldLegend>Court details</FieldLegend>
				<FieldDescription>Give customers a clear picture of your court.</FieldDescription>
				<div className="grid gap-4 sm:grid-cols-[1fr_180px]">
					<Field data-invalid={!!errors.name}>
						<FieldLabel htmlFor="court-name">Name</FieldLabel>
						<Input
							id="court-name"
							placeholder="e.g. Indoor court 01"
							aria-invalid={!!errors.name}
							aria-describedby={errors.name ? 'court-name-error' : undefined}
							{...register('name')}
						/>
						{errors.name && <FieldError id="court-name-error">{errors.name.message}</FieldError>}
					</Field>
					<Field data-invalid={!!errors.price}>
						<FieldLabel htmlFor="court-price">Price per hour</FieldLabel>
						<InputGroup>
							<InputGroupAddon>
								<InputGroupText>$</InputGroupText>
							</InputGroupAddon>
							<InputGroupInput
								id="court-price"
								type="number"
								min="0"
								step="0.01"
								aria-invalid={!!errors.price}
								aria-describedby={errors.price ? 'court-price-error' : undefined}
								{...register('price', { valueAsNumber: true })}
							/>
						</InputGroup>
						{errors.price && <FieldError id="court-price-error">{errors.price.message}</FieldError>}
					</Field>
				</div>
				<Field>
					<FieldLabel htmlFor="court-description">
						Description <span className="font-normal text-muted-foreground">(optional)</span>
					</FieldLabel>
					<Textarea
						id="court-description"
						placeholder="Surface, facilities and anything customers should know…"
						className="min-h-24 resize-y"
						{...register('description')}
					/>
				</Field>
			</FieldSet>
			<FieldSet disabled={disabled}>
				<FieldLegend>Location</FieldLegend>
				<Field data-invalid={!!errors.address}>
					<FieldLabel htmlFor="court-address">Address</FieldLabel>
					<Input
						id="court-address"
						placeholder="Street, number, neighborhood and city"
						aria-invalid={!!errors.address}
						aria-describedby={errors.address ? 'court-address-error' : undefined}
						{...register('address')}
					/>
					{errors.address && (
						<FieldError id="court-address-error">{errors.address.message}</FieldError>
					)}
				</Field>
				<div className="grid grid-cols-2 gap-4">
					<Field data-invalid={!!errors.latitude}>
						<FieldLabel htmlFor="court-latitude">Latitude</FieldLabel>
						<Input
							id="court-latitude"
							type="number"
							step="any"
							placeholder="-23.5505"
							aria-invalid={!!errors.latitude}
							aria-describedby={errors.latitude ? 'court-latitude-error' : 'court-coordinates-help'}
							{...register('latitude', { valueAsNumber: true })}
						/>
						{errors.latitude && (
							<FieldError id="court-latitude-error">{errors.latitude.message}</FieldError>
						)}
					</Field>
					<Field data-invalid={!!errors.longitude}>
						<FieldLabel htmlFor="court-longitude">Longitude</FieldLabel>
						<Input
							id="court-longitude"
							type="number"
							step="any"
							placeholder="-46.6333"
							aria-invalid={!!errors.longitude}
							aria-describedby={
								errors.longitude ? 'court-longitude-error' : 'court-coordinates-help'
							}
							{...register('longitude', { valueAsNumber: true })}
						/>
						{errors.longitude && (
							<FieldError id="court-longitude-error">{errors.longitude.message}</FieldError>
						)}
					</Field>
				</div>
				<FieldDescription id="court-coordinates-help">
					Copy the coordinates from your map so customers can find the court.
				</FieldDescription>
			</FieldSet>
			<FieldSet disabled={disabled}>
				<FieldLegend>Sports</FieldLegend>
				<FieldDescription>
					Select the sports offered at this court.{' '}
					{sportIds.length > 0 && `${sportIds.length} selected.`}
				</FieldDescription>
				{sports.isPending ? (
					<QueryFeedback loading />
				) : sports.isError ? (
					<QueryFeedback
						message="Could not load sports. Existing selections are preserved."
						onRetry={() => void sports.refetch()}
					/>
				) : (
					<div className="grid grid-cols-2 gap-3">
						{sports.data?.sports.map((sport) => (
							<Field
								key={sport.id}
								orientation="horizontal"
								className="rounded-lg border border-input px-3 py-2.5 has-data-[state=checked]:border-primary/40 has-data-[state=checked]:bg-primary/5"
							>
								<Checkbox
									id={`court-sport-${sport.id}`}
									disabled={disabled}
									checked={sportIds.includes(sport.id)}
									onCheckedChange={(checked) =>
										onSportsChange(
											checked === true
												? [...sportIds, sport.id]
												: sportIds.filter((id) => id !== sport.id)
										)
									}
								/>
								<FieldLabel
									htmlFor={`court-sport-${sport.id}`}
									className="flex-1 cursor-pointer py-0.5"
								>
									{sport.name}
								</FieldLabel>
							</Field>
						))}
					</div>
				)}
			</FieldSet>
		</FieldGroup>
	)
}
