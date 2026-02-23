import { useState, useEffect } from 'react'
import api from '../services/api'
import { Plus, Pencil, X, Check, Trash2 } from 'lucide-react'

const MESES = ['', 'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro']

export default function Marketing() {
  const [resultados, setResultados] = useState([])
  const [produtos, setProdutos] = useState([])
  const [canais, setCanais] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState({ produto_id: '', canal_id: '', semana: '', mes: '', ano: '2026', leads: '', investimento: '', cpl: '', sessoes: '', ctr: '', cpc: '' })
  const [filtroAno, setFiltroAno] = useState('2026')
  const [filtroMes, setFiltroMes] = useState('')
  const [loading, setLoading] = useState(true)

  const fetchData = async () => {
    const [r, p, c] = await Promise.all([
      api.get('/resultados-marketing/', { params: { ano: filtroAno || undefined, mes: filtroMes || undefined } }),
      api.get('/produtos/'),
      api.get('/canais/')
    ])
    setResultados(r.data)
    setProdutos(p.data)
    setCanais(c.data)
    setLoading(false)
  }

  useEffect(() => { fetchData() }, [filtroAno, filtroMes])

  const getNome = (list, id) => list.find(i => i.id === id)?.nome || '-'

  const handleSubmit = async (e) => {
    e.preventDefault()
    const payload = {
      produto_id: parseInt(form.produto_id),
      canal_id: parseInt(form.canal_id),
      semana: parseInt(form.semana),
      mes: parseInt(form.mes),
      ano: parseInt(form.ano),
      leads: form.leads ? parseInt(form.leads) : null,
      investimento: form.investimento ? parseFloat(form.investimento) : null,
      cpl: form.cpl ? parseFloat(form.cpl) : null,
      sessoes: form.sessoes ? parseInt(form.sessoes) : null,
      ctr: form.ctr ? parseFloat(form.ctr) : null,
      cpc: form.cpc ? parseFloat(form.cpc) : null,
    }
    if (editId) {
      await api.put(`/resultados-marketing/${editId}`, payload)
    } else {
      await api.post('/resultados-marketing/', payload)
    }
    resetForm()
    fetchData()
  }

  const handleEdit = (r) => {
    setForm({
      produto_id: r.produto_id, canal_id: r.canal_id, semana: r.semana, mes: r.mes, ano: r.ano,
      leads: r.leads || '', investimento: r.investimento || '', cpl: r.cpl || '',
      sessoes: r.sessoes || '', ctr: r.ctr || '', cpc: r.cpc || ''
    })
    setEditId(r.id)
    setShowForm(true)
  }

  const handleDelete = async (id) => {
    if (confirm('Remover este registro?')) {
      await api.delete(`/resultados-marketing/${id}`)
      fetchData()
    }
  }

  const resetForm = () => {
    setForm({ produto_id: '', canal_id: '', semana: '', mes: '', ano: '2026', leads: '', investimento: '', cpl: '', sessoes: '', ctr: '', cpc: '' })
    setShowForm(false)
    setEditId(null)
  }

  if (loading) return <p className="text-slate-500">Carregando...</p>

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-slate-800">Resultados Marketing</h2>
        {!showForm && (
          <button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition">
            <Plus size={18} /> Novo Registro
          </button>
        )}
      </div>

      <div className="flex gap-4 mb-6">
        <select value={filtroAno} onChange={(e) => setFiltroAno(e.target.value)} className="border border-slate-300 rounded-lg px-3 py-2 text-sm">
          <option value="">Todos os anos</option>
          <option value="2025">2025</option>
          <option value="2026">2026</option>
        </select>
        <select value={filtroMes} onChange={(e) => setFiltroMes(e.target.value)} className="border border-slate-300 rounded-lg px-3 py-2 text-sm">
          <option value="">Todos os meses</option>
          {MESES.slice(1).map((m, i) => <option key={i+1} value={i+1}>{m}</option>)}
        </select>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <h3 className="font-semibold text-slate-700 mb-4">{editId ? 'Editar Registro' : 'Novo Registro'}</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Produto</label>
              <select value={form.produto_id} onChange={(e) => setForm({ ...form, produto_id: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" required>
                <option value="">Selecione</option>
                {produtos.filter(p => p.ativo).map(p => <option key={p.id} value={p.id}>{p.nome}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Canal</label>
              <select value={form.canal_id} onChange={(e) => setForm({ ...form, canal_id: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" required>
                <option value="">Selecione</option>
                {canais.filter(c => c.ativo).map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Semana</label>
              <select value={form.semana} onChange={(e) => setForm({ ...form, semana: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" required>
                <option value="">Selecione</option>
                {[1,2,3,4,5].map(s => <option key={s} value={s}>Semana {s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Mês</label>
              <select value={form.mes} onChange={(e) => setForm({ ...form, mes: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" required>
                <option value="">Selecione</option>
                {MESES.slice(1).map((m, i) => <option key={i+1} value={i+1}>{m}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Ano</label>
              <input type="number" value={form.ano} onChange={(e) => setForm({ ...form, ano: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Leads</label>
              <input type="number" value={form.leads} onChange={(e) => setForm({ ...form, leads: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Investimento (R$)</label>
              <input type="number" step="0.01" value={form.investimento} onChange={(e) => setForm({ ...form, investimento: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">CPL (R$)</label>
              <input type="number" step="0.01" value={form.cpl} onChange={(e) => setForm({ ...form, cpl: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Sessões</label>
              <input type="number" value={form.sessoes} onChange={(e) => setForm({ ...form, sessoes: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">CTR (%)</label>
              <input type="number" step="0.0001" value={form.ctr} onChange={(e) => setForm({ ...form, ctr: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">CPC (R$)</label>
              <input type="number" step="0.01" value={form.cpc} onChange={(e) => setForm({ ...form, cpc: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
            </div>
          </div>
          <div className="flex gap-3 mt-4">
            <button type="submit" className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
              <Check size={16} /> {editId ? 'Salvar' : 'Cadastrar'}
            </button>
            <button type="button" onClick={resetForm} className="flex items-center gap-2 bg-slate-200 text-slate-700 px-4 py-2 rounded-lg hover:bg-slate-300">
              <X size={16} /> Cancelar
            </button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-xl shadow-sm overflow-x-auto">
        <table className="w-full">
          <thead className="bg-slate-50">
            <tr>
              <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">Produto</th>
              <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">Canal</th>
              <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">Período</th>
              <th className="text-right px-4 py-3 text-sm font-medium text-slate-600">Leads</th>
              <th className="text-right px-4 py-3 text-sm font-medium text-slate-600">Investimento</th>
              <th className="text-right px-4 py-3 text-sm font-medium text-slate-600">CPL</th>
              <th className="text-right px-4 py-3 text-sm font-medium text-slate-600">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {resultados.map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-4 text-sm text-slate-800 font-medium">{getNome(produtos, r.produto_id)}</td>
                <td className="px-4 py-4 text-sm text-slate-600">{getNome(canais, r.canal_id)}</td>
                <td className="px-4 py-4 text-sm text-slate-600">S{r.semana} - {MESES[r.mes]}/{r.ano}</td>
                <td className="px-4 py-4 text-sm text-slate-600 text-right">{r.leads ?? '-'}</td>
                <td className="px-4 py-4 text-sm text-slate-600 text-right">{r.investimento ? `R$ ${Number(r.investimento).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` : '-'}</td>
                <td className="px-4 py-4 text-sm text-slate-600 text-right">{r.cpl ? `R$ ${Number(r.cpl).toFixed(2)}` : '-'}</td>
                <td className="px-4 py-4 text-right space-x-2">
                  <button onClick={() => handleEdit(r)} className="text-blue-600 hover:text-blue-800"><Pencil size={16} /></button>
                  <button onClick={() => handleDelete(r.id)} className="text-red-500 hover:text-red-700"><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
