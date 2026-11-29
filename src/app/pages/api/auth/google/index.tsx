import { Loader2 } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { usePostApiSessionsGoogle } from '@/api/generated'
import { startSession } from '@/lib/session'

export function GoogleCallback() {
	const started = useRef(false)
	const navigate = useNavigate()
	const [searchParams] = useSearchParams()

	const { mutateAsync: authenticateWithGoogle } = usePostApiSessionsGoogle()

	useEffect(() => {
		if (started.current) return
		started.current = true
		const code = searchParams.get('code')

		if (!code || searchParams.has('error')) {
			toast.error('Google authentication was canceled or could not be completed.')
			navigate('/auth/sign-in', { replace: true })
			return
		}

		authenticateWithGoogle({ data: { code } })
			.then(async ({ token }) => {
				await startSession(token)

				navigate('/discover', { replace: true })
			})
			.catch(() => {
				toast.error('Failed to authenticate with Google. Try again in a few minutes.')

				navigate('/auth/sign-in', { replace: true })
			})
	}, [searchParams, authenticateWithGoogle, navigate])

	return (
		<div className="flex h-screen items-center justify-center">
			<Loader2 className="text-muted-foreground size-6 animate-spin" />
		</div>
	)
}
