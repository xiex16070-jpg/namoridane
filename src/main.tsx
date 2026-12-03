import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { AdminAuthProvider } from './state/adminAuth'
import { StoreProvider } from './state/store'
import { I18nProvider } from './i18n'
import './styles.css'
import './styles-views.css'
import './styles-gentle.css'
import './styles-craft.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <I18nProvider>
      <AdminAuthProvider>
        <StoreProvider>
          <App />
        </StoreProvider>
      </AdminAuthProvider>
    </I18nProvider>
  </StrictMode>,
)
