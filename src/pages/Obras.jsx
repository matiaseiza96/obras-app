import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { Plus } from 'lucide-react'

export default function Obras() {
  const { user } = useAuth()
  const [obras, setObras] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ cod: '', nom: '', dir: '' })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const canEdit = ['supervisor', 'encargado'].includes(user?.rol)

  useEffect(() => {
    fetchObras()
  }, [])

  async function fetchObras() {
    setLoading(true)
    const { data, error } = await supabase.from('obras').select('*').order('cod')
    if (error) console.error('fetchObras:', error)
    setObras(data || [])
    setLoading(false)
  }

  async function handleSave() {
    if (!form.cod || !form.nom) return
    setSaving(true)
    setError('')
    const { error } = await supabase.from('obras').insert({
      cod: form.cod.trim(),
      nom: form.nom.trim(),
      dir: form.dir.trim() || null,
      avance: 0,
    })
    setSaving(false)
    if (error) {
      setError(error.code === '23505' ? 'Ya existe una obra con ese código.' : error.message)
      return
    }
    setForm({ cod: '', nom: '', dir: '' })
    setShowForm(false)
    fetchObras()
  }

  if (loading) {
    return <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500" /></div>
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-slate-800">Obras</h2>
        {canEdit && (
          <button
            onClick={() => { setShowForm(!showForm); setError('') }}
            className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            <Plus size={16} />
            Nueva obra
          </button>
        )}
      </div>

      {showForm && (
        <div className="bg-white rounded-xl shadow-sm p-5 mb-6">
          <h3 className="font-semibold text-slate-800 mb-4">Nueva obra</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Código *</label>
              <input
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                value={form.cod}
                onChange={(e) => setForm({ ...form, cod: e.target.value })}
                placeholder="Ej: OBR-001"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Nombre *</label>
              <input
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                value={form.nom}
                onChange={(e) => setForm({ ...form, nom: e.target.value })}
                placeholder="Nombre de la obra"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Dirección</label>
              <input
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                value={form.dir}
                onChange={(e) => setForm({ ...form, dir: e.target.value })}
                placeholder="Dirección"
              />
            </div>
          </div>
          {error && <p className="text-red-500 text-sm mb-3">{error}</p>}
          <div className="flex gap-3">
            <button
              onClick={handleSave}
              disabled={saving || !form.cod || !form.nom}
              className="bg-orange-500 hover:bg-orange-600 disabled:bg-slate-300 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            >
              {saving ? 'Guardando...' : 'Guardar'}
            </button>
            <button
              onClick={() => { setShowForm(false); setError('') }}
              className="px-4 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {obras.length === 0 && (
          <div className="bg-white rounded-xl shadow-sm p-8 text-center text-slate-400">
            No hay obras registradas.
          </div>
        )}
        {obras.map((obra) => (
          <div
            key={obra.id}
            className="bg-white rounded-xl shadow-sm p-5 flex items-center justify-between"
          >
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-mono bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                  {obra.cod}
                </span>
              </div>
              <p className="font-semibold text-slate-800 truncate">{obra.nom}</p>
              {obra.dir && <p className="text-sm text-slate-400 truncate">{obra.dir}</p>}
              <div className="mt-2 w-full bg-slate-100 rounded-full h-1.5">
                <div
                  className="bg-orange-500 h-1.5 rounded-full"
                  style={{ width: `${obra.avance ?? 0}%` }}
                />
              </div>
            </div>
            <div className="ml-4">
              <span className="text-sm font-medium text-slate-600">{obra.avance ?? 0}%</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
