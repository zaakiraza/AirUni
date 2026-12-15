import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { matchApi } from '../api/match.api'
import { useAuth } from '../hooks/useAuth'
import MatchCard from '../components/MatchCard'
import Spinner from '../components/Spinner'

export default function Matches() {
  const { user } = useAuth()
  const [type, setType] = useState('mutual')
  const [result, setResult] = useState({ type: '', matches: null })
  const loading = result.type !== type

  useEffect(() => {
    let active = true
    matchApi
      .list({ type })
      .then(({ data }) => active && setResult({ type, matches: data.matches }))
      .catch((err) => {
        if (!active) return
        toast.error(err.message)
        setResult({ type, matches: [] })
      })
    return () => { active = false }
  }, [type])

  const hasSkills = user.offeredSkills.length && user.desiredSkills.length

  return (
    <div className="container narrow">
      <h1>Recommended for you</h1>
      <p className="muted">
        <b>Mutual</b> = you can teach what they want and they can teach what you want.
      </p>
      <div className="segmented" style={{ display: 'inline-flex', marginBottom: 16 }}>
        <button className={type === 'mutual' ? 'active' : ''} onClick={() => setType('mutual')}>Mutual matches</button>
        <button className={type === 'all' ? 'active' : ''} onClick={() => setType('all')}>Include partial</button>
      </div>

      {!hasSkills && (
        <div className="card notice">
          Add both the skills you <b>offer</b> and the skills you <b>want</b> in <Link to="/profile">your profile</Link> to get better matches.
        </div>
      )}

      {loading ? <Spinner /> : !result.matches.length ? (
        <div className="empty card">
          No {type === 'mutual' ? 'mutual ' : ''}matches yet.{' '}
          {type === 'mutual' ? 'Try “Include partial” or browse the marketplace.' : <Link to="/">Browse the marketplace</Link>}
        </div>
      ) : (
        <div className="stack">{result.matches.map((m) => <MatchCard key={m.student.id} item={m} />)}</div>
      )}
    </div>
  )
}
