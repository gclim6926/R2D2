import { useState, useEffect } from 'react'
import api from '../../utils/api'

const failureCategories = [
  { id: 'trajectory', label: '궤적 추적 실패', icon: '📉', color: 'text-blue-400', bg: 'bg-blue-500/10', desc: 'EE 궤적이 목표 경로에서 크게 이탈' },
  { id: 'grasp', label: '파지 실패', icon: '🤏', color: 'text-amber-400', bg: 'bg-amber-500/10', desc: '오브젝트 그립 시도 실패 또는 미끄러짐' },
  { id: 'collision', label: '충돌', icon: '💥', color: 'text-rose-400', bg: 'bg-rose-500/10', desc: '로봇-환경 간 비정상 접촉 발생' },
  { id: 'physics', label: '물리 파라미터 불일치', icon: '⚙️', color: 'text-violet-400', bg: 'bg-violet-500/10', desc: '마찰, 질량 등 시뮬레이션과 실제 차이' },
  { id: 'timeout', label: '타임아웃', icon: '⏰', color: 'text-gray-400', bg: 'bg-gray-500/10', desc: '제한 시간 내 태스크 미완료' },
]

export default function FailureCases({ robot, job }) {
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState(null)

  useEffect(() => { loadReports() }, [robot.id])

  const loadReports = async () => {
    setLoading(true)
    try {
      const data = await api.gap.reports(robot.id)
      setReports(data)
    } catch (e) { console.error(e) }
    setLoading(false)
  }

  // Generate mock failure cases from gap reports
  const generateFailureCases = () => {
    if (reports.length === 0) return []
    const cases = []
    const r = reports[reports.length - 1]
    const gapScore = r.gap_score || 10

    failureCategories.forEach(cat => {
      const count = Math.floor(Math.random() * Math.max(1, gapScore / 3)) + 1
      for (let i = 0; i < count; i++) {
        cases.push({
          id: `${cat.id}-${i}`,
          category: cat.id,
          episode: Math.floor(Math.random() * 100),
          severity: ['low', 'medium', 'high'][Math.floor(Math.random() * 3)],
          timestamp: `2026-02-${10 + Math.floor(Math.random() * 10)}T${10 + Math.floor(Math.random() * 12)}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}:00`,
          sim_reproduced: Math.random() > 0.3,
          description: `Episode ${Math.floor(Math.random() * 100)}에서 ${cat.label} 발생`,
        })
      }
    })
    return cases.sort((a, b) => b.severity === 'high' ? 1 : -1)
  }

  const failureCases = generateFailureCases()
  const filteredCases = selectedCategory ? failureCases.filter(c => c.category === selectedCategory) : failureCases

  const severityConfig = {
    low: { label: 'Low', color: 'text-blue-400', bg: 'bg-blue-500/20' },
    medium: { label: 'Medium', color: 'text-amber-400', bg: 'bg-amber-500/20' },
    high: { label: 'High', color: 'text-rose-400', bg: 'bg-rose-500/20' },
  }

  // Count by category
  const categoryCounts = {}
  failureCategories.forEach(cat => {
    categoryCounts[cat.id] = failureCases.filter(c => c.category === cat.id).length
  })

  if (loading) return <div className="flex items-center justify-center py-12"><div className="w-8 h-8 border-4 border-rose-400 border-t-transparent rounded-full animate-spin"></div></div>

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">실패 케이스 분석</h2>
        <button onClick={loadReports} className="text-xs text-gray-400 hover:text-white px-3 py-1.5 bg-gray-700 rounded-lg">새로고침</button>
      </div>

      {/* Category filter cards */}
      <div className="grid grid-cols-5 gap-3">
        {failureCategories.map(cat => (
          <button key={cat.id} onClick={() => setSelectedCategory(selectedCategory === cat.id ? null : cat.id)}
            className={`p-4 rounded-xl border transition-all text-left ${
              selectedCategory === cat.id ? `${cat.bg} border-current ${cat.color}` : 'bg-gray-800 border-gray-700/50 hover:bg-gray-700/50'
            }`}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xl">{cat.icon}</span>
              <span className={`text-lg font-bold ${cat.color}`}>{categoryCounts[cat.id] || 0}</span>
            </div>
            <p className={`text-xs font-medium ${selectedCategory === cat.id ? cat.color : 'text-gray-300'}`}>{cat.label}</p>
            <p className="text-[10px] text-gray-500 mt-0.5">{cat.desc}</p>
          </button>
        ))}
      </div>

      {/* Summary */}
      <div className="bg-gray-800 rounded-xl p-4 border border-gray-700/50">
        <div className="grid grid-cols-4 gap-4">
          <div className="text-center">
            <p className="text-gray-500 text-xs mb-1">총 실패 건수</p>
            <p className="text-2xl font-bold text-white">{failureCases.length}</p>
          </div>
          <div className="text-center">
            <p className="text-gray-500 text-xs mb-1">High 심각도</p>
            <p className="text-2xl font-bold text-rose-400">{failureCases.filter(c => c.severity === 'high').length}</p>
          </div>
          <div className="text-center">
            <p className="text-gray-500 text-xs mb-1">Sim 재현 성공</p>
            <p className="text-2xl font-bold text-emerald-400">{failureCases.filter(c => c.sim_reproduced).length}</p>
          </div>
          <div className="text-center">
            <p className="text-gray-500 text-xs mb-1">분석 보고서</p>
            <p className="text-2xl font-bold text-white">{reports.length}</p>
          </div>
        </div>
      </div>

      {/* Failure case list */}
      {failureCases.length > 0 ? (
        <div className="bg-gray-800 rounded-xl p-5 border border-gray-700/50">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-white font-medium">
              실패 케이스 목록 {selectedCategory && <span className="text-gray-500 text-sm">({failureCategories.find(c => c.id === selectedCategory)?.label})</span>}
            </h3>
            {selectedCategory && (
              <button onClick={() => setSelectedCategory(null)} className="text-xs text-gray-400 hover:text-white px-2 py-1 bg-gray-700 rounded">필터 해제</button>
            )}
          </div>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {filteredCases.map(fc => {
              const cat = failureCategories.find(c => c.id === fc.category)
              const sev = severityConfig[fc.severity]
              return (
                <div key={fc.id} className="flex items-center justify-between p-3 bg-gray-900/50 rounded-lg hover:bg-gray-900/80 transition-all">
                  <div className="flex items-center gap-3">
                    <span className="text-lg">{cat?.icon}</span>
                    <div>
                      <p className="text-sm text-gray-300">{fc.description}</p>
                      <p className="text-[10px] text-gray-500">{fc.timestamp?.slice(0, 16).replace('T', ' ')}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`text-[10px] px-2 py-0.5 rounded ${sev.bg} ${sev.color}`}>{sev.label}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded ${fc.sim_reproduced ? 'bg-emerald-500/20 text-emerald-400' : 'bg-gray-500/20 text-gray-400'}`}>
                      {fc.sim_reproduced ? 'Sim 재현됨' : '미재현'}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      ) : (
        <div className="bg-gray-800 rounded-xl p-8 text-center border border-gray-700/50">
          <p className="text-gray-400">Gap 분석 보고서가 없어 실패 케이스를 생성할 수 없습니다.</p>
          <p className="text-gray-500 text-sm mt-1">Gap 대시보드에서 Sim-to-Real 분석을 먼저 실행하세요.</p>
        </div>
      )}
    </div>
  )
}
