import { Routes , Route } from 'react-router-dom'

import Register from './pages/RegisterPage.jsx'
import LandingPage from './pages/LandingPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import MeetingRoomPage from './pages/MeetingRoomPage.jsx'
import WaitingRoomPage from './pages/WaitingRoomPage.jsx'
import ProfilePage from './pages/ProfilePage.jsx'
import ForgotPasswordPage from './pages/ForgotPasswordPage.jsx'
import ResetPasswordPage from './pages/ResetPasswordPage.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import { MediaProvider } from './context/MediaContext.jsx'

function App() {
  return (
    <>
      <Routes>
        <Route path='/' element={<LandingPage/>}/>
        <Route path='/register' element={<Register />}/>
        <Route path='/login' element={<LoginPage />}/>

        {/* testing */}
        {/* <Route path='/dashboard' element={<DashboardPage />}/>
        <Route path='/meeting/:roomCode' element={<MeetingRoomPage/>}/>
        <Route path='/waiting/:roomCode' element={<WaitingRoomPage />}/>
        <Route path='/profile' element={<ProfilePage />}/> */}

        <Route path='/dashboard' element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>}
        />
        <Route path='/meeting/:roomCode' element={
          <ProtectedRoute>
            <MediaProvider>
              <MeetingRoomPage />
            </MediaProvider>
          </ProtectedRoute>}
        />
        <Route path='/waiting/:roomCode' element={
          <ProtectedRoute>
            <WaitingRoomPage />
          </ProtectedRoute>}
        />
        <Route path='/profile' element={
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>}
        />

        <Route path='/forgot-password' element={<ForgotPasswordPage />}/>
        <Route path='/reset-password/:token' element={<ResetPasswordPage />}/>
      </Routes>
    </>
  )
}
export default App;