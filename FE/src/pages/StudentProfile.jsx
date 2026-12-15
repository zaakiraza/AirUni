import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  faBookOpenReader, faBuildingColumns, faChalkboardUser, faCircleQuestion, faGraduationCap, faHandshake, faPaperPlane, faPenToSquare, faUserSlash,
} from '@fortawesome/free-solid-svg-icons'
import { aiApi } from '../api/ai.api'
import { matchApi } from '../api/match.api'
import { reviewApi } from '../api/review.api'
import { userApi } from '../api/user.api'
import { useAuth } from '../hooks/useAuth'
import { useActivePartners } from '../hooks/useActivePartners'
import AiBadge from '../components/AiBadge'
import Avatar from '../components/Avatar'
import EmptyState from '../components/EmptyState'
import Icon from '../components/Icon'
import MatchSummary from '../components/MatchSummary'
import RequestModal from '../components/RequestModal'
import SkillTags from '../components/SkillTags'
import Spinner from '../components/Spinner'
import Stars from '../components/Stars'

export default function StudentProfile() {
  const { id } = useParams()
  const { user: me } = useAuth()
  const inSwap = useActivePartners().has(id)
  const [student, setStudent] = useState(null)
  const [error, setError] = useState('')
  const [match, setMatch] = useState(null)
  const [requesting, setRequesting] = useState(false)
  const [reviews, setReviews] = useState(null)
  const [insight, setInsight] = useState(null)
  const [insightLoading, setInsightLoading] = useState(false)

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
    reviewApi
      .forUser(id)
      .then(({ data }) => active && setReviews(data))
      .catch(() => active && setReviews(null))
    return () => { active = false }
  }, [id])

  const explain = async () => {
    setInsightLoading(true)
    try {
      const { data } = await aiApi.matchInsight({ studentId: id })
      setInsight({ ...data, studentId: id })
    } catch {
      /* the interceptor already toasts server errors */
    } finally {
      setInsightLoading(false)
    }
  }

  if (error) {
    return <div className="container narrow"><EmptyState icon={faUserSlash} title="Student not found" action={<Link className="btn btn-sm" to="/">Back to the marketplace</Link>}>{error}</EmptyState></div>
  }
  if (!student || student.id !== id) return <Spinner fullPage />

  const isMe = me.id === student.id
  const meta = [
    student.department && [faGraduationCap, student.department],
    student.university && [faBuildingColumns, student.university],
  ].filter(Boolean)

  return (
    <div className="container">
      <div className="card profile-hero">
        <div className="profile-cover" />
        <div className="profile-hero-body">
          <div className="profile-hero-row">
            <Avatar name={student.name} size={88} />
            {isMe
              ? <Link to="/profile" className="btn btn-sm btn-outline"><Icon icon={faPenToSquare} />Edit my profile</Link>
              : inSwap
                ? <Link to="/dashboard" className="btn btn-outline"><Icon icon={faHandshake} />Swap in progress</Link>
                : <button className="btn" onClick={() => setRequesting(true)}><Icon icon={faPaperPlane} />Request skill swap</button>}
          </div>
          <h1>{student.name}</h1>
          <div className="meta-row">
            {meta.length ? meta.map(([icon, text]) => <span key={text}><Icon icon={icon} />{text}</span>) : <span>No details added yet</span>}
          </div>
          {reviews && (
            <div className="rating-row">
              {reviews.count > 0
                ? <><Stars value={reviews.average} /><b>{reviews.average}</b><span className="muted">({reviews.count} review{reviews.count === 1 ? '' : 's'})</span></>
                : <span className="muted">No reviews yet</span>}
              <span className="muted">&middot; {reviews.completedSwaps} completed swap{reviews.completedSwaps === 1 ? '' : 's'}</span>
            </div>
          )}
        </div>
      </div>

      <div className="profile-grid">
        <div className="card">
          {student.bio && <><h3>About</h3><p>{student.bio}</p></>}
          <h3><Icon icon={faChalkboardUser} />Can teach</h3>
          <SkillTags skills={student.offeredSkills} variant="offer" />
          <h3><Icon icon={faBookOpenReader} />Wants to learn</h3>
          <SkillTags skills={student.desiredSkills} variant="want" />
        </div>

        <div>
          {match && !isMe && (
            <div className={`match-box match-${match.type}`}>
              <b>{match.score}% {match.type === 'mutual' ? 'mutual match' : 'one-way match'}</b>
              <MatchSummary match={match} />
              {insight?.studentId === id ? (
                <p className="insight"><AiBadge source={insight.source} /> {insight.insight}</p>
              ) : (
                <p style={{ margin: '10px 0 0' }}>
                  <button className="link" onClick={explain} disabled={insightLoading}><Icon icon={faCircleQuestion} /> {insightLoading ? 'Thinking...' : 'Why is this a good match?'}</button>
                </p>
              )}
            </div>
          )}
          {reviews?.reviews?.length > 0 && (
            <div className="card reviews">
              <h3>Reviews</h3>
              {reviews.reviews.map((r) => (
                <div key={r.id} className="review">
                  <Stars value={r.rating} size="0.85rem" /> <b>{r.reviewer?.name}</b>
                  {r.comment && <p>{r.comment}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      {requesting && <RequestModal student={student} match={match} onClose={() => setRequesting(false)} />}
    </div>
  )
}
