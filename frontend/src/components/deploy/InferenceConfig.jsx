import { useState, useEffect } from 'react'
import api from '../../utils/api'

export default function InferenceConfig({ robot, job }) {
  const [target, setTarget] = useState('inference_server')
  const [optimization, setOptimization] = useState('tensorrt')
  const [vlaOptimization, setVlaOptimization] = useState({
    fastTokenizer: false, quantization: 'none', specDecoding: false,
  })
  const [models, setModels] = useState([])
  const [selectedModel, setSelectedModel] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [building, setBuilding] = useState(false)

  useEffect(() => { loadModels() }, [robot.id])

  const loadModels = async () => {
    try {
      const data = await api.training.models.list(robot.id)
      setModels(data)
      if (data.length > 0) setSelectedModel(data[0].id)
    } catch (e) { console.error(e) }
  }

  const handleBuildPackage = async () => {
    if (!selectedModel) return
    setBuilding(true)
    try {
      await api.deploy.packages.create({
        model_id: selectedModel,
        robot_id: robot.id,
        target,
        optimization,
        description: `${target} deploy with ${optimization} optimization`,
      })
      alert('배포 패키지 생성이 시작되었습니다.')
    } catch (e) { console.error(e); alert('패키지 생성 실패: ' + e.message) }
    setBuilding(false)
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-white">추론 서버 설정</h2>
      <div className="bg-gray-800 rounded-xl p-5 border border-emerald-500/20 space-y-4">
        {/* Model & Target */}
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="text-sm text-gray-400 mb-1 block">배포할 모델</label>
            <select value={selectedModel} onChange={e => setSelectedModel(e.target.value)} className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-emerald-400">
              {models.length === 0 && <option value="">모델 없음</option>}
              {models.map(m => <option key={m.id} value={m.id}>{m.name} ({m.model_type})</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm text-gray-400 mb-1 block">배포 대상</label>
            <select value={target} onChange={e => setTarget(e.target.value)} className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-emerald-400">
              <option value="inference_server">Inference Server (Cloud)</option>
              <option value="edge_device">Edge Device (Jetson)</option>
            </select>
          </div>
          <div>
            <label className="text-sm text-gray-400 mb-1 block">모델 최적화</label>
            <select value={optimization} onChange={e => setOptimization(e.target.value)} className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-emerald-400">
              <option value="tensorrt">TensorRT</option>
              <option value="onnx">ONNX</option>
              <option value="none">None</option>
            </select>
          </div>
        </div>

        {/* VLA Optimization */}
        <div className="border-t border-gray-700/50 pt-4">
          <h3 className="text-sm text-white font-medium mb-3 flex items-center gap-2">
            <span className="w-1.5 h-3.5 rounded-full bg-amber-400"></span>
            VLA 모델 추론 최적화
          </h3>
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 bg-gray-900/50 rounded-lg border border-gray-700/50">
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs text-gray-400">FAST Tokenizer</label>
                <button onClick={() => setVlaOptimization(prev => ({ ...prev, fastTokenizer: !prev.fastTokenizer }))}
                  className={`w-9 h-5 rounded-full transition-all relative ${vlaOptimization.fastTokenizer ? 'bg-amber-500' : 'bg-gray-600'}`}>
                  <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform ${vlaOptimization.fastTokenizer ? 'translate-x-4' : 'translate-x-0.5'}`}></span>
                </button>
              </div>
              <p className="text-[10px] text-gray-600">OpenVLA 15x 속도 향상</p>
            </div>
            <div className="p-3 bg-gray-900/50 rounded-lg border border-gray-700/50">
              <label className="text-xs text-gray-400 mb-1 block">Quantization</label>
              <select value={vlaOptimization.quantization} onChange={e => setVlaOptimization(prev => ({ ...prev, quantization: e.target.value }))}
                className="w-full px-2 py-1 bg-gray-700 border border-gray-600 rounded text-white text-xs focus:outline-none focus:border-amber-400">
                <option value="none">Full Precision</option>
                <option value="int8">INT8</option>
                <option value="nvfp4">NVFP4</option>
              </select>
            </div>
            <div className="p-3 bg-gray-900/50 rounded-lg border border-gray-700/50">
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs text-gray-400">Speculative Decoding</label>
                <button onClick={() => setVlaOptimization(prev => ({ ...prev, specDecoding: !prev.specDecoding }))}
                  className={`w-9 h-5 rounded-full transition-all relative ${vlaOptimization.specDecoding ? 'bg-amber-500' : 'bg-gray-600'}`}>
                  <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform ${vlaOptimization.specDecoding ? 'translate-x-4' : 'translate-x-0.5'}`}></span>
                </button>
              </div>
              <p className="text-[10px] text-gray-600">Draft model로 추론 가속</p>
            </div>
          </div>
        </div>

        {/* Server status + build button */}
        <div className="flex items-center justify-between bg-gray-900/50 rounded-lg p-4">
          <div>
            <h3 className="text-sm text-gray-300 font-medium mb-1">설정 요약</h3>
            <p className="text-gray-500 text-xs">
              Robot: {robot.name} | Target: {target === 'inference_server' ? 'Cloud' : 'Edge'}
              {optimization !== 'none' && ` | ${optimization.toUpperCase()}`}
              {vlaOptimization.fastTokenizer && ' | FAST'}
              {vlaOptimization.quantization !== 'none' && ` | ${vlaOptimization.quantization.toUpperCase()}`}
            </p>
          </div>
          <button onClick={handleBuildPackage} disabled={!selectedModel || building}
            className="px-4 py-2 bg-emerald-500 text-white rounded-lg text-sm font-medium hover:bg-emerald-600 disabled:opacity-50 flex items-center gap-2">
            {building && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>}
            {building ? '빌드 중...' : '배포 패키지 빌드'}
          </button>
        </div>
      </div>

      {/* Edge device info */}
      {target === 'edge_device' && (
        <div className="bg-gray-800 rounded-xl p-4 border border-gray-700/50">
          <h3 className="text-white font-medium text-sm mb-2">Edge 디바이스 정보</h3>
          <div className="grid grid-cols-3 gap-3 text-xs">
            <div className="bg-gray-900/50 rounded-lg p-3"><p className="text-gray-500 mb-0.5">지원 디바이스</p><p className="text-white font-medium">Jetson Orin / AGX</p></div>
            <div className="bg-gray-900/50 rounded-lg p-3"><p className="text-gray-500 mb-0.5">필요 메모리</p><p className="text-white font-medium">8GB+ VRAM</p></div>
            <div className="bg-gray-900/50 rounded-lg p-3"><p className="text-gray-500 mb-0.5">추론 레이턴시</p><p className="text-white font-medium">~30ms (TensorRT)</p></div>
          </div>
        </div>
      )}
    </div>
  )
}
