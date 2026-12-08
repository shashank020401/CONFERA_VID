
import React from 'react'
import { Outlet } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

const ProtectedLayout = () => {
  return (
    <div className="min-h-screen bg-[#232526] text-white flex flex-col font-sans bg-[url('/layout_bg.png')] bg-cover bg-center bg-no-repeat">

      <Navbar />
      <Outlet />
      <Footer />

    </div>
  )
}

export default ProtectedLayout
