import { useState, useEffect } from 'react'
import api from '../../utils/api'

export default function ModelRegistry({ robot }) {
  const [models, setModels] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { loadModels() }, [robot.id])

  const loadModels = async () => {
    setLoading(true)
    try { setModels(await api.training.models.list(robot.id)) } catch (e) { console.error(e) }
    setLoading(false)
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-white">모델 레지스트리</h2>
      {loading ? (
        <div className="text-center py-8"><div className="w-8 h-8 border-2 border-amber-400 border-t-transparent rounded-full animate-spin mx-auto"></div></div>
      ) : models.length === 0 ? (
        <div className="bg-gray-800 rounded-xl p-8 text-center border border-gray-700/50">
          <p className="text-gray-400">학습 완료된 모델이 없습니다</p>
          <p className="text-gray-600 text-sm mt-2">실험이 완료되면 자동으로 모델이 등록됩니다.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {models.map(m => (
            <div key={m.id} className="bg-gray-800 rounded-xl p-4 border border-gray-700/50 hover:border-amber-500/30 transition-all">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-white font-medium">{m.name}</h3>
                  <p className="text-gray-500 text-xs mt-0.5">{m.model_type} | v{m.version}</p>
                </div>
                <span className="text-amber-400 text-xs font-mono bg-amber-500/10 px-2 py-1 rounded">{m.id.slice(0, 8)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
