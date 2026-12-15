export default function AiBadge({ source }) {
  return source === 'ai'
    ? <span className="pill pill-ai">AI</span>
    : <span className="pill" title="AI is not configured, so this is a rule-based result">Smart pick</span>
}
