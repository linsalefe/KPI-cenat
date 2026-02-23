import { useState, useEffect } from 'react'
import api from '../services/api'
import { Plus, Pencil, X, Check } from 'lucide-react'

const TIPOS = [
  { value: 'pos_graduacao', label: 'Pós-Graduação' },
  { value: 'curso', label: 'Curso' },
  { value: 'evento', label: 'Evento' },
]

export default function Produtos() {
  const [produtos, setProdutos] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState({ tipo: 'pos_graduacao', nome: '', valor: '' })
  const [loading, setLoading] = useState(true)

  const fetchProdutos = async () => {
    const { data } = await api.get('/produtos/')
    setProdutos(data)
    setLoading(false)
  }

  useEffect(() => { fetchProdutos() }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    const payload = { ...form, valor: form.valor ? parseFloat(form.valor) : null }
    if (editId) {
      await api.put(`/produtos/${editId}`, payload)
    } else {
      await api.post('/produtos/', payload)
    }
    setForm({ tipo: 'pos_graduacao', nome: '', valor: '' })
    setShowForm(false)
    setEditId(null)
    fetchProdutos()
  }

  const handleEdit = (p) => {
    setForm({ tipo: p.tipo, nome: p.nome, valor: p.valor || '' })
    setEditId(p.id)
    setShowForm(true)
  }

  const handleToggle = async (p) => {
    await api.put(`/produtos/${p.id}`, { ativo: !p.ativo })
    fetchProdutos()
  }

  const handleCancel = () => {
    setForm({ tipo: 'pos_graduacao', nome: '', valor: '' })
    setShowForm(false)
    setEditId(null)
  }

  if (loading) return <p className="text-slate-500">Carregando...</p>

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-slate-800">Produtos</h2>
        {!showForm && (
          <button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition">
            <Plus size={18} /> Novo Produto
          </button>
        )}
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <h3 className="font-semibold text-slate-700 mb-4">{editId ? 'Editar Produto' : 'Novo Produto'}</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Tipo</label>
              <select value={form.tipo} onChange={(e) => setForm({ ...form, tipo: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2">
                {TIPOS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Nome</label>
              <input type="text" value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Valor (R$)</label>
              <input type="number" step="0.01" value={form.valor} onChange={(e) => setForm({ ...form, valor: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
            </div>
          </div>
          <div className="flex gap-3 mt-4">
            <button type="submit" className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
              <Check size={16} /> {editId ? 'Salvar' : 'Cadastrar'}
            </button>
            <button type="button" onClick={handleCancel} className="flex items-center gap-2 bg-slate-200 text-slate-700 px-4 py-2 rounded-lg hover:bg-slate-300">
              <X size={16} /> Cancelar
            </button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50">
            <tr>
              <th className="text-left px-6 py-3 text-sm font-medium text-slate-600">Nome</th>
              <th className="text-left px-6 py-3 text-sm font-medium text-slate-600">Tipo</th>
              <th className="text-left px-6 py-3 text-sm font-medium text-slate-600">Valor</th>
              <th className="text-left px-6 py-3 text-sm font-medium text-slate-600">Status</th>
              <th className="text-right px-6 py-3 text-sm font-medium text-slate-600">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {produtos.map((p) => (
              <tr key={p.id} className={!p.ativo ? 'opacity-50' : ''}>
                <td className="px-6 py-4 text-sm text-slate-800 font-medium">{p.nome}</td>
                <td className="px-6 py-4 text-sm text-slate-600">{TIPOS.find(t => t.value === p.tipo)?.label || p.tipo}</td>
                <td className="px-6 py-4 text-sm text-slate-600">{p.valor ? `R$ ${Number(p.valor).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` : '-'}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${p.ativo ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {p.ativo ? 'Ativo' : 'Inativo'}
                  </span>
                </td>
                <td className="px-6 py-4 text-right space-x-2">
                  <button onClick={() => handleEdit(p)} className="text-blue-600 hover:text-blue-800"><Pencil size={16} /></button>
                  <button onClick={() => handleToggle(p)} className="text-slate-500 hover:text-slate-700 text-xs underline">
                    {p.ativo ? 'Desativar' : 'Ativar'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
