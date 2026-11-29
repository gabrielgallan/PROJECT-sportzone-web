import { useEffect, useState } from 'react'

export function useBeforeDate(value: string) {
	const deadline = new Date(value).getTime()
	const [now, setNow] = useState(Date.now)
	useEffect(() => {
		let timer: number | undefined
		const update = () => {
			window.clearTimeout(timer)
			setNow(Date.now())
			if (deadline > Date.now())
				timer = window.setTimeout(update, Math.min(deadline - Date.now() + 1, 2147483647))
		}
		update()
		window.addEventListener('focus', update)
		return () => {
			window.clearTimeout(timer)
			window.removeEventListener('focus', update)
		}
	}, [deadline])
	return Number.isFinite(deadline) && now < deadline
}
