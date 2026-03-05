import { useState, useEffect } from 'react'
import api from '../../utils/api'

export default function ExperimentList({ robot }) {
  const [experiments, setExperiments] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { loadExperiments() }, [robot.id])

  const loadExperiments = async () => {
    setLoading(true)
    try { setExperiments(await api.training.experiments.list(robot.id)) } catch (e) { console.error(e) }
    setLoading(false)
  }

  const handleStart = async (id) => {
    try { await api.training.experiments.start(id); loadExperiments() } catch (e) { alert(e.message) }
  }

  const handleStop = async (id) => {
    try { await api.training.experiments.stop(id); loadExperiments() } catch (e) { alert(e.message) }
  }

  const handleDelete = async (id) => {
    if (!confirm('이 실험을 삭제하시겠습니까?')) return
    await api.training.experiments.delete(id); loadExperiments()
  }

  const statusColors = { created: 'text-gray-400 bg-gray-700', queued: 'text-blue-400 bg-blue-500/20', training: 'text-amber-400 bg-amber-500/20', completed: 'text-emerald-400 bg-emerald-500/20', failed: 'text-rose-400 bg-rose-500/20', stopped: 'text-gray-400 bg-gray-600' }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-white">실험 목록</h2>
      {loading ? (
        <div className="text-center py-8"><div className="w-8 h-8 border-2 border-amber-400 border-t-transparent rounded-full animate-spin mx-auto"></div></div>
      ) : experiments.length === 0 ? (
        <div className="bg-gray-800 rounded-xl p-8 text-center"><p className="text-gray-400">실험이 없습니다. '학습 설정' 탭에서 새 실험을 생성하세요.</p></div>
      ) : (
        <div className="space-y-3">
          {experiments.map(exp => (
            <div key={exp.id} className="bg-gray-800 rounded-xl p-4 border border-gray-700/50 hover:border-amber-500/30 transition-all">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h3 className="text-white font-medium">{exp.name}</h3>
                  <p className="text-gray-500 text-xs mt-0.5">{exp.model_type.toUpperCase()} | GPU: {exp.gpu_type} | Epoch: {exp.epoch}/{exp.total_epochs}</p>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[exp.status]}`}>{exp.status}</span>
              </div>
              <div className="flex gap-2 mt-3">
                {['created', 'stopped', 'failed'].includes(exp.status) && (
                  <button onClick={() => handleStart(exp.id)} className="px-3 py-1.5 bg-amber-500/20 text-amber-400 rounded-lg text-xs hover:bg-amber-500/30 border border-amber-500/30">Start</button>
                )}
                {['training', 'queued'].includes(exp.status) && (
                  <button onClick={() => handleStop(exp.id)} className="px-3 py-1.5 bg-rose-500/20 text-rose-400 rounded-lg text-xs hover:bg-rose-500/30 border border-rose-500/30">Stop</button>
                )}
                <button onClick={() => handleDelete(exp.id)} className="px-3 py-1.5 text-gray-500 hover:text-rose-400 text-xs">삭제</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
