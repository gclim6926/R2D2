import { useState, useEffect } from 'react'
import api from '../../utils/api'

export default function AssetManager({ robot }) {
  const [assets, setAssets] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadAssets()
  }, [robot.id])

  const loadAssets = async () => {
    setLoading(true)
    try { setAssets(await api.sdg.assets(robot.id)) } catch (e) { console.error(e) }
    setLoading(false)
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-white">USD Asset 관리</h2>
      {loading ? (
        <div className="text-center py-8"><div className="w-8 h-8 border-2 border-violet-400 border-t-transparent rounded-full animate-spin mx-auto"></div></div>
      ) : assets.length === 0 ? (
        <div className="bg-gray-800 rounded-xl p-8 text-center border border-gray-700/50">
          <p className="text-gray-400">USD Asset이 없습니다</p>
          <p className="text-gray-600 text-sm mt-2">URDF 변환을 실행하면 USD Asset이 생성됩니다.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {assets.map(a => (
            <div key={a.id} className="bg-gray-800 rounded-xl p-4 border border-gray-700/50 hover:border-violet-500/30 transition-all">
              <h3 className="text-white font-medium mb-2">{a.name}</h3>
              <div className="text-xs text-gray-500 space-y-1">
                <p>Path: {a.usd_path}</p>
                <div className="flex gap-3 mt-2">
                  {a.has_materials && <span className="text-violet-400">Materials</span>}
                  {a.has_textures && <span className="text-violet-400">Textures</span>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
