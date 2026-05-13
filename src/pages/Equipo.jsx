import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { Users, Plus, Trash2 } from 'lucide-react'

const ROLES = ['operario', 'encargado', 'supervisor']

const rolColors = {
  operario: 'bg-slate-100 text-slate-600',
  encargado: 'bg-blue-100 text-blue-700',
  supervisor: 'bg-orange-100 text-orange-700',
}

export default function Equipo() {
  const [operarios, setOperarios] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ nombre: '', rol: 'operario', pin: '' })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchOperarios()
  }, [])

  async function fetchOperarios() {
    setLoading(true)
    const { data } = await supabase.from('operarios').select('*').order('nombre')
    setOperarios(data || [])
    setLoading(false)
  }

  async function handleSave() {
    if (!form.nombre || form.pin.length !== 4) {
      setError('Nombre y PIN de 4 dígitos son obligatorios.')
      return
    }
    setSaving(true)
    setError('')
    const { error: err } = await supabase.from('operarios').insert({
      nombre: form.nombre,
      rol: form.rol,
      pin: form.pin,
    })
    setSaving(false)
    if (err) {
      setError(err.message)
      return
    }
    setForm({ nombre: '', rol: 'operario', pin: '' })
    setShowForm(false)
    fetchOperarios()
  }

  async function handleDelete(id) {
    if (!confirm('¿Eliminar este operario?')) return
    await supabase.from('operarios').delete().eq('id', id)
    fetchOperarios()
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-slate-800">Equipo</h2>
        <button
          onClick={() => { setShowForm(!showForm); setError('') }}
          className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          <Plus size={16} />
          Agregar operario
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl shadow-sm p-5 mb-6">
          <h3 className="font-semibold text-slate-800 mb-4">Nuevo operario</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Nombre *</label>
              <input
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                value={form.nombre}
                onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                placeholder="Nombre completo"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Rol</label>
              <select
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                value={form.rol}
                onChange={(e) => setForm({ ...form, rol: e.target.value })}
              >
                {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">PIN (4 dígitos) *</label>
              <input
                type="password"
                maxLength={4}
                pattern="\d{4}"
                inputMode="numeric"
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                value={form.pin}
                onChange={(e) => setForm({ ...form, pin: e.target.value.replace(/\D/g, '').slice(0, 4) })}
                placeholder="****"
              />
            </div>
          </div>
          {error && <p className="text-red-500 text-sm mb-3">{error}</p>}
          <div className="flex gap-3">
            <button onClick={handleSave} disabled={saving} className="bg-orange-500 hover:bg-orange-600 disabled:bg-slate-300 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
              {saving ? 'Guardando...' : 'Guardar'}
            </button>
            <button onClick={() => setShowForm(false)} className="px-4 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors">Cancelar</button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500" /></div>
      ) : (
        <div className="space-y-2">
          {operarios.length === 0 && <div className="bg-white rounded-xl shadow-sm p-8 text-center text-slate-400">No hay operarios registrados.</div>}
          {operarios.map((op) => (
            <div key={op.id} className="bg-white rounded-xl shadow-sm p-4 flex items-center gap-4">
              <div className="bg-slate-100 rounded-full p-2">
                <Users size={18} className="text-slate-500" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-800">{op.nombre}</p>
                <p className="text-xs text-slate-400">PIN: {'●'.repeat(4)}</p>
              </div>
              <span className={`text-xs font-medium px-2 py-1 rounded-full ${rolColors[op.rol] || 'bg-slate-100 text-slate-600'}`}>
                {op.rol}
              </span>
              <button
                onClick={() => handleDelete(op.id)}
                className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
