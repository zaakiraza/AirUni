import { Component } from 'react'

export default class ErrorBoundary extends Component {
  state = { hasError: false }
  static getDerivedStateFromError() {
    return { hasError: true }
  }
  componentDidCatch(error) {
    console.error(error)
  }
  render() {
    if (!this.state.hasError) return this.props.children
    return (
      <div className="container narrow" style={{ textAlign: 'center', paddingTop: 80 }}>
        <h1>Something went wrong</h1>
        <p className="muted">Please reload the page and try again.</p>
        <button className="btn" onClick={() => window.location.assign('/')}>Reload</button>
      </div>
    )
  }
}
