import { useEffect, useRef, useState } from 'react'

export default function InlineEditor({ value, onSave, onCancel, label }) {
  const [draft, setDraft] = useState(value)
  const inputRef = useRef(null)
  useEffect(() => inputRef.current?.select(), [])
  const submit = (event) => {
    event.preventDefault()
    if (draft.trim()) onSave(draft.trim())
  }
  return (
    <form onSubmit={submit} className="flex gap-2">
      <input
        ref={inputRef}
        aria-label={label}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={(event) => { if (event.key === 'Escape') onCancel() }}
        className="min-w-0 flex-1 rounded-lg border px-2 py-1"
      />
      <button type="submit" className="btn btn-primary px-2">Save</button>
      <button type="button" onClick={onCancel} className="btn btn-secondary px-2">Cancel</button>
    </form>
  )
}
