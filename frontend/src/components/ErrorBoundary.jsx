import React from 'react'

// Must stay in sync with STORAGE_KEY in App.jsx — a corrupted saved value is
// the most likely cause of a render crash, so recovery clears it.
const STORAGE_KEY = 'cover-page-maker-data'

class ErrorBoundary extends React.Component {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  handleRecover = () => {
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      // ignore — reload alone may still recover
    }
    location.reload()
  }

  render() {
    if (!this.state.hasError) return this.props.children
    return (
      <div style={{ maxWidth: 480, margin: '80px auto', padding: 24, textAlign: 'center', fontFamily: 'inherit' }}>
        <h1 style={{ fontSize: 20, color: '#111827' }}>Something went wrong</h1>
        <p style={{ fontSize: 14, color: '#6b7280', lineHeight: 1.6 }}>
          The app hit an unexpected error. This is usually caused by corrupted saved data
          in your browser. Clearing it and reloading should fix the problem — you will
          need to re-enter your details.
        </p>
        <button
          onClick={this.handleRecover}
          style={{
            marginTop: 12,
            padding: '10px 20px',
            borderRadius: 6,
            border: 'none',
            background: '#1d4ed8',
            color: '#fff',
            fontWeight: 600,
            fontSize: 14,
            cursor: 'pointer',
          }}
        >
          Clear saved data and reload
        </button>
      </div>
    )
  }
}

export default ErrorBoundary
