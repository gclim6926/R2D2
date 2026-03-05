import { useState } from 'react'
import api from '../../utils/api'

const stepTypes = [
  { type: 'teleop', label: 'Teleoperation', color: 'cyan' },
  { type: 'sdg', label: 'SDG', color: 'violet' },
  { type: 'training', label: 'RFM Train', color: 'amber' },
  { type: 'validation', label: 'Validation', color: 'amber' },
  { type: 'deploy', label: 'Deploy', color: 'emerald' },
]

export default function PipelineBuilder({ robot }) {
  const [name, setName] = useState('')
  const [steps, setSteps] = useState([])
  const [saving, setSaving] = useState(false)

  const addStep = (type) => {
    const step = { id: `step_${steps.length + 1}`, type, label: stepTypes.find(s => s.type === type)?.label || type, config: {}, depends_on: steps.length > 0 ? [steps[steps.length - 1].id] : [] }
    setSteps(prev => [...prev, step])
  }

  const removeStep = (index) => setSteps(prev => prev.filter((_, i) => i !== index))

  const handleSave = async () => {
    if (!name || steps.length === 0) return
    setSaving(true)
    try {
      await api.pipeline.create({ name, robot_id: robot.id, steps, description: '' })
      alert('파이프라인이 생성되었습니다.')
      setName(''); setSteps([])
    } catch (e) { console.error(e) }
    setSaving(false)
  }

  const colorMap = { cyan: 'border-cyan-500/30 bg-cyan-500/5', violet: 'border-violet-500/30 bg-violet-500/5', amber: 'border-amber-500/30 bg-amber-500/5', emerald: 'border-emerald-500/30 bg-emerald-500/5' }
  const textColorMap = { cyan: 'text-cyan-400', violet: 'text-violet-400', amber: 'text-amber-400', emerald: 'text-emerald-400' }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-white">파이프라인 구성</h2>

      <div className="bg-gray-800 rounded-xl p-5 border border-blue-500/20 space-y-4">
        <div>
          <label className="text-sm text-gray-400 mb-1 block">파이프라인 이름</label>
          <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="e2e_pick_place_pipeline"
            className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-blue-400" />
        </div>

        <div>
          <label className="text-sm text-gray-400 mb-2 block">스텝 추가</label>
          <div className="flex flex-wrap gap-2">
            {stepTypes.map(st => (
              <button key={st.type} onClick={() => addStep(st.type)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${colorMap[st.color]} ${textColorMap[st.color]} hover:opacity-80 transition-all`}>
                + {st.label}
              </button>
            ))}
          </div>
        </div>

        {steps.length > 0 && (
          <div className="space-y-2">
            <label className="text-sm text-gray-400">파이프라인 단계 ({steps.length})</label>
            {steps.map((step, i) => {
              const st = stepTypes.find(s => s.type === step.type)
              return (
                <div key={step.id} className={`flex items-center gap-3 p-3 rounded-lg border ${colorMap[st?.color || 'cyan']}`}>
                  <span className="text-gray-500 text-xs font-mono w-6">{i + 1}</span>
                  <span className={`font-medium text-sm ${textColorMap[st?.color || 'cyan']}`}>{step.label}</span>
                  {step.depends_on.length > 0 && <span className="text-gray-600 text-xs">depends: {step.depends_on.join(', ')}</span>}
                  <button onClick={() => removeStep(i)} className="ml-auto text-gray-500 hover:text-rose-400 transition-all text-xs">X</button>
                </div>
              )
            })}
          </div>
        )}

        <button onClick={handleSave} disabled={!name || steps.length === 0 || saving}
          className="px-6 py-2.5 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 transition-all disabled:opacity-50 text-sm">
          {saving ? '저장 중...' : '파이프라인 생성'}
        </button>
      </div>
    </div>
  )
}
