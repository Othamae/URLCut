'use client'

import { useFormStatus } from 'react-dom'
import { Button } from './ui/button'

const FormButton = ({ text }: { text: string }) => {
	const { pending } = useFormStatus()

	return (
		<Button
			type="submit"
			size="lg"
			disabled={pending}
			className="bg-pink-600 text-white hover:bg-pink-600/75 transition text-xl"
		>
			{pending ? 'Working...' : text}
		</Button>
	)
}

export default FormButton
