import { faBorderAll } from '@fortawesome/free-solid-svg-icons'
import { categoryMeta } from '../utils/categories'
import Icon from './Icon'

export default function CategoryChips({ categories, value, onChange }) {
  return (
    <div className="chips">
      <button className={`chip ${!value ? 'active' : ''}`} onClick={() => onChange('')}><Icon icon={faBorderAll} />All</button>
      {categories.map((c) => (
        <button key={c} className={`chip ${value === c ? 'active' : ''}`} onClick={() => onChange(c)}>
          <Icon icon={categoryMeta(c).icon} />{c}
        </button>
      ))}
    </div>
  )
}
