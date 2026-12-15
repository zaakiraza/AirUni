import client from './client'

export const reviewApi = {
  create: (payload) => client.post('/reviews', payload),
  forUser: (id) => client.get(`/reviews/user/${id}`),
}
