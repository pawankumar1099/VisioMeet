import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from '../src/context/AuthContext.jsx'
import {MeetingProvider} from '../src/context/MeetingContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <MeetingProvider>
          <App />
        </MeetingProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);