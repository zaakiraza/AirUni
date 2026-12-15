// Shows who teaches what in a match
export default function MatchSummary({ match }) {
  return (
    <div className="match-summary">
      {match.youTeach.length > 0 && (
        <p><span className="dot dot-offer" /> <b>You teach:</b> {match.youTeach.map((s) => s.offer).join(', ')}</p>
      )}
      {match.theyTeach.length > 0 && (
        <p><span className="dot dot-want" /> <b>They teach you:</b> {match.theyTeach.map((s) => s.offer).join(', ')}</p>
      )}
    </div>
  )
}
