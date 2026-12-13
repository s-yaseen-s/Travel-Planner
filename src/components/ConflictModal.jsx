import { useEffect, useRef } from 'react'

export default function ConflictModal({ conflict, onKeepLocal, onUseServer, onCancel }) {
  const ref = useRef(null)
  useEffect(() => {
    if (!conflict) return
    const previous = document.activeElement
    ref.current?.querySelector('button')?.focus()
    const handleKey = (event) => {
      if (event.key === 'Escape') onCancel()
      if (event.key === 'Tab') {
        const nodes = ref.current?.querySelectorAll('button')
        if (!nodes?.length) return
        if (event.shiftKey && document.activeElement === nodes[0]) { event.preventDefault(); nodes[nodes.length - 1].focus() }
        else if (!event.shiftKey && document.activeElement === nodes[nodes.length - 1]) { event.preventDefault(); nodes[0].focus() }
      }
    }
    document.addEventListener('keydown', handleKey)
    return () => { document.removeEventListener('keydown', handleKey); previous?.focus?.() }
  }, [conflict, onCancel])
  if (!conflict) return null
  const fields = ['title', 'duration', 'cost', 'dayId']
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/55 p-4">
      <div ref={ref} role="dialog" aria-modal="true" aria-labelledby="conflict-title" className="panel w-full max-w-2xl p-6">
        <h2 id="conflict-title" className="text-xl font-bold">Resolve sync conflict</h2>
        <p className="muted mt-1">The server has a different version. Compare the conflicting fields.</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {['Local draft', 'Server version'].map((label, index) => (
            <section key={label} className="card p-4">
              <h3 className="font-bold">{label}</h3>
              {fields.map((field) => {
                const value = (index === 0 ? conflict.local : conflict.server)?.[field] ?? 'Not set'
                const other = (index === 0 ? conflict.server : conflict.local)?.[field] ?? 'Not set'
                return <p key={field} className={`mt-2 text-sm ${String(value) !== String(other) ? 'rounded bg-amber-100 p-2 font-bold text-amber-950' : ''}`}><span className="muted capitalize">{field}: </span>{String(value)}</p>
              })}
            </section>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <button type="button" onClick={onCancel} className="btn btn-secondary">Review later</button>
          <button type="button" onClick={onUseServer} className="btn btn-secondary">Use Server Version</button>
          <button type="button" onClick={onKeepLocal} className="btn btn-primary">Keep My Version</button>
        </div>
      </div>
    </div>
  )
}
