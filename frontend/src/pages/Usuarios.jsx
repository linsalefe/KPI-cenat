import { useState, useEffect } from 'react'
import api from '../services/api'
import { Plus, Pencil, X, Check } from 'lucide-react'

const ROLES = [
  { value: 'ceo', label: 'CEO' },
  { value: 'gestor', label: 'Gestor' },
  { value: 'operacional', label: 'Operacional' },
]
const SETORES = [
  { value: 'direcao', label: 'Direção' },
  { value: 'marketing', label: 'Marketing' },
  { value: 'comercial', label: 'Comercial' },
]

export default function Usuarios() {
  const [usuarios, setUsuarios] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState({ nome: '', email: '', senha: '', role: 'operacional', setor: 'comercial' })
  const [loading, setLoading] = useState(true)

  const fetchUsuarios = async () => {
    const { data } = await api.get('/users/')
    setUsuarios(data)
    setLoading(false)
  }

  useEffect(() => { fetchUsuarios() }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (editId) {
      const { senha, ...payload } = form
      await api.put(`/users/${editId}`, payload)
    } else {
      await api.post('/users/', form)
    }
    resetForm()
    fetchUsuarios()
  }

  const handleEdit = (u) => {
    setForm({ nome: u.nome, email: u.email, senha: '', role: u.role, setor: u.setor })
    setEditId(u.id)
    setShowForm(true)
  }

  const handleToggle = async (u) => {
    await api.put(`/users/${u.id}`, { ativo: !u.ativo })
    fetchUsuarios()
  }

  const resetForm = () => {
    setForm({ nome: '', email: '', senha: '', role: 'operacional', setor: 'comercial' })
    setShowForm(false)
    setEditId(null)
  }

  if (loading) return <p className="text-slate-500">Carregando...</p>

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-slate-800">Usuários</h2>
        {!showForm && (
          <button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition">
            <Plus size={18} /> Novo Usuário
          </button>
        )}
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <h3 className="font-semibold text-slate-700 mb-4">{editId ? 'Editar Usuário' : 'Novo Usuário'}</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Nome</label>
              <input type="text" value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Email</label>
              <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" required />
            </div>
            {!editId && (
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Senha</label>
                <input type="password" value={form.senha} onChange={(e) => setForm({ ...form, senha: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" required />
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Nível de Acesso</label>
              <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2">
                {ROLES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Setor</label>
              <select value={form.setor} onChange={(e) => setForm({ ...form, setor: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2">
                {SETORES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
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
              <th className="text-left px-6 py-3 text-sm font-medium text-slate-600">Nome</th>
              <th className="text-left px-6 py-3 text-sm font-medium text-slate-600">Email</th>
              <th className="text-left px-6 py-3 text-sm font-medium text-slate-600">Nível</th>
              <th className="text-left px-6 py-3 text-sm font-medium text-slate-600">Setor</th>
              <th className="text-left px-6 py-3 text-sm font-medium text-slate-600">Status</th>
              <th className="text-right px-6 py-3 text-sm font-medium text-slate-600">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {usuarios.map((u) => (
              <tr key={u.id} className={!u.ativo ? 'opacity-50' : ''}>
                <td className="px-6 py-4 text-sm text-slate-800 font-medium">{u.nome}</td>
                <td className="px-6 py-4 text-sm text-slate-600">{u.email}</td>
                <td className="px-6 py-4">
                  <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700 uppercase">{u.role}</span>
                </td>
                <td className="px-6 py-4 text-sm text-slate-600 capitalize">{u.setor}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${u.ativo ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {u.ativo ? 'Ativo' : 'Inativo'}
                  </span>
                </td>
                <td className="px-6 py-4 text-right space-x-2">
                  <button onClick={() => handleEdit(u)} className="text-blue-600 hover:text-blue-800"><Pencil size={16} /></button>
                  <button onClick={() => handleToggle(u)} className="text-slate-500 hover:text-slate-700 text-xs underline">
                    {u.ativo ? 'Desativar' : 'Ativar'}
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
