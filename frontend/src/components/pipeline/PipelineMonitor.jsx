import { useState, useEffect } from 'react'
import api from '../../utils/api'

const stepConfig = {
  teleop: { label: 'Teleop', color: 'cyan', bg: 'bg-cyan-500/20', text: 'text-cyan-400', border: 'border-cyan-500/30' },
  sdg: { label: 'SDG', color: 'violet', bg: 'bg-violet-500/20', text: 'text-violet-400', border: 'border-violet-500/30' },
  training: { label: 'Train', color: 'amber', bg: 'bg-amber-500/20', text: 'text-amber-400', border: 'border-amber-500/30' },
  validation: { label: 'Validate', color: 'rose', bg: 'bg-rose-500/20', text: 'text-rose-400', border: 'border-rose-500/30' },
  deploy: { label: 'Deploy', color: 'emerald', bg: 'bg-emerald-500/20', text: 'text-emerald-400', border: 'border-emerald-500/30' },
}

const statusIcons = {
  pending: { icon: '⏳', color: 'text-gray-400' },
  running: { icon: '🔄', color: 'text-blue-400' },
  completed: { icon: '✅', color: 'text-emerald-400' },
  failed: { icon: '❌', color: 'text-rose-400' },
  cancelled: { icon: '⛔', color: 'text-gray-500' },
}

