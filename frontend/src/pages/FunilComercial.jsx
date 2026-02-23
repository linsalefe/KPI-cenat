import { useState, useEffect } from 'react'
import api from '../services/api'
import { Plus, Pencil, X, Check, Trash2 } from 'lucide-react'

const MESES = ['', 'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro']

export default function FunilComercial() {
  const [registros, setRegistros] = useState([])
  const [produtos, setProdutos] = useState([])
  const [vendedores, setVendedores] = useState([])
  const [usuarios, setUsuarios] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState({ produto_id: '', semana: '', mes: '', ano: '2026', leads_gerados: '', ligacoes_qualif: '', sql_reuniao_agendada: '', reunioes_realizadas: '', vendas: '', receita: '', perdas: '', motivo_perda: '', vendedor_id: '' })
  const [filtroAno, setFiltroAno] = useState('2026')
  const [filtroMes, setFiltroMes] = useState('')
  const [filtroVendedor, setFiltroVendedor] = useState('')
  const [loading, setLoading] = useState(true)

  const fetchData = async () => {
    const params = { ano: filtroAno || undefined, mes: filtroMes || undefined }
    if (filtroVendedor) params.vendedor_id = filtroVendedor
    const [r, p, v] = await Promise.all([
      api.get('/funil-comercial/', { params }),
      api.get('/produtos/'),
      api.get('/funil-comercial/vendedores')
    ])
    setRegistros(r.data)
    setProdutos(p.data)
    setVendedores(v.data)
    setLoading(false)
  }

  useEffect(() => { fetchData() }, [filtroAno, filtroMes, filtroVendedor])

  const getNome = (id) => produtos.find(p => p.id === id)?.nome || '-'
  const getVendedor = (id) => vendedores.find(v => v.id === id)?.nome || '-'

  const handleSubmit = async (e) => {
    e.preventDefault()
    const payload = {
      produto_id: parseInt(form.produto_id),
      semana: parseInt(form.semana),
      mes: parseInt(form.mes),
      ano: parseInt(form.ano),
      leads_gerados: form.leads_gerados ? parseInt(form.leads_gerados) : null,
      ligacoes_qualif: form.ligacoes_qualif ? parseInt(form.ligacoes_qualif) : null,
      sql_reuniao_agendada: form.sql_reuniao_agendada ? parseInt(form.sql_reuniao_agendada) : null,
      reunioes_realizadas: form.reunioes_realizadas ? parseInt(form.reunioes_realizadas) : null,
      vendas: form.vendas ? parseInt(form.vendas) : null,
      receita: form.receita ? parseFloat(form.receita) : null,
      perdas: form.perdas ? parseInt(form.perdas) : null,
      motivo_perda: form.motivo_perda || null,
      vendedor_id: form.vendedor_id ? parseInt(form.vendedor_id) : null,
    }
    if (editId) {
      await api.put(`/funil-comercial/${editId}`, payload)
    } else {
      await api.post('/funil-comercial/', payload)
    }
    resetForm()
    fetchData()
  }

  const handleEdit = (r) => {
    setForm({
      produto_id: r.produto_id, semana: r.semana, mes: r.mes, ano: r.ano,
      leads_gerados: r.leads_gerados || '', ligacoes_qualif: r.ligacoes_qualif || '',
      sql_reuniao_agendada: r.sql_reuniao_agendada || '', reunioes_realizadas: r.reunioes_realizadas || '',
      vendas: r.vendas || '', receita: r.receita || '', perdas: r.perdas || '',
      motivo_perda: r.motivo_perda || '', vendedor_id: r.vendedor_id || ''
    })
    setEditId(r.id)
    setShowForm(true)
  }

  const handleDelete = async (id) => {
    if (confirm('Remover este registro?')) {
      await api.delete(`/funil-comercial/${id}`)
      fetchData()
    }
  }

  const resetForm = () => {
    setForm({ produto_id: '', semana: '', mes: '', ano: '2026', leads_gerados: '', ligacoes_qualif: '', sql_reuniao_agendada: '', reunioes_realizadas: '', vendas: '', receita: '', perdas: '', motivo_perda: '', vendedor_id: '' })
    setShowForm(false)
    setEditId(null)
  }

  if (loading) return <p className="text-slate-500">Carregando...</p>

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-slate-800">Funil Comercial</h2>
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
        <select value={filtroVendedor} onChange={(e) => setFiltroVendedor(e.target.value)} className="border border-slate-300 rounded-lg px-3 py-2 text-sm">
          <option value="">Todos os vendedores</option>
          {vendedores.map(v => <option key={v.id} value={v.id}>{v.nome}</option>)}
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
              <label className="block text-sm font-medium text-slate-600 mb-1">Vendedor</label>
              <select value={form.vendedor_id} onChange={(e) => setForm({ ...form, vendedor_id: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2">
                <option value="">Sem vendedor</option>
                {vendedores.map(v => <option key={v.id} value={v.id}>{v.nome}</option>)}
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
              <label className="block text-sm font-medium text-slate-600 mb-1">Mes</label>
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
              <label className="block text-sm font-medium text-slate-600 mb-1">Leads Gerados</label>
              <input type="number" value={form.leads_gerados} onChange={(e) => setForm({ ...form, leads_gerados: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Ligacoes Qualificacao</label>
              <input type="number" value={form.ligacoes_qualif} onChange={(e) => setForm({ ...form, ligacoes_qualif: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Reunioes Agendadas</label>
              <input type="number" value={form.sql_reuniao_agendada} onChange={(e) => setForm({ ...form, sql_reuniao_agendada: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Reunioes Realizadas</label>
              <input type="number" value={form.reunioes_realizadas} onChange={(e) => setForm({ ...form, reunioes_realizadas: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Vendas</label>
              <input type="number" value={form.vendas} onChange={(e) => setForm({ ...form, vendas: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Receita (R$)</label>
              <input type="number" step="0.01" value={form.receita} onChange={(e) => setForm({ ...form, receita: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Perdas</label>
              <input type="number" value={form.perdas} onChange={(e) => setForm({ ...form, perdas: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Motivo da Perda</label>
              <input type="text" value={form.motivo_perda} onChange={(e) => setForm({ ...form, motivo_perda: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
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
              <th className="text-left px-3 py-3 text-sm font-medium text-slate-600">Produto</th>
              <th className="text-left px-3 py-3 text-sm font-medium text-slate-600">Vendedor</th>
              <th className="text-left px-3 py-3 text-sm font-medium text-slate-600">Periodo</th>
              <th className="text-right px-3 py-3 text-sm font-medium text-slate-600">Leads</th>
              <th className="text-right px-3 py-3 text-sm font-medium text-slate-600">Qualif.</th>
              <th className="text-right px-3 py-3 text-sm font-medium text-slate-600">Agendadas</th>
              <th className="text-right px-3 py-3 text-sm font-medium text-slate-600">Realizadas</th>
              <th className="text-right px-3 py-3 text-sm font-medium text-slate-600">Vendas</th>
              <th className="text-right px-3 py-3 text-sm font-medium text-slate-600">Receita</th>
              <th className="text-right px-3 py-3 text-sm font-medium text-slate-600">Acoes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {registros.map((r) => (
              <tr key={r.id}>
                <td className="px-3 py-4 text-sm text-slate-800 font-medium">{getNome(r.produto_id)}</td>
                <td className="px-3 py-4 text-sm text-slate-600">{r.vendedor_id ? getVendedor(r.vendedor_id) : '-'}</td>
                <td className="px-3 py-4 text-sm text-slate-600">S{r.semana} - {MESES[r.mes]}/{r.ano}</td>
                <td className="px-3 py-4 text-sm text-slate-600 text-right">{r.leads_gerados ?? '-'}</td>
                <td className="px-3 py-4 text-sm text-slate-600 text-right">{r.ligacoes_qualif ?? '-'}</td>
                <td className="px-3 py-4 text-sm text-slate-600 text-right">{r.sql_reuniao_agendada ?? '-'}</td>
                <td className="px-3 py-4 text-sm text-slate-600 text-right">{r.reunioes_realizadas ?? '-'}</td>
                <td className="px-3 py-4 text-sm text-slate-600 text-right">{r.vendas ?? '-'}</td>
                <td className="px-3 py-4 text-sm text-slate-600 text-right">{r.receita ? `R$ ${Number(r.receita).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` : '-'}</td>
                <td className="px-3 py-4 text-right space-x-2">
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
