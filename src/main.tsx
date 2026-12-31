import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'

/* The site is src/v8, which builds on parts of src/v7. The one it replaced (src/App.tsx) is kept at
   /v7, and at the root of v7.ericsin.com once that exists. Each loads only its own styles. */
async function start() {
  const { hostname, pathname, search, hash } = window.location
  const oldPath = /^\/v7(\/|$)/.test(pathname)
  const old = oldPath || hostname.startsWith('v7.')

  if (old) {
    document.documentElement.className = 'v65'
    document.head.insertAdjacentHTML('beforeend',
      '<meta name="robots" content="noindex"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist+Mono:wght@500&display=swap">')
  } else if (/^\/new(\/|$)/.test(pathname)) {
    window.history.replaceState(null, '', (pathname.slice(4) || '/') + search + hash) // links to the preview
  }

  const { default: App } = old ? await import('./old') : await import('./v8/entry')
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <BrowserRouter basename={oldPath ? '/v7' : '/'}>
        <App />
      </BrowserRouter>
    </React.StrictMode>,
  )
}
void start()
