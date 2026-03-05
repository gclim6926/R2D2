import { useState, useEffect } from 'react'
import api from '../../utils/api'

export default function GapDashboard({ robot }) {
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { loadReports() }, [robot.id])

  const loadReports = async () => {
    setLoading(true)
    try { setReports(await api.gap.reports(robot.id)) } catch (e) { console.error(e) }
    setLoading(false)
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-white">Sim-to-Real Gap 대시보드</h2>

      <div className="grid grid-cols-4 gap-4">
        <div className="bg-gray-800 rounded-xl p-4 border border-rose-500/20">
          <p className="text-gray-500 text-xs mb-1">Sim 성공률</p>
          <p className="text-2xl font-bold text-white">{reports.length > 0 ? `${(reports[reports.length-1].sim_task_success_rate * 100).toFixed(1)}%` : '--%'}</p>
        </div>
        <div className="bg-gray-800 rounded-xl p-4 border border-rose-500/20">
          <p className="text-gray-500 text-xs mb-1">Real 성공률</p>
          <p className="text-2xl font-bold text-white">{reports.length > 0 ? `${(reports[reports.length-1].real_task_success_rate * 100).toFixed(1)}%` : '--%'}</p>
        </div>
        <div className="bg-gray-800 rounded-xl p-4 border border-rose-500/20">
          <p className="text-gray-500 text-xs mb-1">Gap Score</p>
          <p className="text-2xl font-bold text-rose-400">{reports.length > 0 ? reports[reports.length-1].gap_score.toFixed(3) : '--'}</p>
        </div>
        <div className="bg-gray-800 rounded-xl p-4 border border-emerald-500/20">
          <p className="text-gray-500 text-xs mb-1">Transfer Score</p>
          <p className="text-2xl font-bold text-emerald-400">{reports.length > 0 ? `${reports[reports.length-1].transfer_score.toFixed(1)}` : '--'}</p>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-8"><div className="w-8 h-8 border-2 border-rose-400 border-t-transparent rounded-full animate-spin mx-auto"></div></div>
      ) : reports.length === 0 ? (
        <div className="bg-gray-800 rounded-xl p-8 text-center border border-gray-700/50">
          <p className="text-gray-400">Gap 분석 결과가 없습니다</p>
          <p className="text-gray-600 text-sm mt-2">Sim 결과와 Real 결과를 제출하면 Gap 분석이 실행됩니다.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {reports.map(r => (
            <div key={r.id} className="bg-gray-800 rounded-xl p-4 border border-gray-700/50 hover:border-rose-500/30 transition-all">
              <div className="flex items-center justify-between mb-2">
                <span className="text-white text-sm font-medium">Report: {r.id.slice(0, 8)}</span>
                <span className="text-gray-500 text-xs">{r.created_at}</span>
              </div>
              <div className="grid grid-cols-4 gap-3 text-xs">
                <div><span className="text-gray-500">Sim:</span> <span className="text-white">{(r.sim_task_success_rate*100).toFixed(1)}%</span></div>
                <div><span className="text-gray-500">Real:</span> <span className="text-white">{(r.real_task_success_rate*100).toFixed(1)}%</span></div>
                <div><span className="text-gray-500">Gap:</span> <span className="text-rose-400">{r.gap_score.toFixed(3)}</span></div>
                <div><span className="text-gray-500">Transfer:</span> <span className="text-emerald-400">{r.transfer_score.toFixed(1)}</span></div>
              </div>
              {r.recommendations.length > 0 && (
                <div className="mt-2 p-2 bg-gray-900/50 rounded-lg">
                  {r.recommendations.map((rec, i) => <p key={i} className="text-gray-400 text-xs">- {rec}</p>)}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
