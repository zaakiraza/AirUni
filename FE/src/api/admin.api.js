import client from './client'

export const adminApi = {
  stats: () => client.get('/admin/stats'),
  listUsers: (q) => client.get('/admin/users', { params: { q: q || undefined } }),
  deleteUser: (id) => client.delete(`/admin/users/${id}`),
  listExchanges: (status) => client.get('/admin/exchanges', { params: { status: status || undefined } }),
  setExchangeStatus: (id, status) => client.patch(`/admin/exchanges/${id}/status`, { status }),
}
