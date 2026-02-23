import { useState, useEffect } from 'react'
import api from '../services/api'
import { Plus, Pencil, X, Check } from 'lucide-react'

export default function Canais() {
  const [canais, setCanais] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState({ nome: '', percentual_conv: '' })
  const [loading, setLoading] = useState(true)

  const fetchCanais = async () => {
    const { data } = await api.get('/canais/')
    setCanais(data)
    setLoading(false)
  }

  useEffect(() => { fetchCanais() }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    const payload = { ...form, percentual_conv: form.percentual_conv ? parseFloat(form.percentual_conv) : null }
    if (editId) {
      await api.put(`/canais/${editId}`, payload)
    } else {
      await api.post('/canais/', payload)
    }
    setForm({ nome: '', percentual_conv: '' })
    setShowForm(false)
    setEditId(null)
    fetchCanais()
  }

  const handleEdit = (c) => {
    setForm({ nome: c.nome, percentual_conv: c.percentual_conv || '' })
    setEditId(c.id)
    setShowForm(true)
  }

  const handleToggle = async (c) => {
    await api.put(`/canais/${c.id}`, { ativo: !c.ativo })
    fetchCanais()
  }

  const handleCancel = () => {
    setForm({ nome: '', percentual_conv: '' })
    setShowForm(false)
    setEditId(null)
  }

  if (loading) return <p className="text-slate-500">Carregando...</p>

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-slate-800">Canais de Aquisição</h2>
        {!showForm && (
          <button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition">
            <Plus size={18} /> Novo Canal
          </button>
        )}
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <h3 className="font-semibold text-slate-700 mb-4">{editId ? 'Editar Canal' : 'Novo Canal'}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Nome</label>
              <input type="text" value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Taxa de Conversão (%)</label>
              <input type="number" step="0.01" value={form.percentual_conv} onChange={(e) => setForm({ ...form, percentual_conv: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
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
              <th className="text-left px-6 py-3 text-sm font-medium text-slate-600">Taxa de Conversão</th>
              <th className="text-left px-6 py-3 text-sm font-medium text-slate-600">Status</th>
              <th className="text-right px-6 py-3 text-sm font-medium text-slate-600">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {canais.map((c) => (
              <tr key={c.id} className={!c.ativo ? 'opacity-50' : ''}>
                <td className="px-6 py-4 text-sm text-slate-800 font-medium">{c.nome}</td>
                <td className="px-6 py-4 text-sm text-slate-600">{c.percentual_conv ? `${(c.percentual_conv * 100).toFixed(1)}%` : '-'}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${c.ativo ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {c.ativo ? 'Ativo' : 'Inativo'}
                  </span>
                </td>
                <td className="px-6 py-4 text-right space-x-2">
                  <button onClick={() => handleEdit(c)} className="text-blue-600 hover:text-blue-800"><Pencil size={16} /></button>
                  <button onClick={() => handleToggle(c)} className="text-slate-500 hover:text-slate-700 text-xs underline">
                    {c.ativo ? 'Desativar' : 'Ativar'}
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
