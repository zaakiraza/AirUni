import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { faCircleInfo, faPeopleArrows } from '@fortawesome/free-solid-svg-icons'
import { matchApi } from '../api/match.api'
import { useAuth } from '../hooks/useAuth'
import EmptyState from '../components/EmptyState'
import Icon from '../components/Icon'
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
      <div className="page-head">
        <h1>Your matches</h1>
        <p>A <b>mutual</b> match means you can teach what they want, and they can teach what you want.</p>
      </div>

      <div className="segmented" style={{ marginBottom: 18 }}>
        <button className={type === 'mutual' ? 'active' : ''} onClick={() => setType('mutual')}>Mutual matches</button>
        <button className={type === 'all' ? 'active' : ''} onClick={() => setType('all')}>Include one-way</button>
      </div>

      {!hasSkills && (
        <div className="filter-note">
          <Icon icon={faCircleInfo} />
          <span>Add both the skills you teach and the skills you want in <Link to="/profile"><b>your profile</b></Link> to get better matches.</span>
        </div>
      )}

      {loading ? <Spinner /> : !result.matches.length ? (
        <EmptyState
          icon={faPeopleArrows}
          title={type === 'mutual' ? 'No mutual matches yet' : 'No matches yet'}
          action={<Link to="/" className="btn btn-sm">Browse the marketplace</Link>}
        >
          {type === 'mutual' ? 'Try including one-way matches, or check back as more students join.' : 'Add more skills to your profile to find people.'}
        </EmptyState>
      ) : (
        <div className="stack">{result.matches.map((m) => <MatchCard key={m.student.id} item={m} />)}</div>
      )}
    </div>
  )
}
