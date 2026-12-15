import { useEffect, useState } from 'react'
import { exchangeApi } from '../api/exchange.api'

// Ids of students the current user already has an accepted (active) swap with.
export function useActivePartners() {
  const [ids, setIds] = useState(() => new Set())

  useEffect(() => {
    let active = true
    const load = () => exchangeApi.summary()
      .then(({ data }) => active && setIds(new Set(data.activePartnerIds || [])))
      .catch(() => {})
    load()
    window.addEventListener('exchanges:changed', load)
    return () => { active = false; window.removeEventListener('exchanges:changed', load) }
  }, [])

  return ids
}
