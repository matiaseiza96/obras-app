import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { Clock, Download, Plus } from 'lucide-react'

function diffHoras(inicio, fin) {
  if (!inicio || !fin) return '-'
  const ms = new Date(fin) - new Date(inicio)
  const h = Math.floor(ms / 3600000)
  const m = Math.floor((ms % 3600000) / 60000)
  return `${h}h ${m}m`
}

export default function Horas() {
  const { user } = useAuth()
  const [obras, setObras] = useState([])
  const [operarios, setOperarios] = useState([])
  const [horas, setHoras] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ obra_id: '', operario_id: '', hora_inicio: '', hora_fin: '', notas: '' })
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [filterObra, setFilterObra] = useState('')

  const isSupervisorOrEncargado = ['supervisor', 'encargado'].includes(user?.rol)
  // Para operarios normales, el operario_id siempre es su propio UUID
  const defaultOperarioId = user?.id || ''

  useEffect(() => {
    Promise.all([
      supabase.from('obras').select('id, cod, nom').order('cod'),
      supabase.from('operarios').select('id, nombre').order('nombre'),
    ]).then(([obrasRes, opRes]) => {
      setObras(obrasRes.data || [])
      setOperarios(opRes.data || [])
    })
  }, [])

  useEffect(() => {
    fetchHoras()
  }, [filterObra])

  async function fetchHoras() {
    setLoading(true)
    let q = supabase
      .from('horas')
      .select('*, obras(cod, nom), operarios(nombre)')
      .order('hora_inicio', { ascending: false })

    if (!isSupervisorOrEncargado) q = q.eq('operario_id', user.id)
    if (filterObra) q = q.eq('obra_id', filterObra)

    const { data } = await q
    setHoras(data || [])
    setLoading(false)
  }

  async function handleSave() {
    setFormError('')
    const operarioId = isSupervisorOrEncargado ? form.operario_id : defaultOperarioId
    if (!form.obra_id || !form.hora_inicio) return
    if (!operarioId) {
      setFormError('Seleccioná un operario.')
      return
    }
    setSaving(true)
    const { error } = await supabase.from('horas').insert({
      obra_id: form.obra_id,
      operario_id: operarioId,
      hora_inicio: form.hora_inicio,
      hora_fin: form.hora_fin || null,
      notas: form.notas || null,
    })
    setSaving(false)
    if (error) { setFormError(error.message); return }
    setForm({ obra_id: '', operario_id: '', hora_inicio: '', hora_fin: '', notas: '' })
    setShowForm(false)
    fetchHoras()
  }

  async function exportExcel() {
    const { default: ExcelJS } = await import('exceljs')
    const wb = new ExcelJS.Workbook()
    const ws = wb.addWorksheet('Horas')
    ws.columns = [
      { header: 'Obra', key: 'obra', width: 20 },
      { header: 'Operario', key: 'operario', width: 20 },
      { header: 'Inicio', key: 'inicio', width: 20 },
      { header: 'Fin', key: 'fin', width: 20 },
      { header: 'Total', key: 'total', width: 12 },
      { header: 'Notas', key: 'notas', width: 30 },
    ]
    horas.forEach((h) => {
      ws.addRow({
        obra: h.obras ? `${h.obras.cod} — ${h.obras.nom}` : '',
        operario: h.operarios?.nombre || '',
        inicio: h.hora_inicio ? new Date(h.hora_inicio).toLocaleString('es-AR') : '',
        fin: h.hora_fin ? new Date(h.hora_fin).toLocaleString('es-AR') : '',
        total: diffHoras(h.hora_inicio, h.hora_fin),
        notas: h.notas || '',
      })
    })
    const buffer = await wb.xlsx.writeBuffer()
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'horas.xlsx'
    a.click()
    URL.revokeObjectURL(url)
  }

  async function exportPDF() {
    const { default: jsPDF } = await import('jspdf')
    const { default: autoTable } = await import('jspdf-autotable')
    const doc = new jsPDF()
    doc.text('Registro de Horas', 14, 14)
    autoTable(doc, {
      startY: 22,
      head: [['Obra', 'Operario', 'Inicio', 'Fin', 'Total', 'Notas']],
      body: horas.map((h) => [
        h.obras ? `${h.obras.cod}` : '',
        h.operarios?.nombre || '',
        h.hora_inicio ? new Date(h.hora_inicio).toLocaleString('es-AR') : '',
        h.hora_fin ? new Date(h.hora_fin).toLocaleString('es-AR') : '',
        diffHoras(h.hora_inicio, h.hora_fin),
        h.notas || '',
      ]),
    })
    doc.save('horas.pdf')
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-slate-800">Horas</h2>
        <div className="flex gap-2">
          <button onClick={exportExcel} className="flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-600 hover:bg-slate-50 transition-colors">
            <Download size={14} /> Excel
          </button>
          <button onClick={exportPDF} className="flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-600 hover:bg-slate-50 transition-colors">
            <Download size={14} /> PDF
          </button>
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            <Plus size={16} /> Registrar
          </button>
        </div>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl shadow-sm p-5 mb-6">
          <h3 className="font-semibold text-slate-800 mb-4">Registrar horas</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Obra *</label>
              <select className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" value={form.obra_id} onChange={(e) => setForm({ ...form, obra_id: e.target.value })}>
                <option value="">Seleccioná...</option>
                {obras.map((o) => <option key={o.id} value={o.id}>{o.cod} — {o.nom}</option>)}
              </select>
            </div>
            {isSupervisorOrEncargado && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Operario *</label>
                <select className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" value={form.operario_id} onChange={(e) => setForm({ ...form, operario_id: e.target.value })}>
                  <option value="">Seleccioná...</option>
                  {operarios.map((o) => <option key={o.id} value={o.id}>{o.nombre}</option>)}
                </select>
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Hora inicio *</label>
              <input type="datetime-local" className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" value={form.hora_inicio} onChange={(e) => setForm({ ...form, hora_inicio: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Hora fin</label>
              <input type="datetime-local" className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" value={form.hora_fin} onChange={(e) => setForm({ ...form, hora_fin: e.target.value })} />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Notas</label>
              <input className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" value={form.notas} onChange={(e) => setForm({ ...form, notas: e.target.value })} placeholder="Opcional" />
            </div>
          </div>
          {formError && <p className="text-red-500 text-sm mb-3">{formError}</p>}
          <div className="flex gap-3">
            <button onClick={handleSave} disabled={saving || !form.obra_id || !form.hora_inicio} className="bg-orange-500 hover:bg-orange-600 disabled:bg-slate-300 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
              {saving ? 'Guardando...' : 'Guardar'}
            </button>
            <button onClick={() => { setShowForm(false); setFormError('') }} className="px-4 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors">Cancelar</button>
          </div>
        </div>
      )}

      <div className="mb-4">
        <select className="w-full md:w-64 border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-orange-400" value={filterObra} onChange={(e) => setFilterObra(e.target.value)}>
          <option value="">Todas las obras</option>
          {obras.map((o) => <option key={o.id} value={o.id}>{o.cod} — {o.nom}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500" /></div>
      ) : (
        <div className="space-y-2">
          {horas.length === 0 && (
            <div className="bg-white rounded-xl shadow-sm p-8 text-center text-slate-400">No hay registros de horas.</div>
          )}
          {horas.map((h) => (
            <div key={h.id} className="bg-white rounded-xl shadow-sm p-4 flex items-center gap-4">
              <Clock size={20} className="text-orange-400 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-800">
                  {h.obras ? `${h.obras.cod} — ${h.obras.nom}` : 'Sin obra'}
                </p>
                <p className="text-xs text-slate-400">
                  {h.operarios?.nombre} · {h.hora_inicio ? new Date(h.hora_inicio).toLocaleString('es-AR') : ''}
                  {h.hora_fin ? ` → ${new Date(h.hora_fin).toLocaleString('es-AR')}` : ' (en curso)'}
                </p>
                {h.notas && <p className="text-xs text-slate-400 mt-0.5">{h.notas}</p>}
              </div>
              <span className="text-sm font-semibold text-slate-700 flex-shrink-0">{diffHoras(h.hora_inicio, h.hora_fin)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
