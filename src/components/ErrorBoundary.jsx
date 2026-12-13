import React from 'react'

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }
  static getDerivedStateFromError() { return { hasError: true } }
  render() {
    if (this.state.hasError) {
      return (
        <main className="grid min-h-screen place-items-center p-6">
          <div className="panel max-w-lg p-8 text-center">
            <h1 className="text-2xl font-bold">Something went wrong</h1>
            <p className="muted my-3">Your offline trip data is safe. Reload to return to the workspace.</p>
            <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>Reload workspace</button>
          </div>
        </main>
      )
    }
    return this.props.children
  }
}
