import client from './client'

export const matchApi = {
  list: (params) => client.get('/matches', { params }),
  withUser: (id) => client.get(`/matches/${id}`),
}
