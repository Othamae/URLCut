import { createShortURL, getQRCode } from '@/actions/actions'
import { useState } from 'react'

export const useForm = ({ type }: { type: 'QR' | 'urlCut' }) => {
	const [urlCut, setUrlCut] = useState('')
	const [error, setError] = useState('')

	const onSubmit = async (formData: FormData) => {
		const longURL = ((formData.get('longURL') as string) || '').trim()
		if (!longURL) {
			setUrlCut('')
			setError('Please insert a long URL')
			return
		}

		try {
			if (type === 'urlCut') {
				const result = await createShortURL(longURL)
				if (result.error || !result.data) {
					setUrlCut('')
					setError(result.error || 'Failed to create short URL')
					return
				}
				setUrlCut(result.data)
			}

			if (type === 'QR') {
				const result = await getQRCode(longURL)
				if (result.error || !result.data) {
					setUrlCut('')
					setError(result.error || 'Failed to generate QR code')
					return
				}
				setUrlCut(`data:image/png;base64,${result.data}`)
			}

			setError('')
		} catch {
			setUrlCut('')
			setError('Something went wrong. Please try again.')
		}
	}

	return {
		urlCut,
		error,
		onSubmit,
	}
}
