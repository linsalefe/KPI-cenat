import { useState, useEffect } from 'react'
import api from '../services/api'
import { AlertTriangle, TrendingDown, DollarSign, X } from 'lucide-react'

const MESES = ['', 'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']

const icones = {
  leads_abaixo: TrendingDown,
  cpl_acima: DollarSign,
  orcamento_estourado: AlertTriangle,
}

const cores = {
  alta: 'bg-red-50 border-red-200 text-red-800',
  media: 'bg-yellow-50 border-yellow-200 text-yellow-800',
}

const coresIcon = {
  alta: 'text-red-500',
  media: 'text-yellow-500',
}

export default function AlertasMetas({ ano, mes }) {
  const [data, setData] = useState(null)
  const [visible, setVisible] = useState(true)

  const fetchAlertas = async () => {
    const { data: d } = await api.get('/alertas/metas', { params: { ano, mes: mes || undefined } })
    setData(d)
  }

  useEffect(() => { fetchAlertas() }, [ano, mes])

  if (!data || data.total_alertas === 0 || !visible) return null

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <AlertTriangle size={18} className="text-red-500" />
          <h3 className="font-semibold text-slate-700">Alertas de Metas ({data.total_alertas})</h3>
        </div>
        <button onClick={() => setVisible(false)} className="text-slate-400 hover:text-slate-600"><X size={16} /></button>
      </div>
      <div className="space-y-3">
        {data.alertas.map((alerta, idx) => (
          <div key={idx} className="bg-white rounded-xl shadow-sm p-4 border-l-4 border-red-400">
            <div className="flex items-center justify-between mb-2">
              <p className="font-semibold text-slate-800">{alerta.produto}</p>
              <span className="text-xs text-slate-500">{MESES[alerta.mes]}/{alerta.ano}</span>
            </div>
            <div className="space-y-1">
              {alerta.problemas.map((p, i) => {
                const Icon = icones[p.tipo] || AlertTriangle
                return (
                  <div key={i} className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm ${cores[p.gravidade]}`}>
                    <Icon size={14} className={coresIcon[p.gravidade]} />
                    {p.msg}
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
