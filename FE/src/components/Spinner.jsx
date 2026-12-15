export default function Spinner({ fullPage }) {
  return (
    <div className={fullPage ? 'spinner-page' : 'spinner-inline'}>
      <div className="spinner" role="status" aria-label="Loading" />
    </div>
  )
}
