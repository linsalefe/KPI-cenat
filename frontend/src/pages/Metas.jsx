import { useState, useEffect } from 'react'
import api from '../services/api'
import { Plus, Pencil, X, Check, Trash2 } from 'lucide-react'

const MESES = ['', 'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro']

export default function Metas() {
  const [metas, setMetas] = useState([])
  const [produtos, setProdutos] = useState([])
  const [canais, setCanais] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState({ produto_id: '', canal_id: '', mes: '', ano: '2026', meta_leads: '', meta_cpl: '', orcamento: '', meta_vendas: '', meta_receita: '' })
  const [filtroAno, setFiltroAno] = useState('2026')
  const [filtroMes, setFiltroMes] = useState('')
  const [loading, setLoading] = useState(true)

  const fetchData = async () => {
    const [m, p, c] = await Promise.all([
      api.get('/metas/', { params: { ano: filtroAno || undefined, mes: filtroMes || undefined } }),
      api.get('/produtos/'),
      api.get('/canais/')
    ])
    setMetas(m.data)
    setProdutos(p.data)
    setCanais(c.data)
    setLoading(false)
  }

  useEffect(() => { fetchData() }, [filtroAno, filtroMes])

  const getProdutoNome = (id) => produtos.find(p => p.id === id)?.nome || '-'

  const handleSubmit = async (e) => {
    e.preventDefault()
    const payload = {
      produto_id: parseInt(form.produto_id),
      canal_id: form.canal_id ? parseInt(form.canal_id) : null,
      mes: parseInt(form.mes),
      ano: parseInt(form.ano),
      meta_leads: form.meta_leads ? parseInt(form.meta_leads) : null,
      meta_cpl: form.meta_cpl ? parseFloat(form.meta_cpl) : null,
      orcamento: form.orcamento ? parseFloat(form.orcamento) : null,
      meta_vendas: form.meta_vendas ? parseInt(form.meta_vendas) : null,
      meta_receita: form.meta_receita ? parseFloat(form.meta_receita) : null,
    }
    if (editId) {
      await api.put(`/metas/${editId}`, payload)
    } else {
      await api.post('/metas/', payload)
    }
    resetForm()
    fetchData()
  }

  const handleEdit = (m) => {
    setForm({
      produto_id: m.produto_id, canal_id: m.canal_id || '', mes: m.mes, ano: m.ano,
      meta_leads: m.meta_leads || '', meta_cpl: m.meta_cpl || '', orcamento: m.orcamento || '',
      meta_vendas: m.meta_vendas || '', meta_receita: m.meta_receita || ''
    })
    setEditId(m.id)
    setShowForm(true)
  }

  const handleDelete = async (id) => {
    if (confirm('Remover esta meta?')) {
      await api.delete(`/metas/${id}`)
      fetchData()
    }
  }

  const resetForm = () => {
    setForm({ produto_id: '', canal_id: '', mes: '', ano: '2026', meta_leads: '', meta_cpl: '', orcamento: '', meta_vendas: '', meta_receita: '' })
    setShowForm(false)
    setEditId(null)
  }

  if (loading) return <p className="text-slate-500">Carregando...</p>

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-slate-800">Metas</h2>
        {!showForm && (
          <button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition">
            <Plus size={18} /> Nova Meta
          </button>
        )}
      </div>

      {/* Filtros */}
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
          <h3 className="font-semibold text-slate-700 mb-4">{editId ? 'Editar Meta' : 'Nova Meta'}</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Produto</label>
              <select value={form.produto_id} onChange={(e) => setForm({ ...form, produto_id: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" required>
                <option value="">Selecione</option>
                {produtos.filter(p => p.ativo).map(p => <option key={p.id} value={p.id}>{p.nome}</option>)}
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
              <label className="block text-sm font-medium text-slate-600 mb-1">Canal (opcional)</label>
              <select value={form.canal_id} onChange={(e) => setForm({ ...form, canal_id: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2">
                <option value="">Geral</option>
                {canais.filter(c => c.ativo).map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Meta Leads</label>
              <input type="number" value={form.meta_leads} onChange={(e) => setForm({ ...form, meta_leads: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Meta CPL (R$)</label>
              <input type="number" step="0.01" value={form.meta_cpl} onChange={(e) => setForm({ ...form, meta_cpl: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Orçamento (R$)</label>
              <input type="number" step="0.01" value={form.orcamento} onChange={(e) => setForm({ ...form, orcamento: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Meta Vendas</label>
              <input type="number" value={form.meta_vendas} onChange={(e) => setForm({ ...form, meta_vendas: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Meta Receita (R$)</label>
              <input type="number" step="0.01" value={form.meta_receita} onChange={(e) => setForm({ ...form, meta_receita: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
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

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50">
            <tr>
              <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">Produto</th>
              <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">Período</th>
              <th className="text-right px-4 py-3 text-sm font-medium text-slate-600">Meta Leads</th>
              <th className="text-right px-4 py-3 text-sm font-medium text-slate-600">Meta CPL</th>
              <th className="text-right px-4 py-3 text-sm font-medium text-slate-600">Orçamento</th>
              <th className="text-right px-4 py-3 text-sm font-medium text-slate-600">Meta Vendas</th>
              <th className="text-right px-4 py-3 text-sm font-medium text-slate-600">Meta Receita</th>
              <th className="text-right px-4 py-3 text-sm font-medium text-slate-600">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {metas.map((m) => (
              <tr key={m.id}>
                <td className="px-4 py-4 text-sm text-slate-800 font-medium">{getProdutoNome(m.produto_id)}</td>
                <td className="px-4 py-4 text-sm text-slate-600">{MESES[m.mes]} / {m.ano}</td>
                <td className="px-4 py-4 text-sm text-slate-600 text-right">{m.meta_leads ?? '-'}</td>
                <td className="px-4 py-4 text-sm text-slate-600 text-right">{m.meta_cpl ? `R$ ${Number(m.meta_cpl).toFixed(2)}` : '-'}</td>
                <td className="px-4 py-4 text-sm text-slate-600 text-right">{m.orcamento ? `R$ ${Number(m.orcamento).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` : '-'}</td>
                <td className="px-4 py-4 text-sm text-slate-600 text-right">{m.meta_vendas ?? '-'}</td>
                <td className="px-4 py-4 text-sm text-slate-600 text-right">{m.meta_receita ? `R$ ${Number(m.meta_receita).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` : '-'}</td>
                <td className="px-4 py-4 text-right space-x-2">
                  <button onClick={() => handleEdit(m)} className="text-blue-600 hover:text-blue-800"><Pencil size={16} /></button>
                  <button onClick={() => handleDelete(m.id)} className="text-red-500 hover:text-red-700"><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
