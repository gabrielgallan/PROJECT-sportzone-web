import L from 'leaflet'
import { useSyncExternalStore } from 'react'
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet'
import { useTheme } from '@/components/theme-provider'

import 'leaflet/dist/leaflet.css'
import type { GetApiCourtsCourtid200 } from '@/api/generated'

const courtLocationIcon = L.divIcon({
	className: 'custom-court-marker',
	html: `
		<div class="court-marker-wrapper">
			<div class="court-marker-pulse"></div>
			<div class="court-marker-dot"></div>
		</div>
	`,
	iconSize: [24, 24],
	iconAnchor: [12, 12],
})

interface CourtLocationMarkerProps {
	position: { lng: number; lat: number }
	name: string
	address: string
}

function CourtLocationMarker({ position, name, address }: CourtLocationMarkerProps) {
	return (
		<Marker position={position} icon={courtLocationIcon}>
			<Popup>
				<div>
					<h1 className="text-base font-semibold m-0 p-0">{name}</h1>
					<p className="text-muted-foreground">{address}</p>
				</div>
			</Popup>
		</Marker>
	)
}

interface CourtLocationMapProps {
	court: GetApiCourtsCourtid200['court']
}

function subscribeToSystemTheme(onChange: () => void) {
	const query = window.matchMedia('(prefers-color-scheme: dark)')
	query.addEventListener('change', onChange)
	return () => query.removeEventListener('change', onChange)
}

function getSystemIsDark() {
	return window.matchMedia('(prefers-color-scheme: dark)').matches
}

export function CourtLocationMap({ court }: CourtLocationMapProps) {
	const { theme } = useTheme()
	const systemIsDark = useSyncExternalStore(subscribeToSystemTheme, getSystemIsDark)
	const isDark = theme === 'dark' || (theme === 'system' && systemIsDark)
	const style = isDark ? 'alidade_smooth_dark' : 'alidade_smooth'
	const position = { lng: court.longitude, lat: court.latitude }

	return (
		<MapContainer
			center={position}
			zoom={15}
			scrollWheelZoom={false}
			className="h-full w-full rounded-xl"
		>
			<TileLayer
				url={`https://tiles.stadiamaps.com/tiles/${style}/{z}/{x}/{y}{r}.png`}
				attribution='&copy; <a href="https://stadiamaps.com/attribution/">Stadia Maps</a> &copy; <a href="https://openmaptiles.org/">OpenMapTiles</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
				maxZoom={20}
			/>

			<CourtLocationMarker address={court.address} name={court.name} position={position} />
		</MapContainer>
	)
}
