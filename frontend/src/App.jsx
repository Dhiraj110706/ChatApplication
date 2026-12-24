  import { ThemeProvider } from './context/ThemeContext'
import { WallpaperProvider } from './context/WallpaperContext'
import { Navigate, Route, Routes } from 'react-router'
import ChatePage from './pages/ChatePage'
import AuthPage from './pages/AuthPage'
import { useAuth } from '@clerk/react'


function App() {

  const {isSignedIn ,isLoaded} = useAuth();

  return (
    <ThemeProvider>
      <WallpaperProvider>
        <Routes>
          <Route path='/' element={isSignedIn ?<ChatePage /> : <Navigate to={"/auth"} replace />} />
          <Route path='/auth' element={!isSignedIn ? <AuthPage /> : <Navigate to={"/chat"} />} />

        </Routes>
      </WallpaperProvider> 
    </ThemeProvider>
  )
}

export default App
