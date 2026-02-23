import { useState, useEffect } from 'react'
import api from '../services/api'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'

const MESES = ['', 'Janeiro', 'Fevereiro', 'Marco', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro']

const fmt = (v) => `R$ ${Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`

export default function DashOperacional() {
  const [data, setData] = useState(null)
  const [ano, setAno] = useState('2026')
  const [mes, setMes] = useState('')
  const [loading, setLoading] = useState(true)

  const fetchData = async () => {
    setLoading(true)
    const { data: d } = await api.get('/dashboard/operacional', { params: { ano, mes: mes || undefined } })
    setData(d)
    setLoading(false)
  }

  useEffect(() => { fetchData() }, [ano, mes])

  if (loading || !data) return <p className="text-slate-500">Carregando dashboard...</p>

  const topProdutos = [...data.produtos_funil].sort((a, b) => b.receita - a.receita).slice(0, 10)

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-slate-800">Dashboard Operacional</h2>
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

      {/* Grafico Vendas vs Meta por Produto */}
      {topProdutos.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <h3 className="font-semibold text-slate-700 mb-4">Receita por Produto</h3>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={topProdutos}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="produto" tick={{ fontSize: 9 }} angle={-25} textAnchor="end" height={80} />
              <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `${(v/1000).toFixed(0)}k`} />
              <Tooltip formatter={(v) => fmt(v)} />
              <Legend />
              <Bar dataKey="receita" name="Receita" fill="#3b82f6" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Tabela completa por produto */}
      <div className="bg-white rounded-xl shadow-sm overflow-x-auto">
        <div className="px-6 py-4 border-b border-slate-100">
          <h3 className="font-semibold text-slate-700">Funil por Produto</h3>
        </div>
        <table className="w-full">
          <thead className="bg-slate-50">
            <tr>
              <th className="text-left px-3 py-3 text-xs font-medium text-slate-600">Produto</th>
              <th className="text-right px-3 py-3 text-xs font-medium text-slate-600">Leads</th>
              <th className="text-right px-3 py-3 text-xs font-medium text-slate-600">Qualif.</th>
              <th className="text-right px-3 py-3 text-xs font-medium text-slate-600">Agend.</th>
              <th className="text-right px-3 py-3 text-xs font-medium text-slate-600">Realiz.</th>
              <th className="text-right px-3 py-3 text-xs font-medium text-slate-600">Vendas</th>
              <th className="text-right px-3 py-3 text-xs font-medium text-slate-600">Receita</th>
              <th className="text-right px-3 py-3 text-xs font-medium text-slate-600">Conv. %</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.produtos_funil.map((p, i) => (
              <tr key={i}>
                <td className="px-3 py-3 text-sm text-slate-800 font-medium">{p.produto}</td>
                <td className="px-3 py-3 text-sm text-slate-600 text-right">{p.leads}</td>
                <td className="px-3 py-3 text-sm text-slate-600 text-right">{p.qualificacao}</td>
                <td className="px-3 py-3 text-sm text-slate-600 text-right">{p.agendadas}</td>
                <td className="px-3 py-3 text-sm text-slate-600 text-right">{p.realizadas}</td>
                <td className="px-3 py-3 text-sm text-slate-600 text-right font-semibold">{p.vendas}</td>
                <td className="px-3 py-3 text-sm text-slate-600 text-right">{fmt(p.receita)}</td>
                <td className="px-3 py-3 text-right">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${p.taxa_conversao >= 15 ? 'bg-green-100 text-green-700' : p.taxa_conversao >= 10 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>
                    {p.taxa_conversao}%
                  </span>
                </td>
              </tr>
            ))}
            {/* Totais */}
            <tr className="bg-slate-50 font-bold">
              <td className="px-3 py-3 text-sm text-slate-800">TOTAL</td>
              <td className="px-3 py-3 text-sm text-slate-800 text-right">{data.produtos_funil.reduce((s, p) => s + p.leads, 0)}</td>
              <td className="px-3 py-3 text-sm text-slate-800 text-right">{data.produtos_funil.reduce((s, p) => s + p.qualificacao, 0)}</td>
              <td className="px-3 py-3 text-sm text-slate-800 text-right">{data.produtos_funil.reduce((s, p) => s + p.agendadas, 0)}</td>
              <td className="px-3 py-3 text-sm text-slate-800 text-right">{data.produtos_funil.reduce((s, p) => s + p.realizadas, 0)}</td>
              <td className="px-3 py-3 text-sm text-slate-800 text-right">{data.produtos_funil.reduce((s, p) => s + p.vendas, 0)}</td>
              <td className="px-3 py-3 text-sm text-slate-800 text-right">{fmt(data.produtos_funil.reduce((s, p) => s + p.receita, 0))}</td>
              <td className="px-3 py-3 text-sm text-slate-800 text-right">-</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  )
}
