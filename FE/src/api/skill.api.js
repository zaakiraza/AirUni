import client from './client'

export const skillApi = {
  categories: () => client.get('/skills/categories'),
  listSkills: (params) => client.get('/skills', { params }),
  listStudents: (params) => client.get('/students', { params }),
}
