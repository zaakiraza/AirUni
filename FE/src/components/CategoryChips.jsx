export default function CategoryChips({ categories, value, onChange }) {
  return (
    <div className="chips" role="tablist">
      {['All', ...categories].map((c) => {
        const active = (c === 'All' && !value) || c === value
        return (
          <button key={c} className={`chip ${active ? 'active' : ''}`} onClick={() => onChange(c === 'All' ? '' : c)}>
            {c}
          </button>
        )
      })}
    </div>
  )
}