export default function PipelineMonitor({ robot, job }) {
  const [pipelines, setPipelines] = useState([])
  const [selectedPipeline, setSelectedPipeline] = useState(null)
  const [runs, setRuns] = useState([])
  const [selectedRun, setSelectedRun] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => { loadPipelines() }, [robot.id])

  const loadPipelines = async () => {
    setLoading(true)
    try {
      const data = await api.pipeline.list()
      setPipelines(data)
      if (data.length > 0) {
        setSelectedPipeline(data[0])
        await loadRuns(data[0].id)
      }
    } catch (e) { console.error(e) }
    setLoading(false)
  }

  const loadRuns = async (pipelineId) => {
    try {
      const data = await api.pipeline.runs(pipelineId)
      setRuns(data)
      if (data.length > 0) setSelectedRun(data[data.length - 1])
    } catch (e) { console.error(e); setRuns([]) }
  }

  if (loading) return <div className="flex items-center justify-center py-12"><div className="w-8 h-8 border-4 border-sky-400 border-t-transparent rounded-full animate-spin"></div></div>

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">파이프라인 실행 모니터링</h2>
        <button onClick={loadPipelines} className="text-xs text-gray-400 hover:text-white px-3 py-1.5 bg-gray-700 rounded-lg">새로고침</button>
      </div>

      {pipelines.length === 0 ? (
        <div className="bg-gray-800 rounded-xl p-8 text-center border border-gray-700/50">
          <div className="w-16 h-16 rounded-full bg-sky-500/10 flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-sky-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
          </div>
          <p className="text-gray-400">파이프라인이 없습니다. 파이프라인 구성 탭에서 먼저 생성하세요.</p>
        </div>
      ) : (
        <div className="grid grid-cols-4 gap-4">
          {/* Left: Pipeline & Run selector */}
          <div className="col-span-1 space-y-3">
            <div>
              <p className="text-xs text-gray-500 font-medium uppercase mb-2">파이프라인</p>
              {pipelines.map(p => (
                <button key={p.id} onClick={() => { setSelectedPipeline(p); loadRuns(p.id) }}
                  className={`w-full text-left p-3 rounded-lg border mb-1 transition-all ${selectedPipeline?.id === p.id ? 'bg-sky-500/10 border-sky-500/50' : 'bg-gray-800 border-gray-700/50 hover:bg-gray-700/50'}`}>
                  <div className="text-sm text-white font-medium truncate">{p.name}</div>
                  <div className="text-[10px] text-gray-500 mt-0.5">{p.steps?.length || 0} 단계 | {p.status}</div>
                </button>
              ))}
            </div>
            {runs.length > 0 && (
              <div>
                <p className="text-xs text-gray-500 font-medium uppercase mb-2">실행 기록</p>
                {runs.slice().reverse().map(r => {
                  const si = statusIcons[r.status] || statusIcons.pending
                  return (
                    <button key={r.id} onClick={() => setSelectedRun(r)}
                      className={`w-full text-left p-2 rounded-lg border mb-1 transition-all ${selectedRun?.id === r.id ? 'bg-sky-500/10 border-sky-500/50' : 'bg-gray-800 border-gray-700/50 hover:bg-gray-700/50'}`}>
                      <div className="flex items-center gap-2">
                        <span className="text-sm">{si.icon}</span>
                        <span className="text-xs text-gray-400 truncate">{r.started_at?.slice(0, 16).replace('T', ' ')}</span>
                      </div>
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          {/* Right: Pipeline visualization */}
          <div className="col-span-3 space-y-4">
            {selectedPipeline && (
              <>
                {/* Pipeline flow */}
                <div className="bg-gray-800 rounded-xl p-5 border border-gray-700/50">
                  <h3 className="text-white font-medium mb-4">파이프라인 흐름: {selectedPipeline.name}</h3>
                  <div className="flex items-center gap-2 flex-wrap">
                    {(selectedPipeline.steps || []).map((step, idx) => {
                      const sc = stepConfig[step.type] || stepConfig.training
                      const stepStatus = selectedRun?.step_statuses?.[step.id]
                      const si = statusIcons[stepStatus?.status || 'pending']

                      return (
                        <div key={step.id} className="flex items-center gap-2">
                          <div className={`px-4 py-3 ${sc.bg} rounded-lg border ${sc.border} relative`}>
                            <div className="flex items-center gap-2">
                              <span className={`text-sm font-medium ${sc.text}`}>{sc.label}</span>
                              {selectedRun && <span className="text-xs">{si.icon}</span>}
                            </div>
                            <p className="text-[10px] text-gray-500 mt-0.5">{step.label || step.type}</p>
                            {stepStatus?.status === 'running' && (
                              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gray-700 rounded-b-lg overflow-hidden">
                                <div className="h-full bg-blue-400 animate-pulse" style={{ width: '60%' }}></div>
                              </div>
                            )}
                          </div>
                          {idx < selectedPipeline.steps.length - 1 && (
                            <svg className="w-6 h-6 text-gray-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>

                {/* Run details */}
                {selectedRun && (
                  <div className="bg-gray-800 rounded-xl p-5 border border-gray-700/50">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-white font-medium">실행 상세</h3>
                      <span className={`px-2 py-1 text-xs rounded ${statusIcons[selectedRun.status]?.color || ''} bg-gray-700/50`}>
                        {statusIcons[selectedRun.status]?.icon} {selectedRun.status}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-3 text-xs mb-4">
                      <div className="bg-gray-900/50 rounded-lg p-3"><p className="text-gray-500 mb-0.5">시작 시간</p><p className="text-white">{selectedRun.started_at?.slice(0, 19).replace('T', ' ') || '-'}</p></div>
                      <div className="bg-gray-900/50 rounded-lg p-3"><p className="text-gray-500 mb-0.5">완료 시간</p><p className="text-white">{selectedRun.completed_at?.slice(0, 19).replace('T', ' ') || '진행 중'}</p></div>
                      <div className="bg-gray-900/50 rounded-lg p-3"><p className="text-gray-500 mb-0.5">단계 완료</p><p className="text-white">
                        {Object.values(selectedRun.step_statuses || {}).filter(s => s.status === 'completed').length} / {Object.keys(selectedRun.step_statuses || {}).length}
                      </p></div>
                    </div>

                    {/* Step status table */}
                    <div className="space-y-2">
                      {Object.entries(selectedRun.step_statuses || {}).map(([stepId, status]) => {
                        const step = selectedPipeline.steps?.find(s => s.id === stepId)
                        const sc2 = stepConfig[step?.type] || stepConfig.training
                        const si2 = statusIcons[status.status || 'pending']
                        return (
                          <div key={stepId} className="flex items-center justify-between p-3 bg-gray-900/50 rounded-lg">
                            <div className="flex items-center gap-3">
                              <span className="text-sm">{si2.icon}</span>
                              <span className={`text-sm font-medium ${sc2.text}`}>{sc2.label}: {step?.label || stepId}</span>
                            </div>
                            <div className="flex items-center gap-3 text-xs text-gray-500">
                              {status.started_at && <span>시작: {status.started_at.slice(11, 19)}</span>}
                              {status.completed_at && <span>완료: {status.completed_at.slice(11, 19)}</span>}
                              <span className={si2.color}>{status.status}</span>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}

                {runs.length === 0 && (
                  <div className="bg-gray-800 rounded-xl p-6 text-center border border-gray-700/50">
                    <p className="text-gray-400 text-sm">아직 실행 기록이 없습니다. 파이프라인 목록에서 실행을 시작하세요.</p>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
