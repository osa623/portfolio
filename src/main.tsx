import React from 'react'
import ReactDOM from 'react-dom/client'
import { Portfolio } from './components/Portfolio'
import './styles.css'
import './rain.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Portfolio />
  </React.StrictMode>,
)
