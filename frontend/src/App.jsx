  import { ThemeProvider } from './context/ThemeContext'
import { WallpaperProvider } from './context/WallpaperContext'
import { Navigate, Route, Routes } from 'react-router'
import ChatePage from './pages/ChatePage'
import AuthPage from './pages/AuthPage'
import { useAuth } from '@clerk/react'
import PageLoader from './components/PageLoader'
import { axiosInstance } from './lib/axios'
import { useAuthStore } from './store/useAuthStore'
import { useEffect } from 'react'
import {Toaster} from 'react-hot-toast'

function App() {

  const {isSignedIn ,isLoaded} = useAuth();
  const clearAuth  = useAuthStore((state)=>state.clearAuth);
  const checkAuth  = useAuthStore((state)=>state.checkAuth);
  const isCheckingAuth  = useAuthStore((state)=>state.isCheckingAuth);

  useEffect(()=>{
    if(!isLoaded) return;

    if(!isSignedIn) checkAuth();
    else clearAuth()
  },[checkAuth,clearAuth,isLoaded,isSignedIn])

  if (!isLoaded || (isSignedIn && isCheckingAuth)) return <PageLoader />;

  return (
    <ThemeProvider>
      <WallpaperProvider>
        <Routes>
          <Route path='/' element={isSignedIn ?<ChatePage /> : <Navigate to={"/auth"} replace />} />
          <Route path='/auth' element={!isSignedIn ? <AuthPage /> : <Navigate to={"/"} />} />

        </Routes>
        <Toaster />
      </WallpaperProvider> 
    </ThemeProvider>
  )
}

export default App
