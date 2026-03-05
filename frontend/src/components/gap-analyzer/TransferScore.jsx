import { useState, useEffect } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import api from '../../utils/api'

export default function TransferScore({ robot, job }) {
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { loadReports() }, [robot.id])

  const loadReports = async () => {
    setLoading(true)
    try {
      const data = await api.gap.reports(robot.id)
      setReports(data)
    } catch (e) { console.error(e) }
    setLoading(false)
  }

  const getScoreColor = (score) => {
    if (score >= 80) return '#10B981'
    if (score >= 50) return '#F59E0B'
    return '#EF4444'
  }

  const getScoreLabel = (score) => {
    if (score >= 80) return { label: '우수', desc: '배포 권장', color: 'text-emerald-400', bg: 'bg-emerald-500/20' }
    if (score >= 50) return { label: '보통', desc: '추가 튜닝 필요', color: 'text-amber-400', bg: 'bg-amber-500/20' }
    return { label: '미흡', desc: '재학습 권장', color: 'text-rose-400', bg: 'bg-rose-500/20' }
  }

  const chartData = reports.map((r, idx) => ({
    name: `Report ${idx + 1}`,
    transfer_score: r.transfer_score || 0,
    gap_score: r.gap_score || 0,
    sim_rate: (r.sim_task_success_rate || 0) * 100,
    real_rate: (r.real_task_success_rate || 0) * 100,
  }))

  if (loading) return <div className="flex items-center justify-center py-12"><div className="w-8 h-8 border-4 border-rose-400 border-t-transparent rounded-full animate-spin"></div></div>

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">전이 점수 (Transfer Score)</h2>
        <button onClick={loadReports} className="text-xs text-gray-400 hover:text-white px-3 py-1.5 bg-gray-700 rounded-lg">새로고침</button>
      </div>

      {/* Score legend */}
      <div className="bg-gray-800 rounded-xl p-5 border border-gray-700/50">
        <h3 className="text-white font-medium mb-3">Transfer Score 기준</h3>
        <div className="grid grid-cols-3 gap-3">
          {[
            ['80+', '우수', '배포 권장 - Sim-to-Real 전이 품질이 높습니다', 'bg-emerald-500/20', 'text-emerald-400', 'border-emerald-500/30'],
            ['50-80', '보통', '추가 튜닝 필요 - Domain Randomization 강화 권장', 'bg-amber-500/20', 'text-amber-400', 'border-amber-500/30'],
            ['< 50', '미흡', '재학습 권장 - 시뮬레이션/실로봇 간 큰 격차', 'bg-rose-500/20', 'text-rose-400', 'border-rose-500/30'],
          ].map(([range, label, desc, bg, text, border]) => (
            <div key={range} className={`${bg} rounded-lg p-4 border ${border}`}>
              <div className="flex items-center gap-2 mb-1">
                <span className={`text-lg font-bold ${text}`}>{range}</span>
                <span className={`text-sm font-medium ${text}`}>{label}</span>
              </div>
              <p className="text-[11px] text-gray-400">{desc}</p>
            </div>
          ))}
        </div>
      </div>

      {reports.length > 0 ? (
        <>
          {/* Chart */}
          <div className="bg-gray-800 rounded-xl p-5 border border-gray-700/50">
            <h3 className="text-white font-medium mb-3">모델별 Transfer Score</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="name" stroke="#6B7280" tick={{ fontSize: 10 }} />
                <YAxis stroke="#6B7280" tick={{ fontSize: 10 }} domain={[0, 100]} />
                <Tooltip contentStyle={{ background: '#1F2937', border: '1px solid #374151', borderRadius: '8px', fontSize: '12px' }} />
                <Bar dataKey="transfer_score" name="Transfer Score" radius={[4, 4, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell key={index} fill={getScoreColor(entry.transfer_score)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Score cards */}
          <div className="bg-gray-800 rounded-xl p-5 border border-gray-700/50">
            <h3 className="text-white font-medium mb-3">상세 분석</h3>
            <div className="space-y-3">
              {reports.map((r, idx) => {
                const scoreInfo = getScoreLabel(r.transfer_score || 0)
                return (
                  <div key={r.id || idx} className="p-4 bg-gray-900/50 rounded-lg flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className={`w-14 h-14 rounded-lg ${scoreInfo.bg} flex items-center justify-center`}>
                        <span className={`text-xl font-bold ${scoreInfo.color}`}>{(r.transfer_score || 0).toFixed(0)}</span>
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className={`text-sm font-medium ${scoreInfo.color}`}>{scoreInfo.label}</span>
                          <span className="text-xs text-gray-500">{scoreInfo.desc}</span>
                        </div>
                        <p className="text-xs text-gray-500 mt-0.5">
                          Sim: {((r.sim_task_success_rate || 0) * 100).toFixed(1)}% | Real: {((r.real_task_success_rate || 0) * 100).toFixed(1)}% | Gap: {(r.gap_score || 0).toFixed(1)}
                        </p>
                      </div>
                    </div>
                    <div className="text-xs text-gray-500">{r.created_at?.slice(0, 10)}</div>
                  </div>
                )
              })}
            </div>
          </div>
        </>
      ) : (
        <div className="bg-gray-800 rounded-xl p-8 text-center border border-gray-700/50">
          <p className="text-gray-400">Gap 분석 보고서가 없습니다. Gap 대시보드에서 Sim-to-Real 분석을 먼저 실행하세요.</p>
        </div>
      )}
    </div>
  )
}
