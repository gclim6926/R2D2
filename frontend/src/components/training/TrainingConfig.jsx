import { useState } from 'react'
import api from '../../utils/api'

export default function TrainingConfig({ robot }) {
  const [name, setName] = useState('')
  const [modelType, setModelType] = useState('act')
  const [gpuType, setGpuType] = useState('A100')
  const [epochs, setEpochs] = useState(100)
  const [batchSize, setBatchSize] = useState(32)
  const [lr, setLr] = useState(0.0001)
  const [creating, setCreating] = useState(false)

  const handleCreate = async (e) => {
    e.preventDefault()
    setCreating(true)
    try {
      await api.training.experiments.create({
        robot_id: robot.id, name, model_type: modelType, dataset_ids: [], gpu_type: gpuType,
        hyperparameters: { epochs, batch_size: batchSize, learning_rate: lr },
      })
      alert('실험이 생성되었습니다. 실험 목록에서 확인하세요.')
      setName('')
    } catch (e) { console.error(e) }
    setCreating(false)
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-white">학습 설정</h2>
      <form onSubmit={handleCreate} className="bg-gray-800 rounded-xl p-5 border border-amber-500/20 space-y-4">
        <div>
          <label className="text-sm text-gray-400 mb-1 block">실험 이름</label>
          <input type="text" value={name} onChange={e => setName(e.target.value)} required placeholder="exp_001_pick_place"
            className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-amber-400" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm text-gray-400 mb-1 block">Policy 모델</label>
            <select value={modelType} onChange={e => setModelType(e.target.value)} className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-amber-400">
              <option value="act">ACT (Action Chunking Transformer)</option>
              <option value="diffusion_policy">Diffusion Policy</option>
              <option value="vla">VLA (Vision-Language-Action)</option>
            </select>
          </div>
          <div>
            <label className="text-sm text-gray-400 mb-1 block">GPU</label>
            <select value={gpuType} onChange={e => setGpuType(e.target.value)} className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-amber-400">
              <option value="A100">A100 (80GB)</option>
              <option value="H100">H100 (80GB)</option>
              <option value="V100">V100 (32GB)</option>
            </select>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="text-sm text-gray-400 mb-1 block">Epochs</label>
            <input type="number" value={epochs} onChange={e => setEpochs(Number(e.target.value))} className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-amber-400" />
          </div>
          <div>
            <label className="text-sm text-gray-400 mb-1 block">Batch Size</label>
            <input type="number" value={batchSize} onChange={e => setBatchSize(Number(e.target.value))} className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-amber-400" />
          </div>
          <div>
            <label className="text-sm text-gray-400 mb-1 block">Learning Rate</label>
            <input type="number" step="0.00001" value={lr} onChange={e => setLr(Number(e.target.value))} className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-amber-400" />
          </div>
        </div>
        <button type="submit" disabled={!name || creating}
          className="px-6 py-2.5 bg-amber-500 text-white rounded-lg font-medium hover:bg-amber-600 transition-all disabled:opacity-50 text-sm">
          {creating ? '생성 중...' : '실험 생성'}
        </button>
      </form>
    </div>
  )
}
