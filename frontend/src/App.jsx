import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './contexts/AuthContext'
import Layout from './components/Layout'
import Login from './pages/Login'
import Produtos from './pages/Produtos'
import Canais from './pages/Canais'
import Metas from './pages/Metas'
import Marketing from './pages/Marketing'
import FunilComercial from './pages/FunilComercial'
import Eventos from './pages/Eventos'
import Usuarios from './pages/Usuarios'
import DashEstrategico from './pages/DashEstrategico'
import DashTatico from './pages/DashTatico'
import DashOperacional from './pages/DashOperacional'

function PrivateRoute({ children }) {
  const { user } = useAuth()
  return user ? <Layout>{children}</Layout> : <Navigate to="/login" />
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<PrivateRoute><DashEstrategico /></PrivateRoute>} />
      <Route path="/tatico" element={<PrivateRoute><DashTatico /></PrivateRoute>} />
      <Route path="/operacional" element={<PrivateRoute><DashOperacional /></PrivateRoute>} />
      <Route path="/produtos" element={<PrivateRoute><Produtos /></PrivateRoute>} />
      <Route path="/canais" element={<PrivateRoute><Canais /></PrivateRoute>} />
      <Route path="/metas" element={<PrivateRoute><Metas /></PrivateRoute>} />
      <Route path="/marketing" element={<PrivateRoute><Marketing /></PrivateRoute>} />
      <Route path="/funil" element={<PrivateRoute><FunilComercial /></PrivateRoute>} />
      <Route path="/eventos" element={<PrivateRoute><Eventos /></PrivateRoute>} />
      <Route path="/usuarios" element={<PrivateRoute><Usuarios /></PrivateRoute>} />
    </Routes>
  )
}
