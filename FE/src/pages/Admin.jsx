import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { adminApi } from '../api/admin.api'
import { useAuth } from '../hooks/useAuth'
import { ROLES } from '../constants'
import Spinner from '../components/Spinner'

export default function Admin() {
  const { user: me } = useAuth()
  const [users, setUsers] = useState(null)
  const [stats, setStats] = useState(null)
  const [q, setQ] = useState('')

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
      <h1>Admin panel</h1>
      {stats && (
        <div className="stats">
          <div className="card"><b>{stats.totalUsers}</b><span className="muted">Total users</span></div>
          <div className="card"><b>{stats.students}</b><span className="muted">Students</span></div>
          <div className="card"><b>{stats.admins}</b><span className="muted">Admins</span></div>
        </div>
      )}
      <input className="search" placeholder="Search by name or email…" value={q} onChange={(e) => setQ(e.target.value)} />
      {!users ? <Spinner /> : users.length === 0 ? <p className="muted">No users found.</p> : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Skills (offer / want)</th><th /></tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td><Link to={`/students/${u.id}`}>{u.name}</Link></td>
                  <td>{u.email}</td>
                  <td><span className={`badge badge-${u.role}`}>{u.role}</span></td>
                  <td>{u.offeredSkills.length} / {u.desiredSkills.length}</td>
                  <td>
                    {u.role !== ROLES.ADMIN && u.id !== me.id && (
                      <button className="btn btn-danger" onClick={() => remove(u)}>Delete</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
