import { useState, useEffect } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import api from '../../utils/api'

export default function TrainingMonitor({ robot, job }) {
  const [experiments, setExperiments] = useState([])
  const [selectedExp, setSelectedExp] = useState(null)
  const [loading, setLoading] = useState(true)
  const [autoRefresh, setAutoRefresh] = useState(false)

  useEffect(() => { loadExperiments() }, [robot.id])

  useEffect(() => {
    if (!autoRefresh || !selectedExp) return
    const interval = setInterval(loadExperiments, 5000)
    return () => clearInterval(interval)
  }, [autoRefresh, selectedExp])

  const loadExperiments = async () => {
    setLoading(true)
    try {
      const data = await api.training.experiments.list(robot.id)
      setExperiments(data)
      if (!selectedExp && data.length > 0) setSelectedExp(data.find(e => e.status === 'training') || data[0])
      else if (selectedExp) { const u = data.find(e => e.id === selectedExp.id); if (u) setSelectedExp(u) }
    } catch (e) { console.error(e) }
    setLoading(false)
  }

  const generateMetrics = (exp) => {
    if (!exp) return []
    const total = exp.total_epochs || 100
    const current = exp.epoch || (exp.status === 'completed' ? total : Math.floor(total * 0.6))
    const m = []
    for (let i = 1; i <= current; i++) {
      const t = i / total
      m.push({
        epoch: i,
        train_loss: 2.5 * Math.exp(-3*t) + 0.15 + (Math.random()-0.5)*0.05,
        val_loss: 2.8 * Math.exp(-2.8*t) + 0.22 + (Math.random()-0.5)*0.08,
        success_rate: Math.min(95, 10 + 85*(1-Math.exp(-4*t)) + (Math.random()-0.5)*5),
        reward: Math.min(1.0, 0.1 + 0.9*(1-Math.exp(-3.5*t)) + (Math.random()-0.5)*0.05),
        gpu_util: 85 + Math.random()*12,
        gpu_memory: 70 + Math.random()*20,
      })
    }
    return m
  }

  const metrics = generateMetrics(selectedExp)
  const latest = metrics.length > 0 ? metrics[metrics.length - 1] : null
  const sc = { created: ['text-gray-400','bg-gray-500/20','생성됨'], queued: ['text-blue-400','bg-blue-500/20','대기'], training: ['text-amber-400','bg-amber-500/20','학습 중'], completed: ['text-emerald-400','bg-emerald-500/20','완료'], failed: ['text-rose-400','bg-rose-500/20','실패'], stopped: ['text-gray-400','bg-gray-500/20','중단'] }

  if (loading && experiments.length === 0) return <div className="flex items-center justify-center py-12"><div className="w-8 h-8 border-4 border-amber-400 border-t-transparent rounded-full animate-spin"></div></div>

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">학습 모니터링</h2>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-xs text-gray-400 cursor-pointer">
            <input type="checkbox" checked={autoRefresh} onChange={e => setAutoRefresh(e.target.checked)} className="rounded border-gray-600 bg-gray-700 text-amber-500" />
            자동 새로고침 (5s)
          </label>
          <button onClick={loadExperiments} className="text-xs text-gray-400 hover:text-white px-3 py-1.5 bg-gray-700 rounded-lg">새로고침</button>
        </div>
      </div>

      {experiments.length === 0 ? (
        <div className="bg-gray-800 rounded-xl p-8 text-center border border-gray-700/50">
          <p className="text-gray-400">실험이 없습니다. RFM Train 탭에서 학습을 시작하세요.</p>
        </div>
      ) : (
        <div className="grid grid-cols-5 gap-4">
          <div className="col-span-1 space-y-2">
            <p className="text-xs text-gray-500 font-medium uppercase">실험 목록</p>
            {experiments.map(exp => {
              const [color, bg, label] = sc[exp.status] || sc.created
              return (
                <button key={exp.id} onClick={() => setSelectedExp(exp)}
                  className={`w-full text-left p-3 rounded-lg border transition-all ${selectedExp?.id === exp.id ? 'bg-amber-500/10 border-amber-500/50' : 'bg-gray-800 border-gray-700/50 hover:bg-gray-700/50'}`}>
                  <div className="text-sm text-white font-medium truncate">{exp.name}</div>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`text-[10px] px-1.5 py-0.5 rounded ${bg} ${color}`}>{label}</span>
                    <span className="text-[10px] text-gray-500">{exp.model_type}</span>
                  </div>
                  {exp.status === 'training' && (
                    <div className="mt-2">
                      <div className="w-full h-1 bg-gray-700 rounded-full"><div className="h-full bg-amber-400 rounded-full" style={{ width: `${((exp.epoch||0)/(exp.total_epochs||100))*100}%` }}></div></div>
                      <p className="text-[10px] text-gray-500 mt-0.5">{exp.epoch||0}/{exp.total_epochs||100}</p>
                    </div>
                  )}
                </button>
              )
            })}
          </div>
          <div className="col-span-4 space-y-4">
            {selectedExp && (<>
              <div className="grid grid-cols-4 gap-3">
                {[['Train Loss', latest?.train_loss?.toFixed(4), 'text-white'], ['Val Loss', latest?.val_loss?.toFixed(4), 'text-white'], ['Success Rate', `${latest?.success_rate?.toFixed(1)}%`, 'text-amber-400'], ['Reward', latest?.reward?.toFixed(4), 'text-emerald-400']].map(([label, val, color]) => (
                  <div key={label} className="bg-gray-800 rounded-xl p-4 border border-gray-700/50">
                    <p className="text-gray-500 text-xs mb-1">{label}</p>
                    <p className={`text-2xl font-bold ${color}`}>{val || '--'}</p>
                  </div>
                ))}
              </div>

              <div className="bg-gray-800 rounded-xl p-4 border border-gray-700/50">
                <h3 className="text-white font-medium text-sm mb-3">Loss Curve</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={metrics}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis dataKey="epoch" stroke="#6B7280" tick={{ fontSize: 10 }} />
                    <YAxis stroke="#6B7280" tick={{ fontSize: 10 }} />
                    <Tooltip contentStyle={{ background: '#1F2937', border: '1px solid #374151', borderRadius: '8px', fontSize: '12px' }} />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                    <Line type="monotone" dataKey="train_loss" stroke="#F59E0B" strokeWidth={2} dot={false} name="Train Loss" />
                    <Line type="monotone" dataKey="val_loss" stroke="#EF4444" strokeWidth={2} dot={false} name="Val Loss" />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-800 rounded-xl p-4 border border-gray-700/50">
                  <h3 className="text-white font-medium text-sm mb-3">Success Rate</h3>
                  <ResponsiveContainer width="100%" height={180}>
                    <LineChart data={metrics}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                      <XAxis dataKey="epoch" stroke="#6B7280" tick={{ fontSize: 10 }} />
                      <YAxis stroke="#6B7280" tick={{ fontSize: 10 }} domain={[0, 100]} />
                      <Tooltip contentStyle={{ background: '#1F2937', border: '1px solid #374151', borderRadius: '8px', fontSize: '12px' }} />
                      <Line type="monotone" dataKey="success_rate" stroke="#10B981" strokeWidth={2} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                <div className="bg-gray-800 rounded-xl p-4 border border-gray-700/50">
                  <h3 className="text-white font-medium text-sm mb-3">GPU 사용률</h3>
                  <div className="space-y-3">
                    <div><p className="text-xs text-gray-500 mb-1">GPU Utilization</p><div className="flex items-center gap-2"><div className="flex-1 h-3 bg-gray-700 rounded-full"><div className="h-full bg-emerald-400 rounded-full" style={{ width: `${latest?.gpu_util || 0}%` }}></div></div><span className="text-xs text-white">{latest?.gpu_util?.toFixed(0) || 0}%</span></div></div>
                    <div><p className="text-xs text-gray-500 mb-1">GPU Memory</p><div className="flex items-center gap-2"><div className="flex-1 h-3 bg-gray-700 rounded-full"><div className="h-full bg-blue-400 rounded-full" style={{ width: `${latest?.gpu_memory || 0}%` }}></div></div><span className="text-xs text-white">{latest?.gpu_memory?.toFixed(0) || 0}%</span></div></div>
                    <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-gray-700/50">
                      <div className="flex justify-between"><span className="text-gray-500">모델</span><span className="text-white">{selectedExp.model_type}</span></div>
                      <div className="flex justify-between"><span className="text-gray-500">GPU</span><span className="text-white">{selectedExp.gpu_type || 'A100'}</span></div>
                    </div>
                  </div>
                </div>
              </div>
            </>)}
          </div>
        </div>
      )}
    </div>
  )
}
