import { useState, useEffect } from 'react'
import api from '../services/api'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'

const MESES = ['', 'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro']
const CORES_FUNIL = ['#3b82f6', '#6366f1', '#8b5cf6', '#a855f7', '#10b981']
const CORES_CANAL = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899']

const fmt = (v) => `R$ ${Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`

export default function DashTatico() {
  const [data, setData] = useState(null)
  const [ano, setAno] = useState('2026')
  const [mes, setMes] = useState('')
  const [loading, setLoading] = useState(true)

  const fetchData = async () => {
    setLoading(true)
    const { data: d } = await api.get('/dashboard/tatico', { params: { ano, mes: mes || undefined } })
    setData(d)
    setLoading(false)
  }

  useEffect(() => { fetchData() }, [ano, mes])

  if (loading || !data) return <p className="text-slate-500">Carregando dashboard...</p>

  const funilSteps = [
    { name: 'Leads', value: data.funil.leads },
    { name: 'Qualificacao', value: data.funil.qualificacao },
    { name: 'Agendadas', value: data.funil.agendadas },
    { name: 'Realizadas', value: data.funil.realizadas },
    { name: 'Vendas', value: data.funil.vendas },
  ]

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-slate-800">Dashboard Tatico</h2>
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

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        {[
          { label: 'Lead - Qualif.', value: data.taxas_conversao.lead_qualif },
          { label: 'Qualif. - Agend.', value: data.taxas_conversao.qualif_agendada },
          { label: 'Agend. - Realiz.', value: data.taxas_conversao.agendada_realizada },
          { label: 'Realiz. - Venda', value: data.taxas_conversao.realizada_venda },
          { label: 'Lead - Venda', value: data.taxas_conversao.lead_venda },
        ].map((t, i) => (
          <div key={i} className="bg-white rounded-xl shadow-sm p-4 text-center">
            <p className="text-xs text-slate-500 mb-1">{t.label}</p>
            <p className="text-xl font-bold text-slate-800">{t.value ? `${t.value}%` : '-'}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
        <h3 className="font-semibold text-slate-700 mb-4">Funil de Vendas Consolidado</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={funilSteps} layout="vertical" margin={{ left: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis type="number" tick={{ fontSize: 12 }} />
            <YAxis dataKey="name" type="category" tick={{ fontSize: 12 }} width={100} />
            <Tooltip />
            <Bar dataKey="value" name="Quantidade" radius={[0,4,4,0]}>
              {funilSteps.map((_, i) => <Cell key={i} fill={CORES_FUNIL[i]} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="font-semibold text-slate-700 mb-4">Leads por Canal</h3>
          {data.canais.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={data.canais}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="canal" tick={{ fontSize: 10 }} angle={-20} textAnchor="end" height={60} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="leads" name="Leads" radius={[4,4,0,0]}>
                  {data.canais.map((_, i) => <Cell key={i} fill={CORES_CANAL[i % CORES_CANAL.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="text-slate-400 text-sm">Sem dados de canais para este periodo</p>}
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="font-semibold text-slate-700 mb-4">Leads por Produto</h3>
          {data.produtos.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={data.produtos}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="produto" tick={{ fontSize: 9 }} angle={-25} textAnchor="end" height={80} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="leads" name="Leads" fill="#3b82f6" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="text-slate-400 text-sm">Sem dados de produtos para este periodo</p>}
        </div>
      </div>

      {data.canais.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100">
            <h3 className="font-semibold text-slate-700">Detalhamento por Canal</h3>
          </div>
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr>
                <th className="text-left px-6 py-3 text-sm font-medium text-slate-600">Canal</th>
                <th className="text-right px-6 py-3 text-sm font-medium text-slate-600">Leads</th>
                <th className="text-right px-6 py-3 text-sm font-medium text-slate-600">Investimento</th>
                <th className="text-right px-6 py-3 text-sm font-medium text-slate-600">CPL</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.canais.map((c, i) => (
                <tr key={i}>
                  <td className="px-6 py-3 text-sm text-slate-800 font-medium">{c.canal}</td>
                  <td className="px-6 py-3 text-sm text-slate-600 text-right">{c.leads}</td>
                  <td className="px-6 py-3 text-sm text-slate-600 text-right">{fmt(c.investimento)}</td>
                  <td className="px-6 py-3 text-sm text-slate-600 text-right">{fmt(c.cpl)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
