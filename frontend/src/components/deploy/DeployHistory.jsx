import { useState, useEffect } from 'react'
import api from '../../utils/api'

export default function DeployHistory({ robot }) {
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { loadHistory() }, [robot.id])

  const loadHistory = async () => {
    setLoading(true)
    try { setHistory(await api.deploy.history(robot.id)) } catch (e) { console.error(e) }
    setLoading(false)
  }

  const statusColors = { deploying: 'text-blue-400', deployed: 'text-emerald-400', failed: 'text-rose-400', rolled_back: 'text-amber-400' }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-white">배포 이력</h2>
      {loading ? (
        <div className="text-center py-8"><div className="w-8 h-8 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin mx-auto"></div></div>
      ) : history.length === 0 ? (
        <div className="bg-gray-800 rounded-xl p-8 text-center border border-gray-700/50"><p className="text-gray-400">배포 이력이 없습니다</p></div>
      ) : (
        <div className="space-y-2">
          {history.map(h => (
            <div key={h.id} className="bg-gray-800 rounded-xl p-4 border border-gray-700/50">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white text-sm">Package: {h.package_id.slice(0, 8)}</p>
                  <p className="text-gray-500 text-xs">{h.target_device} | {h.deployed_at}</p>
                </div>
                <span className={`text-sm font-medium ${statusColors[h.status]}`}>{h.status}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
