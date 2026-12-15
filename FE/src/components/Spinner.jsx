export default function Spinner({ fullPage }) {
  return (
    <div className={fullPage ? 'spinner-page' : undefined}>
      <div className="spinner" aria-label="Loading" />
    </div>
  )
}
