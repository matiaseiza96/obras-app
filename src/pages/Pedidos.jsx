import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { ShoppingCart, Plus } from 'lucide-react'

const ESTADOS = ['pendiente', 'aprobado', 'entregado', 'cancelado']

const estadoColors = {
  pendiente: 'bg-yellow-100 text-yellow-700',
  aprobado: 'bg-blue-100 text-blue-700',
  entregado: 'bg-green-100 text-green-700',
  cancelado: 'bg-red-100 text-red-700',
}

export default function Pedidos() {
  const { user } = useAuth()
  const [obras, setObras] = useState([])
  const [pedidos, setPedidos] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ obra_id: '', material: '', cantidad: '', unidad: '', notas: '' })
  const [saving, setSaving] = useState(false)
  const [filterObra, setFilterObra] = useState('')
  const [filterEstado, setFilterEstado] = useState('')

  const isSupervisor = ['supervisor', 'encargado'].includes(user?.rol)

  useEffect(() => {
    supabase.from('obras').select('id, cod, nom').order('cod').then(({ data }) => setObras(data || []))
  }, [])

  useEffect(() => {
    fetchPedidos()
  }, [filterObra, filterEstado])

  async function fetchPedidos() {
    setLoading(true)
    let q = supabase
      .from('pedidos')
      .select('*, obras(cod, nom)')
      .order('created_at', { ascending: false })
    if (filterObra) q = q.eq('obra_id', filterObra)
    if (filterEstado) q = q.eq('estado', filterEstado)
    const { data } = await q
    setPedidos(data || [])
    setLoading(false)
  }

  async function handleSave() {
    if (!form.obra_id || !form.material) return
    setSaving(true)
    await supabase.from('pedidos').insert({
      obra_id: form.obra_id,
      material: form.material,
      cantidad: form.cantidad || null,
      unidad: form.unidad || null,
      notas: form.notas || null,
      estado: 'pendiente',
      solicitado_por: user.id || null,
    })
    setForm({ obra_id: '', material: '', cantidad: '', unidad: '', notas: '' })
    setShowForm(false)
    setSaving(false)
    fetchPedidos()
  }

  async function cambiarEstado(pedido, estado) {
    await supabase.from('pedidos').update({ estado }).eq('id', pedido.id)
    fetchPedidos()
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-slate-800">Pedidos</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          <Plus size={16} />
          Nuevo pedido
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl shadow-sm p-5 mb-6">
          <h3 className="font-semibold text-slate-800 mb-4">Nuevo pedido de material</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Obra *</label>
              <select className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" value={form.obra_id} onChange={(e) => setForm({ ...form, obra_id: e.target.value })}>
                <option value="">Seleccioná...</option>
                {obras.map((o) => <option key={o.id} value={o.id}>{o.cod} — {o.nom}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Material *</label>
              <input className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" value={form.material} onChange={(e) => setForm({ ...form, material: e.target.value })} placeholder="Ej: Cemento Portland" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Cantidad</label>
              <input type="number" min="0" className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" value={form.cantidad} onChange={(e) => setForm({ ...form, cantidad: e.target.value })} placeholder="0" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Unidad</label>
              <input className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" value={form.unidad} onChange={(e) => setForm({ ...form, unidad: e.target.value })} placeholder="bolsas, kg, m2, etc." />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Notas</label>
              <input className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" value={form.notas} onChange={(e) => setForm({ ...form, notas: e.target.value })} placeholder="Opcional" />
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={handleSave} disabled={saving || !form.obra_id || !form.material} className="bg-orange-500 hover:bg-orange-600 disabled:bg-slate-300 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
              {saving ? 'Guardando...' : 'Guardar'}
            </button>
            <button onClick={() => setShowForm(false)} className="px-4 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors">Cancelar</button>
          </div>
        </div>
      )}

      <div className="flex gap-3 mb-4 flex-wrap">
        <select className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-orange-400" value={filterObra} onChange={(e) => setFilterObra(e.target.value)}>
          <option value="">Todas las obras</option>
          {obras.map((o) => <option key={o.id} value={o.id}>{o.cod} — {o.nom}</option>)}
        </select>
        <select className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-orange-400" value={filterEstado} onChange={(e) => setFilterEstado(e.target.value)}>
          <option value="">Todos los estados</option>
          {ESTADOS.map((e) => <option key={e} value={e}>{e}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500" /></div>
      ) : (
        <div className="space-y-2">
          {pedidos.length === 0 && <div className="bg-white rounded-xl shadow-sm p-8 text-center text-slate-400">No hay pedidos registrados.</div>}
          {pedidos.map((p) => (
            <div key={p.id} className="bg-white rounded-xl shadow-sm p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <ShoppingCart size={18} className="text-slate-400 flex-shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-800">{p.material}</p>
                    <p className="text-xs text-slate-400">
                      {p.obras ? `${p.obras.cod} · ` : ''}{p.cantidad && p.unidad ? `${p.cantidad} ${p.unidad}` : p.cantidad || ''}
                    </p>
                    {p.notas && <p className="text-xs text-slate-400 mt-0.5">{p.notas}</p>}
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className={`text-xs font-medium px-2 py-1 rounded-full ${estadoColors[p.estado] || 'bg-slate-100 text-slate-600'}`}>
                    {p.estado}
                  </span>
                  {isSupervisor && (
                    <select
                      className="text-xs border border-slate-200 rounded px-2 py-1 text-slate-600 focus:outline-none"
                      value={p.estado}
                      onChange={(e) => cambiarEstado(p, e.target.value)}
                      onClick={(e) => e.stopPropagation()}
                    >
                      {ESTADOS.map((e) => <option key={e} value={e}>{e}</option>)}
                    </select>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
