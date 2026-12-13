import { useEffect, useRef } from 'react'

export default function ConfirmDialog({ open, title, message, onConfirm, onCancel }) {
  const ref = useRef(null)
  useEffect(() => {
    if (!open) return
    const previous = document.activeElement
    const handleKey = (event) => {
      if (event.key === 'Escape') onCancel()
      if (event.key === 'Tab') {
        const nodes = ref.current?.querySelectorAll('button:not([disabled])')
        if (!nodes?.length) return
        const first = nodes[0]
        const last = nodes[nodes.length - 1]
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
      }
    }
    document.addEventListener('keydown', handleKey)
    ref.current?.querySelector('button')?.focus()
    return () => { document.removeEventListener('keydown', handleKey); previous?.focus?.() }
  }, [open, onCancel])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onCancel() }}>
      <div ref={ref} role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" className="panel w-full max-w-md p-6 shadow-xl">
        <h2 id="confirm-title" className="m-0 text-xl font-bold">{title}</h2>
        <p className="muted mt-2">{message}</p>
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={onCancel} className="btn btn-secondary">Cancel</button>
          <button type="button" onClick={onConfirm} className="btn btn-primary">Confirm</button>
        </div>
      </div>
    </div>
  )
}
