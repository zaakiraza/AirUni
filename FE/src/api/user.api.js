import client from './client'

export const userApi = {
  getById: (id) => client.get(`/users/${id}`),
  updateMe: (payload) => client.put('/users/me', payload),
}
