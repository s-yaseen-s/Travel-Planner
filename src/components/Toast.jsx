export default function Toast({ toast, onClose }) {
  if (!toast) return null
  return (
    <div role="status" aria-live="polite" className={`fixed bottom-5 right-5 z-[60] max-w-sm rounded-xl px-4 py-3 text-white shadow-xl ${toast.type === 'error' ? 'bg-red-700' : 'bg-emerald-700'}`}>
      <div className="flex items-center gap-4">
        <span>{toast.message}</span>
        <button type="button" onClick={onClose} aria-label="Dismiss notification" className="text-xl leading-none">×</button>
      </div>
    </div>
  )
}
