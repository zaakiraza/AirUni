import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { faRightLeft } from '@fortawesome/free-solid-svg-icons'
import { adminApi } from '../api/admin.api'
import EmptyState from './EmptyState'
import Spinner from './Spinner'

const STATUSES = ['pending', 'accepted', 'completed', 'rejected', 'cancelled']

export default function AdminExchanges() {
  const [filter, setFilter] = useState('')
  const [exchanges, setExchanges] = useState(null)
  const [reloads, setReloads] = useState(0)
  const [busyId, setBusyId] = useState(null)

  useEffect(() => {
    let active = true
    adminApi
      .listExchanges(filter)
      .then(({ data }) => active && setExchanges(data.exchanges))
      .catch((err) => { if (active) { toast.error(err.message); setExchanges([]) } })
    return () => { active = false }
  }, [filter, reloads])

  const change = async (ex, status) => {
    if (status === ex.status) return
    if (!window.confirm(`Change this exchange from "${ex.status}" to "${status}"?`)) return
    setBusyId(ex.id)
    try {
      await adminApi.setExchangeStatus(ex.id, status)
      toast.success(`Status set to ${status}`)
    } catch (err) {
      if (err.status && err.status < 500) toast.error(err.message)
    } finally {
      setBusyId(null)
      setReloads((n) => n + 1)
    }
  }

  return (
    <>
      <select className="select" style={{ marginBottom: 14 }} value={filter} onChange={(e) => setFilter(e.target.value)}>
        <option value="">All statuses</option>
        {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
      </select>
      {!exchanges ? <Spinner /> : exchanges.length === 0 ? <EmptyState icon={faRightLeft} title="No exchanges found" /> : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>From</th><th>To</th><th>Swap</th><th>Updated</th><th>Status</th></tr></thead>
            <tbody>
              {exchanges.map((e) => (
                <tr key={e.id}>
                  <td><Link to={`/students/${e.requester.id}`}>{e.requester.name}</Link></td>
                  <td><Link to={`/students/${e.recipient.id}`}>{e.recipient.name}</Link></td>
                  <td>{e.offerSkill.name} <span className="muted">for</span> {e.wantSkill.name}</td>
                  <td>{new Date(e.updatedAt).toLocaleDateString()}</td>
                  <td>
                    <select className={`select status-select status-${e.status}`} value={e.status} disabled={busyId === e.id} onChange={(ev) => change(e, ev.target.value)}>
                      {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
