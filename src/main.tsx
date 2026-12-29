import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './v7/App'
// The previous site (src/App.tsx, src/pages, globals.css, v65.css) is kept in
// the tree but not mounted. To see it again, import it here instead.
import './v7/palette.css'
import './v7/v7.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
)
