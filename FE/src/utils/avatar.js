const GRADIENTS = [
  ['#0f766e', '#2dd4bf'], ['#e8590c', '#fdba74'], ['#6741d9', '#b197fc'], ['#1971c2', '#74c0fc'],
  ['#c2255c', '#faa2c1'], ['#2b8a3e', '#8ce99a'], ['#d9480f', '#ffc078'], ['#364fc7', '#91a7ff'],
]

// Stable colour per person, derived from their name
export function avatarStyle(name = '') {
  let hash = 0
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0
  const [from, to] = GRADIENTS[hash % GRADIENTS.length]
  return { background: `linear-gradient(135deg, ${from}, ${to})` }
}

export const initials = (name = '') =>
  name.trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase()).join('') || '?'
