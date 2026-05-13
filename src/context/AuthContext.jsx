import { createContext, useContext, useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

const AuthContext = createContext(null)

// PIN maestro del supervisor — en producción esto debería venir de la DB o env
const SUPERVISOR_MASTER_PIN = '0000'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const stored = sessionStorage.getItem('obras_user')
    if (stored) {
      try {
        setUser(JSON.parse(stored))
      } catch {
        sessionStorage.removeItem('obras_user')
      }
    }
    setLoading(false)
  }, [])

  async function login(operarioId, pin) {
    const { data, error } = await supabase
      .from('operarios')
      .select('*')
      .eq('id', operarioId)
      .eq('pin', pin)
      .single()

    if (error || !data) return { error: 'PIN incorrecto' }

    const userData = {
      id: data.id,
      nombre: data.nombre,
      rol: data.rol,
    }
    sessionStorage.setItem('obras_user', JSON.stringify(userData))
    setUser(userData)
    return { data: userData }
  }

  async function loginSupervisor(pin) {
    if (pin !== SUPERVISOR_MASTER_PIN) {
      return { error: 'PIN maestro incorrecto' }
    }
    const userData = { id: null, nombre: 'Supervisor', rol: 'supervisor' }
    sessionStorage.setItem('obras_user', JSON.stringify(userData))
    setUser(userData)
    return { data: userData }
  }

  function logout() {
    sessionStorage.removeItem('obras_user')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, loginSupervisor, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
