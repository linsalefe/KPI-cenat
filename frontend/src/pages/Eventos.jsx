import { useState, useEffect } from 'react'
import api from '../services/api'
import { Plus, Pencil, X, Check, Eye } from 'lucide-react'

export default function Eventos() {
  const [eventos, setEventos] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState({ nome: '', meta_inscritos: '', meta_receita: '', valor_inscricao: '', meta_cpl: '', orcamento: '', data_inicio: '', data_fim: '' })
  const [loading, setLoading] = useState(true)
  const [detalhe, setDetalhe] = useState(null)
  const [inscricoes, setInscricoes] = useState([])

  const fetchEventos = async () => {
    const { data } = await api.get('/eventos/')
    setEventos(data)
    setLoading(false)
  }

  useEffect(() => { fetchEventos() }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    const payload = {
      nome: form.nome,
      meta_inscritos: form.meta_inscritos ? parseInt(form.meta_inscritos) : null,
      meta_receita: form.meta_receita ? parseFloat(form.meta_receita) : null,
      valor_inscricao: form.valor_inscricao ? parseFloat(form.valor_inscricao) : null,
      meta_cpl: form.meta_cpl ? parseFloat(form.meta_cpl) : null,
      orcamento: form.orcamento ? parseFloat(form.orcamento) : null,
      data_inicio: form.data_inicio || null,
      data_fim: form.data_fim || null,
    }
    if (editId) {
      await api.put(`/eventos/${editId}`, payload)
    } else {
      await api.post('/eventos/', payload)
    }
    resetForm()
    fetchEventos()
  }

  const handleEdit = (ev) => {
    setForm({
      nome: ev.nome, meta_inscritos: ev.meta_inscritos || '', meta_receita: ev.meta_receita || '',
      valor_inscricao: ev.valor_inscricao || '', meta_cpl: ev.meta_cpl || '', orcamento: ev.orcamento || '',
      data_inicio: ev.data_inicio || '', data_fim: ev.data_fim || ''
    })
    setEditId(ev.id)
    setShowForm(true)
    setDetalhe(null)
  }

  const handleVerInscricoes = async (ev) => {
    const { data } = await api.get(`/eventos/${ev.id}/inscricoes`)
    setInscricoes(data)
    setDetalhe(ev)
    setShowForm(false)
  }

  const handleToggle = async (ev) => {
    await api.put(`/eventos/${ev.id}`, { ativo: !ev.ativo })
    fetchEventos()
  }

  const resetForm = () => {
    setForm({ nome: '', meta_inscritos: '', meta_receita: '', valor_inscricao: '', meta_cpl: '', orcamento: '', data_inicio: '', data_fim: '' })
    setShowForm(false)
    setEditId(null)
  }

  if (loading) return <p className="text-slate-500">Carregando...</p>

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-slate-800">Eventos</h2>
        {!showForm && (
          <button onClick={() => { setShowForm(true); setDetalhe(null) }} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition">
            <Plus size={18} /> Novo Evento
          </button>
        )}
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <h3 className="font-semibold text-slate-700 mb-4">{editId ? 'Editar Evento' : 'Novo Evento'}</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-3">
              <label className="block text-sm font-medium text-slate-600 mb-1">Nome do Evento</label>
              <input type="text" value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Meta Inscritos</label>
              <input type="number" value={form.meta_inscritos} onChange={(e) => setForm({ ...form, meta_inscritos: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Meta Receita (R$)</label>
              <input type="number" step="0.01" value={form.meta_receita} onChange={(e) => setForm({ ...form, meta_receita: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Valor Inscrição (R$)</label>
              <input type="number" step="0.01" value={form.valor_inscricao} onChange={(e) => setForm({ ...form, valor_inscricao: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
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
              <label className="block text-sm font-medium text-slate-600 mb-1">Data Início</label>
              <input type="date" value={form.data_inicio} onChange={(e) => setForm({ ...form, data_inicio: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Data Fim</label>
              <input type="date" value={form.data_fim} onChange={(e) => setForm({ ...form, data_fim: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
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

      {detalhe && (
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-700">Inscrições: {detalhe.nome}</h3>
            <button onClick={() => setDetalhe(null)} className="text-slate-500 hover:text-slate-700"><X size={18} /></button>
          </div>
          <div className="grid grid-cols-3 gap-4 mb-4">
            <div className="bg-blue-50 rounded-lg p-3 text-center">
              <p className="text-sm text-slate-600">Total Inscritos</p>
              <p className="text-xl font-bold text-blue-700">{inscricoes.reduce((s, i) => s + (i.inscritos || 0), 0)}</p>
            </div>
            <div className="bg-green-50 rounded-lg p-3 text-center">
              <p className="text-sm text-slate-600">Receita Total</p>
              <p className="text-xl font-bold text-green-700">R$ {inscricoes.reduce((s, i) => s + (i.receita || 0), 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
            </div>
            <div className="bg-purple-50 rounded-lg p-3 text-center">
              <p className="text-sm text-slate-600">Meta Inscritos</p>
              <p className="text-xl font-bold text-purple-700">{detalhe.meta_inscritos || '-'}</p>
            </div>
          </div>
          {inscricoes.length > 0 ? (
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  <th className="text-left px-4 py-2 text-sm font-medium text-slate-600">Data</th>
                  <th className="text-right px-4 py-2 text-sm font-medium text-slate-600">Inscritos</th>
                  <th className="text-right px-4 py-2 text-sm font-medium text-slate-600">Receita</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {inscricoes.map((i) => (
                  <tr key={i.id}>
                    <td className="px-4 py-2 text-sm text-slate-600">{i.data_registro}</td>
                    <td className="px-4 py-2 text-sm text-slate-600 text-right">{i.inscritos}</td>
                    <td className="px-4 py-2 text-sm text-slate-600 text-right">{i.receita ? `R$ ${Number(i.receita).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` : '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : <p className="text-slate-500 text-sm">Nenhuma inscrição registrada.</p>}
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm overflow-x-auto">
        <table className="w-full">
          <thead className="bg-slate-50">
            <tr>
              <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">Evento</th>
              <th className="text-right px-4 py-3 text-sm font-medium text-slate-600">Meta Inscritos</th>
              <th className="text-right px-4 py-3 text-sm font-medium text-slate-600">Meta Receita</th>
              <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">Status</th>
              <th className="text-right px-4 py-3 text-sm font-medium text-slate-600">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {eventos.map((ev) => (
              <tr key={ev.id} className={!ev.ativo ? 'opacity-50' : ''}>
                <td className="px-4 py-4 text-sm text-slate-800 font-medium max-w-xs truncate">{ev.nome}</td>
                <td className="px-4 py-4 text-sm text-slate-600 text-right">{ev.meta_inscritos ?? '-'}</td>
                <td className="px-4 py-4 text-sm text-slate-600 text-right">{ev.meta_receita ? `R$ ${Number(ev.meta_receita).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` : '-'}</td>
                <td className="px-4 py-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${ev.ativo ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {ev.ativo ? 'Ativo' : 'Finalizado'}
                  </span>
                </td>
                <td className="px-4 py-4 text-right space-x-2">
                  <button onClick={() => handleVerInscricoes(ev)} className="text-purple-600 hover:text-purple-800"><Eye size={16} /></button>
                  <button onClick={() => handleEdit(ev)} className="text-blue-600 hover:text-blue-800"><Pencil size={16} /></button>
                  <button onClick={() => handleToggle(ev)} className="text-slate-500 hover:text-slate-700 text-xs underline">
                    {ev.ativo ? 'Finalizar' : 'Reativar'}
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
