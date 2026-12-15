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
      <div className="center-card">
        <h2>Something went wrong</h2>
        <button className="btn" onClick={() => window.location.assign('/')}>Reload</button>
      </div>
    )
  }
}
