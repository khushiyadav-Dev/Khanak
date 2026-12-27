import { Route, Routes } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ProtectedRoute from './components/ProtectedRoute'
import Home from './pages/Home'
import HowItWorks from './pages/HowItWorks'
import ReportDetail from './pages/ReportDetail'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Dashboard from './pages/Dashboard'
import NewReport from './pages/NewReport'
import EngineerQueue from './pages/EngineerQueue'
import EngineerApply from './pages/EngineerApply'
import Admin from './pages/Admin'

export default function App() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/how" element={<HowItWorks />} />
          <Route path="/report/:id" element={<ReportDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/report/new" element={<ProtectedRoute><NewReport /></ProtectedRoute>} />
          <Route path="/engineer" element={<ProtectedRoute role="engineer"><EngineerQueue /></ProtectedRoute>} />
          <Route path="/engineer/apply" element={<ProtectedRoute role="engineer"><EngineerApply /></ProtectedRoute>} />
          <Route path="/admin" element={<ProtectedRoute role="admin"><Admin /></ProtectedRoute>} />
          <Route path="*" element={<div className="px-5 py-20 text-center text-dim">Page not found</div>} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}
