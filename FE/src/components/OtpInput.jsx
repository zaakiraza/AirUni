import { useRef } from 'react'

// Six single-digit boxes. Supports typing, backspace, arrow keys and pasting the whole code.
export default function OtpInput({ value, onChange, length = 6, disabled, invalid }) {
  const refs = useRef([])
  const digits = Array.from({ length }, (_, i) => value[i] ?? '')

  const focus = (i) => refs.current[Math.max(0, Math.min(length - 1, i))]?.focus()

  const setDigit = (i, d) => {
    const next = digits.slice()
    next[i] = d
    onChange(next.join(''))
  }

  const onInput = (i, e) => {
    const d = e.target.value.replace(/\D/g, '').slice(-1)
    setDigit(i, d)
    if (d) focus(i + 1)
  }

  const onKeyDown = (i, e) => {
    if (e.key === 'Backspace' && !digits[i]) { focus(i - 1); setDigit(i - 1, '') }
    else if (e.key === 'ArrowLeft') focus(i - 1)
    else if (e.key === 'ArrowRight') focus(i + 1)
  }

  const onPaste = (e) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length)
    if (!pasted) return
    e.preventDefault()
    onChange(pasted)
    focus(pasted.length)
  }

  return (
    <div className="otp" onPaste={onPaste}>
      {digits.map((d, i) => (
        <input
          key={i}
          ref={(el) => { refs.current[i] = el }}
          className={invalid ? 'invalid' : ''}
          value={d}
          inputMode="numeric"
          autoComplete={i === 0 ? 'one-time-code' : 'off'}
          aria-label={`Digit ${i + 1}`}
          disabled={disabled}
          onChange={(e) => onInput(i, e)}
          onKeyDown={(e) => onKeyDown(i, e)}
          onFocus={(e) => e.target.select()}
          autoFocus={i === 0}
        />
      ))}
    </div>
  )
}
