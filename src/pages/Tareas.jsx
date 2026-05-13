import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { CheckCircle, Circle, Plus } from 'lucide-react'

export default function Tareas() {
  const { user } = useAuth()
  const [obras, setObras] = useState([])
  const [selectedObra, setSelectedObra] = useState('')
  const [tareas, setTareas] = useState([])
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ descripcion: '', peso: '' })
  const [saving, setSaving] = useState(false)

  const canEdit = ['supervisor', 'encargado'].includes(user?.rol)

  useEffect(() => {
    supabase.from('obras').select('id, cod, nom').order('cod').then(({ data }) => setObras(data || []))
  }, [])

  useEffect(() => {
    if (!selectedObra) { setTareas([]); return }
    fetchTareas()
  }, [selectedObra])

  async function fetchTareas() {
    setLoading(true)
    const { data } = await supabase
      .from('tareas')
      .select('*')
      .eq('obra_id', selectedObra)
      .order('created_at')
    setTareas(data || [])
    setLoading(false)
  }

  async function toggleTarea(tarea) {
    await supabase
      .from('tareas')
      .update({
        completada: !tarea.completada,
        completada_por: !tarea.completada ? (user.id || null) : null,
        completada_at: !tarea.completada ? new Date().toISOString() : null,
      })
      .eq('id', tarea.id)
    fetchTareas()
    recalcularAvance()
  }

  async function recalcularAvance() {
    const { data } = await supabase.from('tareas').select('peso, completada').eq('obra_id', selectedObra)
    if (!data) return
    const total = data.reduce((acc, t) => acc + (t.peso || 0), 0)
    const completado = data.filter((t) => t.completada).reduce((acc, t) => acc + (t.peso || 0), 0)
    const avance = total > 0 ? Math.round((completado / total) * 100) : 0
    await supabase.from('obras').update({ avance }).eq('id', selectedObra)
  }

  async function handleSave() {
    if (!form.descripcion || !selectedObra) return
    setSaving(true)
    await supabase.from('tareas').insert({
      obra_id: selectedObra,
      descripcion: form.descripcion,
      peso: parseFloat(form.peso) || 0,
      completada: false,
    })
    setForm({ descripcion: '', peso: '' })
    setShowForm(false)
    setSaving(false)
    fetchTareas()
  }

  const pesoTotal = tareas.reduce((a, t) => a + (t.peso || 0), 0)

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-slate-800">Tareas</h2>
        {canEdit && selectedObra && (
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            <Plus size={16} />
            Nueva tarea
          </button>
        )}
      </div>

      <div className="mb-4">
        <select
          className="w-full md:w-72 border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-orange-400"
          value={selectedObra}
          onChange={(e) => setSelectedObra(e.target.value)}
        >
          <option value="">Seleccioná una obra...</option>
          {obras.map((o) => (
            <option key={o.id} value={o.id}>{o.cod} — {o.nom}</option>
          ))}
        </select>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl shadow-sm p-5 mb-6">
          <h3 className="font-semibold text-slate-800 mb-4">Nueva tarea</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Descripción *</label>
              <input
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                value={form.descripcion}
                onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
                placeholder="Descripción de la tarea"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Peso % <span className="text-slate-400">(total actual: {pesoTotal}%)</span>
              </label>
              <input
                type="number"
                min="0"
                max="100"
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                value={form.peso}
                onChange={(e) => setForm({ ...form, peso: e.target.value })}
                placeholder="0"
              />
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={handleSave}
              disabled={saving || !form.descripcion}
              className="bg-orange-500 hover:bg-orange-600 disabled:bg-slate-300 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            >
              {saving ? 'Guardando...' : 'Guardar'}
            </button>
            <button onClick={() => setShowForm(false)} className="px-4 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors">
              Cancelar
            </button>
          </div>
        </div>
      )}

      {loading && <div className="flex justify-center py-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500" /></div>}

      {!loading && selectedObra && (
        <div className="space-y-2">
          {tareas.length === 0 && (
            <div className="bg-white rounded-xl shadow-sm p-8 text-center text-slate-400">No hay tareas para esta obra.</div>
          )}
          {tareas.map((tarea) => (
            <div
              key={tarea.id}
              onClick={() => toggleTarea(tarea)}
              className="bg-white rounded-xl shadow-sm p-4 cursor-pointer hover:shadow-md transition-shadow flex items-center gap-4"
            >
              {tarea.completada ? (
                <CheckCircle size={22} className="text-green-500 flex-shrink-0" />
              ) : (
                <Circle size={22} className="text-slate-300 flex-shrink-0" />
              )}
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-medium ${tarea.completada ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                  {tarea.descripcion}
                </p>
              </div>
              <span className="text-xs text-slate-400 flex-shrink-0">{tarea.peso || 0}%</span>
            </div>
          ))}
        </div>
      )}

      {!selectedObra && !loading && (
        <div className="bg-white rounded-xl shadow-sm p-8 text-center text-slate-400">
          Seleccioná una obra para ver sus tareas.
        </div>
      )}
    </div>
  )
}
