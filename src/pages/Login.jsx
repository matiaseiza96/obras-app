import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import { HardHat } from 'lucide-react'

export default function Login() {
  const { login, loginSupervisor, user } = useAuth()
  const navigate = useNavigate()

  const [operarios, setOperarios] = useState([])
  const [selectedId, setSelectedId] = useState('')
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [mode, setMode] = useState('operario') // 'operario' | 'supervisor'

  useEffect(() => {
    if (user) navigate('/', { replace: true })
  }, [user, navigate])

  useEffect(() => {
    supabase
      .from('operarios')
      .select('id, nombre, rol')
      .order('nombre')
      .then(({ data }) => setOperarios(data || []))
  }, [])

  function handlePinKey(digit) {
    if (pin.length < 4) setPin((p) => p + digit)
  }

  function handlePinDelete() {
    setPin((p) => p.slice(0, -1))
  }

  async function handleSubmit() {
    if (pin.length !== 4) return
    setLoading(true)
    setError('')

    let result
    if (mode === 'supervisor') {
      result = await loginSupervisor(pin)
    } else {
      if (!selectedId) {
        setError('Seleccioná un operario')
        setLoading(false)
        return
      }
      result = await login(selectedId, pin)
    }

    setLoading(false)
    if (result.error) {
      setError(result.error)
      setPin('')
    } else {
      navigate('/')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
      <div className="bg-white rounded-2xl shadow-lg w-full max-w-sm p-8">
        <div className="flex flex-col items-center mb-6">
          <div className="bg-orange-500 text-white rounded-full p-3 mb-3">
            <HardHat size={32} />
          </div>
          <h1 className="text-2xl font-bold text-slate-800">Obras App</h1>
          <p className="text-slate-500 text-sm mt-1">Gestión de obras de construcción</p>
        </div>

        <div className="flex rounded-lg bg-slate-100 p-1 mb-6">
          <button
            className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${
              mode === 'operario' ? 'bg-white shadow text-slate-800' : 'text-slate-500'
            }`}
            onClick={() => { setMode('operario'); setPin(''); setError('') }}
          >
            Operario
          </button>
          <button
            className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${
              mode === 'supervisor' ? 'bg-white shadow text-slate-800' : 'text-slate-500'
            }`}
            onClick={() => { setMode('supervisor'); setPin(''); setError('') }}
          >
            Supervisor
          </button>
        </div>

        {mode === 'operario' && (
          <div className="mb-4">
            <label className="block text-sm font-medium text-slate-700 mb-1">Nombre</label>
            <select
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-400"
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
            >
              <option value="">Seleccioná tu nombre...</option>
              {operarios.map((op) => (
                <option key={op.id} value={op.id}>
                  {op.nombre} ({op.rol})
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="mb-4">
          <label className="block text-sm font-medium text-slate-700 mb-2">PIN (4 dígitos)</label>
          <div className="flex gap-3 justify-center mb-4">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="w-12 h-12 border-2 border-slate-300 rounded-lg flex items-center justify-center text-2xl font-bold text-slate-800"
              >
                {pin[i] ? '●' : ''}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
              <button
                key={d}
                onClick={() => handlePinKey(String(d))}
                className="py-3 rounded-lg bg-slate-100 hover:bg-slate-200 active:bg-slate-300 text-slate-800 font-semibold text-lg transition-colors"
              >
                {d}
              </button>
            ))}
            <button
              onClick={handlePinDelete}
              className="py-3 rounded-lg bg-slate-100 hover:bg-slate-200 active:bg-slate-300 text-slate-500 font-semibold transition-colors"
            >
              ⌫
            </button>
            <button
              onClick={() => handlePinKey('0')}
              className="py-3 rounded-lg bg-slate-100 hover:bg-slate-200 active:bg-slate-300 text-slate-800 font-semibold text-lg transition-colors"
            >
              0
            </button>
            <div />
          </div>
        </div>

        {error && (
          <p className="text-red-500 text-sm text-center mb-3">{error}</p>
        )}

        <button
          onClick={handleSubmit}
          disabled={pin.length !== 4 || loading}
          className="w-full py-3 bg-orange-500 hover:bg-orange-600 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-colors"
        >
          {loading ? 'Ingresando...' : 'Ingresar'}
        </button>
      </div>
    </div>
  )
}
