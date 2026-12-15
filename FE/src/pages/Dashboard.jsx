import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { faBolt, faCircleCheck, faHourglassHalf, faInbox, faPaperPlane } from '@fortawesome/free-solid-svg-icons'
import { exchangeApi } from '../api/exchange.api'
import { useAuth } from '../hooks/useAuth'
import EmptyState from '../components/EmptyState'
import ExchangeCard from '../components/ExchangeCard'
import Icon from '../components/Icon'
import Spinner from '../components/Spinner'

const TABS = [
  { id: 'pending', label: 'Pending', statuses: ['pending'], empty: 'No pending requests right now.' },
  { id: 'active', label: 'Active', statuses: ['accepted'], empty: 'Accepted swaps show up here.' },
  { id: 'completed', label: 'Completed', statuses: ['completed'], empty: 'Finished swaps will be listed here.' },
  { id: 'closed', label: 'Declined / Cancelled', statuses: ['rejected', 'cancelled'], empty: 'Nothing here.' },
]
const ACTION_TEXT = { accept: 'accepted', reject: 'declined', cancel: 'cancelled', complete: 'marked as completed' }

export default function Dashboard() {
  const { user } = useAuth()
  const [exchanges, setExchanges] = useState(null)
  const [tab, setTab] = useState('pending')
  const [busyId, setBusyId] = useState(null)
  const [reloads, setReloads] = useState(0)

  useEffect(() => {
    let active = true
    exchangeApi
      .list({ box: 'all' })
      .then(({ data }) => active && setExchanges(data.exchanges))
      .catch((err) => {
        if (!active) return
        toast.error(err.message)
        setExchanges([])
      })
    return () => { active = false }
  }, [reloads])

  const stats = useMemo(() => {
    const list = exchanges ?? []
    const count = (fn) => list.filter(fn).length
    return {
      incoming: count((e) => e.status === 'pending' && e.recipient.id === user.id),
      sent: count((e) => e.status === 'pending' && e.requester.id === user.id),
      active: count((e) => e.status === 'accepted'),
      completed: count((e) => e.status === 'completed'),
      total: list.length,
    }
  }, [exchanges, user.id])

  const current = TABS.find((t) => t.id === tab)
  const tabCount = (t) => (exchanges ?? []).filter((e) => t.statuses.includes(e.status)).length
  const items = (exchanges ?? []).filter((e) => current.statuses.includes(e.status))
  const received = items.filter((e) => e.recipient.id === user.id)
  const sent = items.filter((e) => e.requester.id === user.id)

  const onAction = async (id, action) => {
    setBusyId(id)
    try {
      await exchangeApi.act(id, action)
      toast.success(`Request ${ACTION_TEXT[action]}`)
      window.dispatchEvent(new Event('exchanges:changed'))
    } catch (err) {
      if (err.status && err.status < 500) toast.error(err.message)
    } finally {
      setReloads((n) => n + 1)
      setBusyId(null)
    }
  }

  const renderList = (list) => (
    <div className="stack">
      {list.map((e) => (
        <ExchangeCard key={e.id} exchange={e} meId={user.id} busy={busyId === e.id} onAction={onAction} onReviewed={() => setReloads((n) => n + 1)} />
      ))}
    </div>
  )

  const STAT_CARDS = [
    { icon: faInbox, label: 'Waiting for your reply', value: stats.incoming, tab: 'pending', color: '#b45309', bg: '#fef3c7' },
    { icon: faPaperPlane, label: 'Sent, awaiting reply', value: stats.sent, tab: 'pending', color: '#1c64c4', bg: '#e5f0ff' },
    { icon: faBolt, label: 'Active swaps', value: stats.active, tab: 'active', color: '#0f766e', bg: '#e6f5f2' },
    { icon: faCircleCheck, label: 'Completed', value: stats.completed, tab: 'completed', color: '#1f7a3a', bg: '#dcf5e4' },
  ]

  return (
    <div className="container narrow">
      <div className="page-head">
        <h1>My exchanges</h1>
        <p>Everything you've sent, received and completed, in one place.</p>
      </div>

      <div className="stats">
        {STAT_CARDS.map((s) => (
          <button key={s.label} className="card card-click stat" onClick={() => setTab(s.tab)}>
            <span className="stat-icon" style={{ background: s.bg, color: s.color }}><Icon icon={s.icon} /></span>
            <span><b>{s.value}</b><span className="label">{s.label}</span></span>
          </button>
        ))}
      </div>

      <div className="tabs" role="tablist">
        {TABS.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} className={tab === t.id ? 'active' : ''} onClick={() => setTab(t.id)}>
            {t.label} <span className="tab-count">{tabCount(t)}</span>
          </button>
        ))}
      </div>

      {!exchanges ? <Spinner /> : !items.length ? (
        <EmptyState
          icon={faHourglassHalf}
          title={stats.total === 0 ? 'No exchanges yet' : current.empty}
          action={stats.total === 0 && <Link to="/matches" className="btn btn-sm">Find a swap partner</Link>}
        >
          {stats.total === 0 && 'Send your first request from your matches or the marketplace.'}
        </EmptyState>
      ) : tab === 'pending' ? (
        <>
          {received.length > 0 && <><h3 className="section-title">Received ({received.length})</h3>{renderList(received)}</>}
          {sent.length > 0 && <><h3 className="section-title">Sent ({sent.length})</h3>{renderList(sent)}</>}
        </>
      ) : renderList(items)}
    </div>
  )
}
