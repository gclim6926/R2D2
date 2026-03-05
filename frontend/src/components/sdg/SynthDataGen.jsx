import { useState } from 'react'
import api from '../../utils/api'

export default function SynthDataGen({ robot }) {
  const [datasetName, setDatasetName] = useState('')
  const [numVariations, setNumVariations] = useState(100)
  const [randomization, setRandomization] = useState({ lighting: true, texture: true, physics: true })
  const [generating, setGenerating] = useState(false)
  const [job, setJob] = useState(null)

  const handleGenerate = async () => {
    setGenerating(true)
    try {
      const result = await api.sdg.generate({
        robot_id: robot.id, dataset_name: datasetName, source_dataset_id: '', num_variations: numVariations, randomization, mimic_config: {}
      })
      setJob(result)
    } catch (e) { console.error(e) }
    setGenerating(false)
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-white">합성데이터 생성</h2>
      <div className="bg-gray-800 rounded-xl p-5 border border-violet-500/20 space-y-4">
        <div>
          <label className="text-sm text-gray-400 mb-1 block">데이터셋 이름</label>
          <input type="text" value={datasetName} onChange={e => setDatasetName(e.target.value)} placeholder="synth_dataset_001"
            className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-violet-400" />
        </div>
        <div>
          <label className="text-sm text-gray-400 mb-1 block">변형 수: {numVariations}</label>
          <input type="range" min="10" max="1000" step="10" value={numVariations} onChange={e => setNumVariations(Number(e.target.value))}
            className="w-full" />
        </div>
        <div>
          <label className="text-sm text-gray-400 mb-2 block">Domain Randomization</label>
          <div className="flex gap-6">
            {['lighting', 'texture', 'physics'].map(key => (
              <label key={key} className="flex items-center gap-2 text-sm text-gray-300">
                <input type="checkbox" checked={randomization[key]} onChange={e => setRandomization(prev => ({ ...prev, [key]: e.target.checked }))} className="rounded" />
                {key.charAt(0).toUpperCase() + key.slice(1)}
              </label>
            ))}
          </div>
        </div>
        <button onClick={handleGenerate} disabled={!datasetName || generating}
          className="px-6 py-2.5 bg-violet-500 text-white rounded-lg font-medium hover:bg-violet-600 transition-all disabled:opacity-50 text-sm">
          {generating ? '생성 중...' : '합성데이터 생성'}
        </button>
      </div>
      {job && (
        <div className="bg-gray-800 rounded-xl p-4 border border-gray-700/50">
          <div className="flex items-center justify-between mb-2">
            <span className="text-white text-sm font-medium">{job.dataset_name}</span>
            <span className="text-violet-400 text-xs">{job.status}</span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-2">
            <div className="bg-violet-500 h-2 rounded-full transition-all" style={{ width: `${job.progress * 100}%` }}></div>
          </div>
          <p className="text-gray-500 text-xs mt-1">{job.generated_samples} / {job.total_samples} samples</p>
        </div>
      )}
    </div>
  )
}
