import client from './client'

export const aiApi = {
  suggestSkills: (payload) => client.post('/ai/suggest-skills', payload),
  requestMessage: (payload) => client.post('/ai/request-message', payload),
  matchInsight: (payload) => client.post('/ai/match-insight', payload),
}
