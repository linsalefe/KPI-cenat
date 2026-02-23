import { useState, useEffect } from 'react'
import api from '../services/api'
import { DollarSign, Users, TrendingUp, Target, BarChart3, ShoppingCart } from 'lucide-react'
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import AlertasMetas from '../components/AlertasMetas'

const MESES = ['', 'Janeiro', 'Fevereiro', 'Marco', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro']

function Card({ title, value, subtitle, icon: Icon, color }) {
  const colors = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    purple: 'bg-purple-50 text-purple-600',
    orange: 'bg-orange-50 text-orange-600',
    red: 'bg-red-50 text-red-600',
    cyan: 'bg-cyan-50 text-cyan-600',
  }
  return (
    <div className="bg-white rounded-xl shadow-sm p-5">
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm text-slate-500">{title}</p>
        <div className={`p-2 rounded-lg ${colors[color]}`}><Icon size={18} /></div>
      </div>
      <p className="text-2xl font-bold text-slate-800">{value}</p>
      {subtitle && <p className="text-xs text-slate-400 mt-1">{subtitle}</p>}
    </div>
  )
}

const fmt = (v) => `R$ ${Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`

export default function DashEstrategico() {
  const [data, setData] = useState(null)
  const [ano, setAno] = useState('2026')
  const [mes, setMes] = useState('')
  const [loading, setLoading] = useState(true)

  const fetchData = async () => {
    setLoading(true)
    const { data: d } = await api.get('/dashboard/estrategico', { params: { ano, mes: mes || undefined } })
    setData(d)
    setLoading(false)
  }

  useEffect(() => { fetchData() }, [ano, mes])

  if (loading || !data) return <p className="text-slate-500">Carregando dashboard...</p>

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-slate-800">Dashboard Estrategico</h2>
        <div className="flex gap-3">
          <select value={ano} onChange={(e) => setAno(e.target.value)} className="border border-slate-300 rounded-lg px-3 py-2 text-sm">
            <option value="2025">2025</option>
            <option value="2026">2026</option>
          </select>
          <select value={mes} onChange={(e) => setMes(e.target.value)} className="border border-slate-300 rounded-lg px-3 py-2 text-sm">
            <option value="">Ano Todo</option>
            {MESES.slice(1).map((m, i) => <option key={i+1} value={i+1}>{m}</option>)}
          </select>
        </div>
      </div>

      <AlertasMetas ano={ano} mes={mes} />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card title="Receita Total" value={fmt(data.receita_total)} icon={DollarSign} color="green" />
        <Card title="Vendas" value={data.vendas_total} icon={ShoppingCart} color="blue" />
        <Card title="Leads" value={data.leads_total} icon={Users} color="purple" />
        <Card title="Ticket Medio" value={fmt(data.ticket_medio)} icon={TrendingUp} color="orange" />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card title="Investimento" value={fmt(data.investimento_total)} icon={BarChart3} color="red" />
        <Card title="CAC" value={fmt(data.cac)} subtitle="Custo por aquisicao" icon={Target} color="cyan" />
        <Card title="CPL Medio" value={fmt(data.cpl_medio)} subtitle="Custo por lead" icon={Target} color="orange" />
        <Card title="ROI" value={`${data.roi}%`} subtitle="Retorno sobre investimento" icon={TrendingUp} color="green" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="font-semibold text-slate-700 mb-4">Receita por Mes</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data.grafico_receita}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="mes" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `${(v/1000).toFixed(0)}k`} />
              <Tooltip formatter={(v) => fmt(v)} />
              <Bar dataKey="receita" fill="#3b82f6" name="Receita" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="font-semibold text-slate-700 mb-4">Vendas por Mes</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data.grafico_receita}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="mes" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="vendas" fill="#10b981" name="Vendas" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 lg:col-span-2">
          <h3 className="font-semibold text-slate-700 mb-4">Leads por Mes</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data.grafico_investimento}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="mes" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="leads" stroke="#8b5cf6" strokeWidth={2} name="Leads" dot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
