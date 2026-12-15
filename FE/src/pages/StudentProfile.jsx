import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { matchApi } from '../api/match.api'
import RequestModal from '../components/RequestModal'
import MatchSummary from '../components/MatchSummary'
import { userApi } from '../api/user.api'
import { useAuth } from '../hooks/useAuth'
import Spinner from '../components/Spinner'
import SkillTags from '../components/SkillTags'

export default function StudentProfile() {
  const { id } = useParams()
  const { user: me } = useAuth()
  const [student, setStudent] = useState(null)
  const [error, setError] = useState('')
  const [match, setMatch] = useState(null)
  const [requesting, setRequesting] = useState(false)

  useEffect(() => {
    let active = true
    userApi
      .getById(id)
      .then(({ data }) => active && (setStudent(data.user), setError('')))
      .catch((err) => active && setError(err.message))
    matchApi
      .withUser(id)
      .then(({ data }) => active && setMatch(data.match))
      .catch(() => active && setMatch(null))
    return () => { active = false }
  }, [id])

  if (error) return <div className="container"><p className="field-error">{error}</p></div>
  if (!student || student.id !== id) return <Spinner fullPage />

  return (
    <div className="container narrow">
      <div className="card">
        <div className="profile-head">
          <div className="avatar">{student.name[0]?.toUpperCase()}</div>
          <div>
            <h1>{student.name}</h1>
            <p className="muted">{[student.department, student.university].filter(Boolean).join(' · ') || 'No details added'}</p>
          </div>
        </div>
        {match && me.id !== id && (
          <div className={`match-box match-${match.type}`}>
            <b>{match.score}% {match.type === 'mutual' ? 'mutual match' : 'partial match'}</b>
            <MatchSummary match={match} />
          </div>
        )}
        {student.bio && <p>{student.bio}</p>}
        <h3>Can teach</h3>
        <SkillTags skills={student.offeredSkills} variant="offer" />
        <h3>Wants to learn</h3>
        <SkillTags skills={student.desiredSkills} variant="want" />
        {me.id === student.id ? (
          <p><Link to="/profile">Edit my profile</Link></p>
        ) : (
          <button className="btn" onClick={() => setRequesting(true)}>Request skill swap</button>
        )}
        {requesting && <RequestModal student={student} match={match} onClose={() => setRequesting(false)} />}
      </div>
    </div>
  )
}
