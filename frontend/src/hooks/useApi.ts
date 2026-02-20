import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

export interface Recommendation {
  _id: string
  name: string
  disease: string
  symptoms: string
  causes: string
  dosage: string
  precautions: string
  genderWarning: string | null
  confidence: 'high' | 'medium' | 'low'
}

export interface HomeRemedy {
  name: string
  description: string
  icon: string
}

export interface SearchPayload {
  symptoms: string
  gender: string
  age: number
}

export const searchRecommendations = async (payload: SearchPayload): Promise<Recommendation[]> => {
  const { data } = await api.post('/records/recommend', payload)
  if (!data.success) throw new Error(data.error)
  return data.recommendations
}

export const getHomeRemedies = async (symptoms: string): Promise<HomeRemedy[]> => {
  const { data } = await api.get('/records/remedies', { params: { symptoms } })
  if (!data.success) throw new Error(data.error)
  return data.remedies
}

export const getSymptomsList = async (): Promise<string[]> => {
  const { data } = await api.get('/records/symptoms')
  return data.symptoms || []
}

export const checkHealth = async (): Promise<boolean> => {
  try {
    const { data } = await api.get('/health')
    return data.db === 'connected'
  } catch {
    return false
  }
}
