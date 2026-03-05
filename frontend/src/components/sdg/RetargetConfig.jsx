import { useState } from 'react'
import api from '../../utils/api'

export default function RetargetConfig({ robot }) {
  const [sourceType, setSourceType] = useState('human')
  const [ikSolver, setIkSolver] = useState('ccd')
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    setSaving(true)
    try {
      await api.sdg.retarget({ robot_id: robot.id, source_type: sourceType, ik_solver: ikSolver, joint_mapping: {}, constraints: {} })
      alert('Retarget 설정이 저장되었습니다.')
    } catch (e) { console.error(e) }
    setSaving(false)
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-white">Retargeter & IK 설정</h2>
      <div className="bg-gray-800 rounded-xl p-5 border border-violet-500/20 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm text-gray-400 mb-1 block">Source Type</label>
            <select value={sourceType} onChange={e => setSourceType(e.target.value)} className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-violet-400">
              <option value="human">Human</option>
              <option value="robot">Robot</option>
            </select>
          </div>
          <div>
            <label className="text-sm text-gray-400 mb-1 block">IK Solver</label>
            <select value={ikSolver} onChange={e => setIkSolver(e.target.value)} className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-violet-400">
              <option value="ccd">CCD</option>
              <option value="fabrik">FABRIK</option>
              <option value="analytical">Analytical</option>
            </select>
          </div>
        </div>
        <div className="bg-gray-900/50 rounded-lg p-4">
          <h3 className="text-sm text-gray-300 font-medium mb-2">Joint Mapping</h3>
          <p className="text-gray-500 text-xs">Robot URDF 조인트를 Human 모션 데이터에 매핑합니다. USD 변환 후 자동 생성됩니다.</p>
        </div>
        <button onClick={handleSave} disabled={saving}
          className="px-6 py-2.5 bg-violet-500 text-white rounded-lg font-medium hover:bg-violet-600 transition-all disabled:opacity-50 text-sm">
          {saving ? '저장 중...' : '설정 저장'}
        </button>
      </div>
    </div>
  )
}
