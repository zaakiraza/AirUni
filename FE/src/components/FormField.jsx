export default function FormField({ label, name, error, ...props }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input name={name} className={error ? 'invalid' : ''} {...props} />
      {error && <small className="field-error">{error}</small>}
    </label>
  )
}
