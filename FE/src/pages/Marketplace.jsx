import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  faBookOpenReader, faChalkboardUser, faLayerGroup, faMagnifyingGlass, faPeopleArrows, faUsers, faXmark, faMagnifyingGlassMinus,
} from '@fortawesome/free-solid-svg-icons'
import { skillApi } from '../api/skill.api'
import { useAuth } from '../hooks/useAuth'
import { useDebounce } from '../hooks/useDebounce'
import CategoryChips from '../components/CategoryChips'
import EmptyState from '../components/EmptyState'
import Icon from '../components/Icon'
import SkillCard from '../components/SkillCard'
import Spinner from '../components/Spinner'
import StudentCard from '../components/StudentCard'

export default function Marketplace() {
  const { user } = useAuth()
  const [params, setParams] = useSearchParams()
  const view = params.get('view') || 'skills' // skills | students
  const type = params.get('type') || 'offered' // offered | desired
  const category = params.get('category') || ''
  const skill = params.get('skill') || ''
  const page = Number(params.get('page') || 1)

  const [search, setSearch] = useState('')
  const q = useDebounce(search)

  const [categories, setCategories] = useState([])
  const [result, setResult] = useState({ key: '', data: null })

  // URL params are the single source of truth for filters
  const setFilter = (changes) =>
    setParams((prev) => {
      const next = new URLSearchParams(prev)
      Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)))
      if (!('page' in changes)) next.delete('page')
      return next
    }, { replace: true })

  useEffect(() => {
    skillApi.categories().then(({ data }) => setCategories(data.categories)).catch(() => {})
  }, [])

  const requestKey = JSON.stringify([view, type, category, skill, page, q])
  const loading = result.key !== requestKey
  const data = result.data

  useEffect(() => {
    let active = true
    const query = { q: q || undefined, category: category || undefined, type }
    const request = view === 'skills'
      ? skillApi.listSkills(query)
      : skillApi.listStudents({ ...query, skill: skill || undefined, page })
    request
      .then(({ data }) => active && setResult({ key: requestKey, data }))
      .catch((err) => {
        if (!active) return
        toast.error(err.message)
        setResult({ key: requestKey, data: null })
      })
    return () => { active = false }
  }, [requestKey, view, type, category, skill, page, q])

  const openSkill = (s) => setFilter({ view: 'students', skill: s.name, category: '' })
  const items = view === 'skills' ? data?.skills : data?.students
  const nothingYet = !q && !category && !skill

  return (
    <div className="container">
      <section className="hero">
        <div>
          <h1>Hi {user.name.split(' ')[0]}, what would you like to learn today?</h1>
          <p>Browse what other students can teach, or let us find people who want what you know.</p>
        </div>
        <Link to="/matches" className="btn btn-light"><Icon icon={faPeopleArrows} />See my matches</Link>
      </section>

      <div className="toolbar">
        <label className="search-box">
          <Icon icon={faMagnifyingGlass} />
          <input placeholder="Search skills, students or university" value={search} onChange={(e) => setSearch(e.target.value)} />
        </label>
        <div className="segmented" role="group" aria-label="View">
          <button className={view === 'skills' ? 'active' : ''} onClick={() => setFilter({ view: 'skills', skill: '' })}><Icon icon={faLayerGroup} />Skills</button>
          <button className={view === 'students' ? 'active' : ''} onClick={() => setFilter({ view: 'students' })}><Icon icon={faUsers} />Students</button>
        </div>
        <div className="segmented" role="group" aria-label="Type">
          <button className={type === 'offered' ? 'active' : ''} onClick={() => setFilter({ type: '' })}><Icon icon={faChalkboardUser} />Teaching</button>
          <button className={type === 'desired' ? 'active' : ''} onClick={() => setFilter({ type: 'desired' })}><Icon icon={faBookOpenReader} />Looking for</button>
        </div>
      </div>

      <CategoryChips categories={categories} value={category} onChange={(c) => setFilter({ category: c })} />

      {skill && (
        <div className="filter-note">
          <span>Showing students {type === 'desired' ? 'looking for' : 'teaching'} <b>{skill}</b></span>
          <button className="link" onClick={() => setFilter({ skill: '', view: 'skills' })}><Icon icon={faXmark} /> Clear</button>
        </div>
      )}

      {loading ? <Spinner /> : !items?.length ? (
        <EmptyState
          icon={faMagnifyingGlassMinus}
          title={nothingYet ? 'No skills here yet' : 'Nothing matches your search'}
          action={nothingYet && <Link to="/profile" className="btn btn-sm">Add your skills</Link>}
        >
          {nothingYet ? 'As students add the skills they can teach, they will show up here.' : 'Try a different word or pick another category.'}
        </EmptyState>
      ) : view === 'skills' ? (
        <div className="grid">{items.map((s) => <SkillCard key={s.id} skill={s} onClick={openSkill} />)}</div>
      ) : (
        <>
          <p className="muted">{data.total} student{data.total === 1 ? '' : 's'} found</p>
          <div className="grid">{items.map((s) => <StudentCard key={s.id} student={s} />)}</div>
          {data.pages > 1 && (
            <div className="pager">
              <button className="btn btn-sm btn-outline" disabled={page <= 1} onClick={() => setFilter({ page: page - 1 })}>Previous</button>
              <span>Page {page} of {data.pages}</span>
              <button className="btn btn-sm btn-outline" disabled={page >= data.pages} onClick={() => setFilter({ page: page + 1 })}>Next</button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
