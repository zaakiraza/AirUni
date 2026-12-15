import client from './client'

export const exchangeApi = {
  create: (payload) => client.post('/exchanges', payload),
  list: (params) => client.get('/exchanges', { params }),
  summary: () => client.get('/exchanges/summary'),
  act: (id, action) => client.patch(`/exchanges/${id}/status`, { action }),
}
