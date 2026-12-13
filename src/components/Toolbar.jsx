export default function Toolbar({ search, setSearch, tags, selectedTags, setSelectedTags, count, onUndo, onRedo, onAdd, onSeed }) {
  const toggleTag = (tag) => setSelectedTags((current) => current.includes(tag) ? current.filter((item) => item !== tag) : [...current, tag])
  return (
    <section className="panel flex flex-wrap items-center gap-3 p-3" aria-label="Trip toolbar">
      <label className="flex min-w-64 flex-1 items-center gap-2">
        <span className="muted text-sm font-bold">Search</span>
        <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search title or notes" className="min-w-0 flex-1 rounded-lg border px-3 py-2" />
      </label>
      <div className="flex flex-wrap gap-1" aria-label="Category filters">
        {tags.map((tag) => (
          <button key={tag} type="button" aria-pressed={selectedTags.includes(tag)} onClick={() => toggleTag(tag)} className={`rounded-full px-3 py-1 text-xs font-bold ${selectedTags.includes(tag) ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-700'}`}>{tag}</button>
        ))}
      </div>
      <span className="muted text-sm" aria-live="polite">{count} activities</span>
      <button type="button" onClick={onUndo} className="btn btn-secondary" title="Undo (Ctrl/Cmd+Z)">Undo</button>
      <button type="button" onClick={onRedo} className="btn btn-secondary" title="Redo (Ctrl/Cmd+Y)">Redo</button>
      <button type="button" onClick={onAdd} className="btn btn-primary">+ Activity</button>
      <button type="button" onClick={onSeed} className="text-xs font-bold text-slate-600">Seed 500+</button>
    </section>
  )
}
