import { createContext, useContext } from 'react'
import type { GetApiOrganizations200 } from '@/api/generated'

export type Organization = GetApiOrganizations200['data'][number]
export const OrganizationContext = createContext<Organization | null>(null)

export function useOrganization() {
	const organization = useContext(OrganizationContext)
	if (!organization) throw new Error('Organization layout is required')
	return { organization, isOwner: organization.role === 'OWNER' }
}
