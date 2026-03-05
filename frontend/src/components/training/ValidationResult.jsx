import { useState, useEffect } from 'react'
import api from '../../utils/api'

export default function ValidationResult({ robot, job }) {
  const [models, setModels] = useState([])
  const [selectedModel, setSelectedModel] = useState(null)
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(true)
  const [running, setRunning] = useState(false)

  useEffect(() => { loadModels() }, [robot.id])

  const loadModels = async () => {
    setLoading(true)
    try {
      const data = await api.training.models.list(robot.id)
      setModels(data)
      if (data.length > 0) {
        setSelectedModel(data[0])
        await loadResults(data[0].id)
      }
    } catch (e) { console.error(e) }
    setLoading(false)
  }

  const loadResults = async (modelId) => {
    try {
      const data = await api.validation.results(modelId)
      setResults(data)
    } catch (e) { console.error(e); setResults([]) }
  }

  const runValidation = async () => {
    if (!selectedModel) return
    setRunning(true)
    try {
      await api.validation.run({
        model_id: selectedModel.id,
        robot_id: robot.id,
        scenario: 'digital_twin',
        num_episodes: 50,
      })
      await loadResults(selectedModel.id)
    } catch (e) { console.error(e) }
    setRunning(false)
  }

  const latestResult = results.length > 0 ? results[results.length - 1] : null

  if (loading) return <div className="flex items-center justify-center py-12"><div className="w-8 h-8 border-4 border-amber-400 border-t-transparent rounded-full animate-spin"></div></div>

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-white">Sim 검증</h2>

      <div className="bg-gray-800 rounded-xl p-5 border border-amber-500/20">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-lg bg-amber-500/10 flex items-center justify-center">
            <svg className="w-5 h-5 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          </div>
          <div>
            <h3 className="text-white font-medium">Digital Twin 기반 Policy 검증</h3>
            <p className="text-gray-500 text-xs">시뮬레이션 환경에서 학습된 Policy의 성능을 정량 평가합니다</p>
          </div>
        </div>

        {/* Model selector */}
        <div className="mb-4">
          <label className="text-sm text-gray-400 mb-1 block">검증할 모델 선택</label>
          <div className="flex items-center gap-3">
            <select value={selectedModel?.id || ''} onChange={e => {
              const m = models.find(m => m.id === e.target.value)
              setSelectedModel(m)
              if (m) loadResults(m.id)
            }} className="flex-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-amber-400">
              {models.length === 0 && <option value="">학습된 모델이 없습니다</option>}
              {models.map(m => <option key={m.id} value={m.id}>{m.name} ({m.model_type}) v{m.version || '1.0'}</option>)}
            </select>
            <button onClick={runValidation} disabled={!selectedModel || running}
              className="px-4 py-2 bg-amber-500 text-white rounded-lg text-sm font-medium hover:bg-amber-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2">
              {running && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>}
              {running ? '검증 중...' : '검증 실행'}
            </button>
          </div>
        </div>

        {/* Result metrics */}
        <div className="grid grid-cols-4 gap-4">
          <div className="bg-gray-900/50 rounded-lg p-4">
            <p className="text-gray-500 text-xs mb-1">DT Task 성공률</p>
            <p className="text-2xl font-bold text-amber-400">{latestResult ? `${(latestResult.task_success_rate * 100).toFixed(1)}%` : '--%'}</p>
          </div>
          <div className="bg-gray-900/50 rounded-lg p-4">
            <p className="text-gray-500 text-xs mb-1">궤적 정확도</p>
            <p className="text-2xl font-bold text-amber-400">{latestResult ? `${((1 - latestResult.avg_trajectory_error) * 100).toFixed(1)}%` : '--'}</p>
          </div>
          <div className="bg-gray-900/50 rounded-lg p-4">
            <p className="text-gray-500 text-xs mb-1">에피소드 수</p>
            <p className="text-2xl font-bold text-white">{latestResult?.episodes || '--'}</p>
          </div>
          <div className="bg-gray-900/50 rounded-lg p-4">
            <p className="text-gray-500 text-xs mb-1">검증 상태</p>
            <p className={`text-2xl font-bold ${latestResult?.status === 'completed' ? 'text-emerald-400' : 'text-gray-400'}`}>
              {latestResult?.status === 'completed' ? 'Pass' : latestResult?.status || '--'}
            </p>
          </div>
        </div>
      </div>

      {/* Results history */}
      {results.length > 0 && (
        <div className="bg-gray-800 rounded-xl p-5 border border-gray-700/50">
          <h3 className="text-white font-medium mb-3">검증 이력</h3>
          <div className="space-y-2">
            {results.slice().reverse().map((r, idx) => (
              <div key={r.id || idx} className="flex items-center justify-between p-3 bg-gray-900/50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full ${r.status === 'completed' ? 'bg-emerald-400' : r.status === 'failed' ? 'bg-rose-400' : 'bg-amber-400 animate-pulse'}`}></div>
                  <span className="text-sm text-gray-300">{r.scenario || 'digital_twin'}</span>
                  <span className="text-xs text-gray-500">{r.created_at?.slice(0, 16).replace('T', ' ')}</span>
                </div>
                <div className="flex items-center gap-4 text-xs">
                  <span className="text-amber-400">성공률: {(r.task_success_rate * 100).toFixed(1)}%</span>
                  <span className="text-gray-400">궤적오차: {r.avg_trajectory_error?.toFixed(4)}</span>
                  <span className={`px-2 py-0.5 rounded ${r.status === 'completed' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-gray-500/20 text-gray-400'}`}>{r.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {results.length === 0 && !loading && (
        <div className="bg-gray-800 rounded-xl p-6 text-center border border-gray-700/50">
          <p className="text-gray-400 text-sm">검증 결과가 없습니다. 학습된 모델을 선택하여 검증을 실행하세요.</p>
        </div>
      )}

      <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
        <p className="text-blue-400 text-xs">Sim-to-Real Gap 분석은 상단 메뉴의 <strong>5단계 Evaluation</strong> &gt; Gap 대시보드에서 확인하세요.</p>
      </div>
    </div>
  )
}
