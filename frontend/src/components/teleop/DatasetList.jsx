import { useState, useEffect } from 'react'
import api from '../../utils/api'

export default function DatasetList({ robot }) {
  const [datasets, setDatasets] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDatasets()
  }, [robot.id])

  const loadDatasets = async () => {
    setLoading(true)
    try { setDatasets(await api.teleop.datasets.list(robot.id)) } catch (e) { console.error(e) }
    setLoading(false)
  }

  const handleDelete = async (id) => {
    if (!confirm('이 데이터셋을 삭제하시겠습니까?')) return
    await api.teleop.datasets.delete(id)
    loadDatasets()
  }

  const statusColors = { created: 'text-gray-400 bg-gray-700', processing: 'text-amber-400 bg-amber-500/20', ready: 'text-emerald-400 bg-emerald-500/20', failed: 'text-rose-400 bg-rose-500/20' }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-white">Teleoperation 데이터셋</h2>
      {loading ? (
        <div className="text-center py-8"><div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto"></div></div>
      ) : datasets.length === 0 ? (
        <div className="bg-gray-800 rounded-xl p-8 text-center"><p className="text-gray-400">데이터셋이 없습니다. 세션 데이터로부터 데이터셋을 생성하세요.</p></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {datasets.map(d => (
            <div key={d.id} className="bg-gray-800 rounded-xl p-4 border border-gray-700/50 hover:border-cyan-500/30 transition-all">
              <div className="flex items-start justify-between mb-2">
                <h3 className="text-white font-medium">{d.name}</h3>
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[d.status]}`}>{d.status}</span>
              </div>
              <div className="text-xs text-gray-500 space-y-1">
                <p>Format: {d.format} | Frames: {d.total_frames} | Size: {d.size_mb.toFixed(1)} MB</p>
                <p>Sessions: {d.session_ids.length}개</p>
              </div>
              <div className="flex justify-end mt-3">
                <button onClick={() => handleDelete(d.id)} className="text-xs text-gray-500 hover:text-rose-400 transition-all">삭제</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
