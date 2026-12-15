import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { faMagnifyingGlass, faTrashCan, faUsers } from '@fortawesome/free-solid-svg-icons'
import { adminApi } from '../api/admin.api'
import { useAuth } from '../hooks/useAuth'
import { ROLES } from '../constants'
import AdminExchanges from '../components/AdminExchanges'
import Avatar from '../components/Avatar'
import EmptyState from '../components/EmptyState'
import Icon from '../components/Icon'
import Spinner from '../components/Spinner'

export default function Admin() {
  const { user: me } = useAuth()
  const [users, setUsers] = useState(null)
  const [stats, setStats] = useState(null)
  const [q, setQ] = useState('')
  const [tab, setTab] = useState('users')

  const load = useCallback(async (query) => {
    try {
      const [u, s] = await Promise.all([adminApi.listUsers(query), adminApi.stats()])
      setUsers(u.data.users)
      setStats(s.data)
    } catch (err) {
      toast.error(err.message)
    }
  }, [])

  // debounced search + initial load
  useEffect(() => {
    const t = setTimeout(() => load(q), 300)
    return () => clearTimeout(t)
  }, [q, load])

  const remove = async (u) => {
    if (!window.confirm(`Delete ${u.name} (${u.email})? This cannot be undone.`)) return
    try {
      await adminApi.deleteUser(u.id)
      toast.success('User deleted')
      load(q)
    } catch (err) {
      toast.error(err.message)
    }
  }

  return (
    <div className="container">
      <div className="page-head">
        <h1>Admin panel</h1>
        <p>Manage students and exchanges across the platform.</p>
      </div>

      {stats && (
        <div className="mini-stats">
          <div className="card"><b>{stats.totalUsers}</b><span>Total users</span></div>
          <div className="card"><b>{stats.students}</b><span>Students</span></div>
          <div className="card"><b>{stats.admins}</b><span>Admins</span></div>
        </div>
      )}

      <div className="tabs">
        <button className={tab === 'users' ? 'active' : ''} onClick={() => setTab('users')}>Users</button>
        <button className={tab === 'exchanges' ? 'active' : ''} onClick={() => setTab('exchanges')}>Exchanges</button>
      </div>

      {tab === 'exchanges' ? <AdminExchanges /> : (
        <>
          <label className="search-box" style={{ marginBottom: 14, maxWidth: 420 }}>
            <Icon icon={faMagnifyingGlass} />
            <input placeholder="Search by name or email" value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
          {!users ? <Spinner /> : users.length === 0 ? <EmptyState icon={faUsers} title="No users found" /> : (
            <div className="table-wrap">
              <table>
                <thead><tr><th>Student</th><th>Email</th><th>Role</th><th>Skills (teach / learn)</th><th /></tr></thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td><Link to={`/students/${u.id}`} className="user-cell"><Avatar name={u.name} size={32} />{u.name}</Link></td>
                      <td>{u.email}</td>
                      <td><span className={`badge badge-${u.role}`}>{u.role}</span></td>
                      <td>{u.offeredSkills.length} / {u.desiredSkills.length}</td>
                      <td style={{ textAlign: 'right' }}>
                        {u.role !== ROLES.ADMIN && u.id !== me.id && (
                          <button className="btn btn-sm btn-danger" onClick={() => remove(u)}><Icon icon={faTrashCan} />Delete</button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  )
}
