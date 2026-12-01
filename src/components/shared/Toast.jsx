import { useToastStore } from '../../store/toastStore'

export default function Toast() {
  const message = useToastStore((s) => s.message)
  if (!message) return null

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-ink text-white text-sm font-bold px-5 py-3 z-50">
      {message}
    </div>
  )
}
