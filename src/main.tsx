import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './v7/palette.css'

/* Two versions of the redesign side by side, on the same content: the first
   (src/v7) at /, and the new layout (src/v8) under /new. The site before both
   (src/App.tsx, src/pages, globals.css, v65.css) stays in the tree, unmounted. */
async function start() {
  const fresh = /^\/new(\/|$)/.test(window.location.pathname)
  const { default: App } = fresh ? await import('./v8/entry') : await import('./v7/entry')
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <BrowserRouter basename={fresh ? '/new' : '/'}>
        <App />
      </BrowserRouter>
    </React.StrictMode>,
  )
}
void start()
