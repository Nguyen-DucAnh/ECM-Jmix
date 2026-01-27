import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Provider, useDispatch, useSelector } from 'react-redux'
import { store, type RootState } from './app/store'
import { useAuth } from "react-oidc-context";
import { useEffect } from 'react'
import { setCredentials } from './features/auth/authSlice'
import { MainLayout } from './layouts/MainLayout';
import DrivePage from './pages/DrivePage';
import SharedWithMePage from './pages/SharedWithMePage';
import LoginPage from './pages/LoginPage';

function AppContent() {
  const auth = useAuth();
  const dispatch = useDispatch();
  const reduxToken = useSelector((state: RootState) => state.auth.accessToken);

  useEffect(() => {
    // Initial load or user change
    if (auth.isAuthenticated && auth.user?.access_token) {
      if (reduxToken !== auth.user.access_token) {
        console.log('🔄 Syncing OIDC token to Redux store...');
        dispatch(setCredentials(auth.user.access_token));
      }
    }

    // On user loaded (login or silent renew)
    const removeUserLoaded = auth.events.addUserLoaded((user) => {
      console.log('✅ User loaded event: syncing token to Redux');
      dispatch(setCredentials(user.access_token))
    })

    // On token expired
    const removeAccessTokenExpired = auth.events.addAccessTokenExpired(() => {
      console.log('⚠️ Token expired event: clearing credentials');
      dispatch(setCredentials(''))
      auth.removeUser()
      auth.signinRedirect()
    })

    return () => {
      removeUserLoaded()
      removeAccessTokenExpired()
    }
  }, [auth.isAuthenticated, auth.user?.access_token, auth.events, dispatch, reduxToken])

  if (auth.isLoading) {
    return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', color: 'white' }}>Loading authentication...</div>;
  }

  if (auth.error) {
    return <div style={{ color: 'red', textAlign: 'center', marginTop: '2rem' }}>Oops... {auth.error.message}</div>;
  }

  if (auth.isAuthenticated) {
    // GATE: Wait until the token is actually in Redux before rendering routes that trigger API calls
    if (!reduxToken && auth.user?.access_token) {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: '100vh', color: 'white', gap: '1rem' }}>
          <div className="spinner"></div> // You might want to add a spinner CSS
          <span>Synchronizing session...</span>
        </div>
      );
    }

    return (
      <Router>
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<DrivePage />} />
            <Route path="/folder/:folderId" element={<DrivePage />} />
            <Route path="/shared-with-me" element={<SharedWithMePage />} />
            {/* Fallback route */}
            <Route path="*" element={<DrivePage />} />
          </Route>
        </Routes>
      </Router>
    );
  }

  return <LoginPage />;
}


import { Toaster } from 'react-hot-toast';

function App() {
  return (
    <Provider store={store}>
      <AppContent />
      <Toaster position="bottom-right" reverseOrder={false} />
    </Provider>
  )
}

export default App;
