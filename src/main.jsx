// main.jsx
// Entry point — mounts the React app into #root.
// utech.css imports all visual styles from Test.html globally,
// so every component can use the UTech class names directly.

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './utech.css'     // <- UTech design system (replaces index.css)
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
