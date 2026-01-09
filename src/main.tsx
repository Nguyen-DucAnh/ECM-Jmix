import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { AuthProvider } from 'react-oidc-context'
import './index.css'
import App from './App.tsx'

const oidcConfig = {
  authority: "http://localhost:8180/realms/ecm", // e.g., http://localhost:8080/realms/myrealm
  client_id: "ecm-jmix", // e.g., ecm-frontend
  redirect_uri: window.location.origin,
  onSigninCallback: () => {
    // Remove the code and state from the URL after successful login
    window.history.replaceState({}, document.title, window.location.pathname)
  },
  automaticSilentRenew: true,
  post_logout_redirect_uri: window.location.origin,
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider {...oidcConfig}>
      <App />
    </AuthProvider>
  </StrictMode>,
)
