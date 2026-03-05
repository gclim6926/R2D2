import { useState } from 'react'
import api from '../../utils/api'

export default function URDFConverter({ robot }) {
  const [urdfPath, setUrdfPath] = useState(robot.urdf_path || '')
  const [includeMaterials, setIncludeMaterials] = useState(true)
  const [includeTextures, setIncludeTextures] = useState(true)
  const [converting, setConverting] = useState(false)
  const [result, setResult] = useState(null)

  const handleConvert = async () => {
    setConverting(true)
    try {
      const job = await api.sdg.convert({ robot_id: robot.id, urdf_path: urdfPath, include_materials: includeMaterials, include_textures: includeTextures })
      setResult(job)
    } catch (e) { console.error(e) }
    setConverting(false)
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-white">URDF → USD 변환</h2>
      <div className="bg-gray-800 rounded-xl p-5 border border-violet-500/20 space-y-4">
        <div>
          <label className="text-sm text-gray-400 mb-1 block">URDF 파일 경로</label>
          <input type="text" value={urdfPath} onChange={e => setUrdfPath(e.target.value)} placeholder="/path/to/robot.urdf"
            className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-violet-400" />
        </div>
        <div className="flex gap-6">
          <label className="flex items-center gap-2 text-sm text-gray-300">
            <input type="checkbox" checked={includeMaterials} onChange={e => setIncludeMaterials(e.target.checked)} className="rounded" />
            Materials 포함
          </label>
          <label className="flex items-center gap-2 text-sm text-gray-300">
            <input type="checkbox" checked={includeTextures} onChange={e => setIncludeTextures(e.target.checked)} className="rounded" />
            Textures 포함
          </label>
        </div>
        <button onClick={handleConvert} disabled={!urdfPath || converting}
          className="px-6 py-2.5 bg-violet-500 text-white rounded-lg font-medium hover:bg-violet-600 transition-all disabled:opacity-50 text-sm">
          {converting ? '변환 중...' : 'USD 변환 시작'}
        </button>
      </div>
      {result && (
        <div className="bg-gray-800 rounded-xl p-4 border border-gray-700/50">
          <p className="text-white text-sm">Job ID: <span className="text-violet-400 font-mono">{result.id}</span></p>
          <p className="text-gray-400 text-sm">Status: {result.status}</p>
        </div>
      )}
    </div>
  )
}
