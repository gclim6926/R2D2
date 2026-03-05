import { useState, useEffect } from 'react'
import api from '../../utils/api'

export default function DeployManager({ robot }) {
  const [packages, setPackages] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { loadPackages() }, [robot.id])

  const loadPackages = async () => {
    setLoading(true)
    try { setPackages(await api.deploy.packages.list(robot.id)) } catch (e) { console.error(e) }
    setLoading(false)
  }

  const statusColors = { building: 'text-blue-400 bg-blue-500/20', ready: 'text-emerald-400 bg-emerald-500/20', failed: 'text-rose-400 bg-rose-500/20' }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-white">배포 패키지</h2>
      {loading ? (
        <div className="text-center py-8"><div className="w-8 h-8 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin mx-auto"></div></div>
      ) : packages.length === 0 ? (
        <div className="bg-gray-800 rounded-xl p-8 text-center border border-gray-700/50">
          <p className="text-gray-400">배포 패키지가 없습니다</p>
          <p className="text-gray-600 text-sm mt-2">학습 완료된 모델에서 배포 패키지를 생성하세요.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {packages.map(p => (
            <div key={p.id} className="bg-gray-800 rounded-xl p-4 border border-gray-700/50 hover:border-emerald-500/30 transition-all">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white font-medium">Package: {p.id.slice(0, 8)}</p>
                  <p className="text-gray-500 text-xs mt-0.5">Target: {p.target} | Opt: {p.optimization} | Size: {p.size_mb.toFixed(1)} MB</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[p.status]}`}>{p.status}</span>
                  {p.status === 'ready' && (
                    <button className="px-3 py-1.5 bg-emerald-500/20 text-emerald-400 rounded-lg text-xs hover:bg-emerald-500/30 border border-emerald-500/30">Download</button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
