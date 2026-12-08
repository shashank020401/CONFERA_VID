import React from 'react'
import { Toaster } from 'react-hot-toast'
import { Route, Routes, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Sessions from './pages/Sessions'
import MeetingRoom from './pages/MeetingRoom'
import Pricing from './pages/Pricing'
import ProtectedRoute from './components/ProtectedRoute'
import ProtectedLayout from './components/ProtectedLayout'
import Contacts from './pages/Contacts'
import Testimonials from './components/Testinomials'
import CookieConsent from './components/CookieConsent'
import CursorPointer from './components/CursorPointer'

const App = () => {
  return (
    <>
      <CursorPointer />
      <Toaster />
      <Routes>
        {/* Public Routes */}
        <Route path='/login' element={<Login mode='login' />} />
        <Route path='/register' element={<Login mode='register' />} />

        {/* Private Routes */}
        <Route element={<ProtectedRoute />} >
          <Route element={<ProtectedLayout />}>
            <Route path='/dashboard' element={<Dashboard />} />
            <Route path='/sessions' element={<Sessions />} />
            <Route path='/pricing' element={<Pricing />} />
            <Route path='/contacts' element={<Contacts />} />
            <Route path='/testimonials' element={<Testimonials />} />
          </Route>
          <Route path='/meeting/:meetingId' element={<MeetingRoom />} />
        </Route>

        {/* Other Routes */}
        <Route path='*' element={<Navigate to='/dashboard' replace />} />
      </Routes>
      <CookieConsent />
    </>
  )
}

export default App
