import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { skillApi } from '../api/skill.api'
import { useAuth } from '../hooks/useAuth'
import { useDebounce } from '../hooks/useDebounce'
import CategoryChips from '../components/CategoryChips'
import SkillCard from '../components/SkillCard'
import StudentCard from '../components/StudentCard'
import Spinner from '../components/Spinner'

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
  const [result, setResult] = useState({ key: '', data: null, failed: false })

  // Update URL params (single source of truth for filters)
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
      .then(({ data }) => active && setResult({ key: requestKey, data, failed: false }))
      .catch((err) => {
        if (!active) return
        toast.error(err.message)
        setResult({ key: requestKey, data: null, failed: true })
      })
    return () => { active = false }
  }, [requestKey, view, type, category, skill, page, q])

  const openSkill = (s) => setFilter({ view: 'students', skill: s.name, category: '' })

  const items = view === 'skills' ? data?.skills : data?.students

  return (
    <div className="container">
      <h1>Skill Marketplace</h1>
      <p className="muted">Hi {user.name.split(' ')[0]}, find students to swap skills with — no money involved.</p>

      <div className="toolbar">
        <input className="search" placeholder="Search skills, students, university…" value={search} onChange={(e) => setSearch(e.target.value)} />
        <div className="segmented">
          <button className={view === 'skills' ? 'active' : ''} onClick={() => setFilter({ view: 'skills', skill: '' })}>Skills</button>
          <button className={view === 'students' ? 'active' : ''} onClick={() => setFilter({ view: 'students' })}>Students</button>
        </div>
        <div className="segmented">
          <button className={type === 'offered' ? 'active' : ''} onClick={() => setFilter({ type: '' })}>Offering</button>
          <button className={type === 'desired' ? 'active' : ''} onClick={() => setFilter({ type: 'desired' })}>Looking for</button>
        </div>
      </div>

      <CategoryChips categories={categories} value={category} onChange={(c) => setFilter({ category: c })} />

      {skill && (
        <p>
          Showing students {type === 'desired' ? 'looking for' : 'offering'} <b>{skill}</b>{' '}
          <button className="link" onClick={() => setFilter({ skill: '', view: 'skills' })}>✕ clear</button>
        </p>
      )}

      {loading ? <Spinner /> : !items?.length ? (
        <div className="empty card">Nothing found. Try another search or category.</div>
      ) : view === 'skills' ? (
        <div className="grid">{items.map((s) => <SkillCard key={s.name} skill={s} onClick={openSkill} />)}</div>
      ) : (
        <>
          <p className="muted">{data.total} student{data.total === 1 ? '' : 's'}</p>
          <div className="grid">{items.map((s) => <StudentCard key={s.id} student={s} />)}</div>
          {data.pages > 1 && (
            <div className="pager">
              <button className="btn btn-outline" disabled={page <= 1} onClick={() => setFilter({ page: page - 1 })}>Prev</button>
              <span>Page {page} of {data.pages}</span>
              <button className="btn btn-outline" disabled={page >= data.pages} onClick={() => setFilter({ page: page + 1 })}>Next</button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
