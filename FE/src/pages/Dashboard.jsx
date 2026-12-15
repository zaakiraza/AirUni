import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { exchangeApi } from '../api/exchange.api'
import { useAuth } from '../hooks/useAuth'
import ExchangeCard from '../components/ExchangeCard'
import Spinner from '../components/Spinner'

const TABS = [
  { id: 'pending', label: 'Pending', statuses: ['pending'], empty: 'No pending requests.' },
  { id: 'active', label: 'Active', statuses: ['accepted'], empty: 'No active exchanges. Accepted swaps show up here.' },
  { id: 'completed', label: 'Completed', statuses: ['completed'], empty: 'No completed exchanges yet.' },
  { id: 'closed', label: 'Rejected / Cancelled', statuses: ['rejected', 'cancelled'], empty: 'Nothing here.' },
]
const ACTION_TEXT = { accept: 'accepted', reject: 'rejected', cancel: 'cancelled', complete: 'marked completed' }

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
      {list.map((e) => <ExchangeCard key={e.id} exchange={e} meId={user.id} busy={busyId === e.id} onAction={onAction} />)}
    </div>
  )

  return (
    <div className="container narrow">
      <h1>My exchanges</h1>

      <div className="stats stats-4">
        <button className="card stat" onClick={() => setTab('pending')}><b>{stats.incoming}</b><span>Waiting for your reply</span></button>
        <button className="card stat" onClick={() => setTab('pending')}><b>{stats.sent}</b><span>Sent, awaiting reply</span></button>
        <button className="card stat" onClick={() => setTab('active')}><b>{stats.active}</b><span>Active swaps</span></button>
        <button className="card stat" onClick={() => setTab('completed')}><b>{stats.completed}</b><span>Completed</span></button>
      </div>

      <div className="tabs" role="tablist">
        {TABS.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} className={tab === t.id ? 'active' : ''} onClick={() => setTab(t.id)}>
            {t.label} <span className="tab-count">{tabCount(t)}</span>
          </button>
        ))}
      </div>

      {!exchanges ? <Spinner /> : !items.length ? (
        <div className="empty card">
          {stats.total === 0
            ? <>No exchanges yet. Check your <Link to="/matches">matches</Link> or the <Link to="/">marketplace</Link> to send your first request.</>
            : current.empty}
        </div>
      ) : tab === 'pending' ? (
        <>
          {received.length > 0 && <><h3 className="section-title">Received ({received.length})</h3>{renderList(received)}</>}
          {sent.length > 0 && <><h3 className="section-title">Sent ({sent.length})</h3>{renderList(sent)}</>}
        </>
      ) : renderList(items)}
    </div>
  )
}
