import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { HardHat, Users, CheckSquare, ShoppingCart } from 'lucide-react'

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="bg-white rounded-xl p-5 shadow-sm flex items-center gap-4">
      <div className={`${color} text-white rounded-lg p-3`}>
        <Icon size={24} />
      </div>
      <div>
        <p className="text-slate-500 text-sm">{label}</p>
        <p className="text-2xl font-bold text-slate-800">{value}</p>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const [stats, setStats] = useState({ obras: 0, operarios: 0, tareasPendientes: 0, pedidosPendientes: 0 })
  const [obras, setObras] = useState([])

  useEffect(() => {
    async function fetchData() {
      const [obrasRes, operariosRes, tareasRes, pedidosRes] = await Promise.all([
        supabase.from('obras').select('id, cod, nom, avance'),
        supabase.from('operarios').select('id', { count: 'exact', head: true }),
        supabase.from('tareas').select('id', { count: 'exact', head: true }).eq('completada', false),
        supabase.from('pedidos').select('id', { count: 'exact', head: true }).eq('estado', 'pendiente'),
      ])

      setObras(obrasRes.data || [])
      setStats({
        obras: obrasRes.data?.length ?? 0,
        operarios: operariosRes.count ?? 0,
        tareasPendientes: tareasRes.count ?? 0,
        pedidosPendientes: pedidosRes.count ?? 0,
      })
    }
    fetchData()
  }, [])

  return (
    <div>
      <h2 className="text-2xl font-bold text-slate-800 mb-6">Dashboard</h2>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon={HardHat} label="Obras activas" value={stats.obras} color="bg-orange-500" />
        <StatCard icon={Users} label="Operarios" value={stats.operarios} color="bg-blue-500" />
        <StatCard icon={CheckSquare} label="Tareas pendientes" value={stats.tareasPendientes} color="bg-yellow-500" />
        <StatCard icon={ShoppingCart} label="Pedidos pendientes" value={stats.pedidosPendientes} color="bg-red-500" />
      </div>

      <div className="bg-white rounded-xl shadow-sm p-5">
        <h3 className="font-semibold text-slate-800 mb-4">Avance de obras</h3>
        {obras.length === 0 && (
          <p className="text-slate-400 text-sm">No hay obras registradas.</p>
        )}
        <div className="space-y-4">
          {obras.map((obra) => (
            <div key={obra.id}>
              <div className="flex justify-between mb-1">
                <span className="text-sm font-medium text-slate-700">{obra.cod} — {obra.nom}</span>
                <span className="text-sm text-slate-500">{obra.avance ?? 0}%</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2">
                <div
                  className="bg-orange-500 h-2 rounded-full transition-all"
                  style={{ width: `${obra.avance ?? 0}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
