import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { Package, Plus } from 'lucide-react'

export default function Stock() {
  const { user } = useAuth()
  const [obras, setObras] = useState([])
  const [selectedObra, setSelectedObra] = useState('')
  const [stock, setStock] = useState([])
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ herramienta: '', cantidad: '', estado: 'disponible' })
  const [saving, setSaving] = useState(false)

  const canEdit = ['supervisor', 'encargado'].includes(user?.rol)

  useEffect(() => {
    supabase.from('obras').select('id, cod, nom').order('cod').then(({ data }) => setObras(data || []))
  }, [])

  useEffect(() => {
    if (!selectedObra) { setStock([]); return }
    fetchStock()
  }, [selectedObra])

  async function fetchStock() {
    setLoading(true)
    const { data } = await supabase.from('stock').select('*').eq('obra_id', selectedObra).order('herramienta')
    setStock(data || [])
    setLoading(false)
  }

  async function handleSave() {
    if (!form.herramienta || !selectedObra) return
    setSaving(true)
    await supabase.from('stock').insert({
      obra_id: selectedObra,
      herramienta: form.herramienta,
      cantidad: parseInt(form.cantidad) || 1,
      estado: form.estado,
    })
    setForm({ herramienta: '', cantidad: '', estado: 'disponible' })
    setShowForm(false)
    setSaving(false)
    fetchStock()
  }

  const estados = {
    disponible: 'bg-green-100 text-green-700',
    en_uso: 'bg-yellow-100 text-yellow-700',
    roto: 'bg-red-100 text-red-700',
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-slate-800">Stock</h2>
        {canEdit && selectedObra && (
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            <Plus size={16} />
            Agregar herramienta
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
          {obras.map((o) => <option key={o.id} value={o.id}>{o.cod} — {o.nom}</option>)}
        </select>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl shadow-sm p-5 mb-6">
          <h3 className="font-semibold text-slate-800 mb-4">Nueva herramienta</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Herramienta *</label>
              <input className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" value={form.herramienta} onChange={(e) => setForm({ ...form, herramienta: e.target.value })} placeholder="Ej: Taladro rotopercutor" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Cantidad</label>
              <input type="number" min="1" className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" value={form.cantidad} onChange={(e) => setForm({ ...form, cantidad: e.target.value })} placeholder="1" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Estado</label>
              <select className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" value={form.estado} onChange={(e) => setForm({ ...form, estado: e.target.value })}>
                <option value="disponible">Disponible</option>
                <option value="en_uso">En uso</option>
                <option value="roto">Roto</option>
              </select>
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={handleSave} disabled={saving || !form.herramienta} className="bg-orange-500 hover:bg-orange-600 disabled:bg-slate-300 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
              {saving ? 'Guardando...' : 'Guardar'}
            </button>
            <button onClick={() => setShowForm(false)} className="px-4 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors">Cancelar</button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500" /></div>
      ) : !selectedObra ? (
        <div className="bg-white rounded-xl shadow-sm p-8 text-center text-slate-400">Seleccioná una obra para ver el stock.</div>
      ) : (
        <div className="space-y-2">
          {stock.length === 0 && <div className="bg-white rounded-xl shadow-sm p-8 text-center text-slate-400">No hay herramientas registradas para esta obra.</div>}
          {stock.map((item) => (
            <div key={item.id} className="bg-white rounded-xl shadow-sm p-4 flex items-center gap-4">
              <Package size={20} className="text-slate-400 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-800">{item.herramienta}</p>
                <p className="text-xs text-slate-400">Cantidad: {item.cantidad}</p>
              </div>
              <span className={`text-xs font-medium px-2 py-1 rounded-full ${estados[item.estado] || 'bg-slate-100 text-slate-600'}`}>
                {item.estado?.replace('_', ' ')}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
