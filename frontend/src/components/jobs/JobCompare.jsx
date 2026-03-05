import { useState, useMemo } from 'react'
import { categoryConfig } from './JobList'

const statusLabels = {
  created: '생성됨', data_collecting: '데이터 수집 중', training: '학습 중', trained: '학습 완료', deployed: '배포됨',
}
const statusColors = {
  created: 'text-gray-400', data_collecting: 'text-cyan-400', training: 'text-amber-400',
  trained: 'text-emerald-400', deployed: 'text-blue-400',
}

const difficultyOrder = { easy: 1, medium: 2, hard: 3, expert: 4 }
const difficultyConfig = {
  easy: { label: 'Easy', color: 'emerald', icon: '🟢' },
  medium: { label: 'Medium', color: 'amber', icon: '🟡' },
  hard: { label: 'Hard', color: 'orange', icon: '🟠' },
  expert: { label: 'Expert', color: 'rose', icon: '🔴' },
}
const priorityConfig = {
  low: { label: 'Low', color: 'gray' },
  medium: { label: 'Medium', color: 'blue' },
  high: { label: 'High', color: 'amber' },
  critical: { label: 'Critical', color: 'rose' },
}

const stageLabels = { teleop: 'Teleop', sdg: 'SDG', training: 'Train', deploy: 'Deploy' }
const stageColors = { teleop: 'cyan', sdg: 'violet', training: 'amber', deploy: 'emerald' }
const stageStatusIcons = {
  pending: '○',
  in_progress: '◑',
  completed: '●',
}

const compareFields = [
  { key: 'status', label: '상태' },
  { key: 'category', label: '카테고리' },
  { key: 'job_type', label: 'Job Type' },
  { key: 'difficulty_level', label: '난이도' },
  { key: 'priority', label: '우선순위' },
  { key: 'target_object', label: '대상 객체' },
  { key: 'success_criteria', label: '성공 기준' },
  { key: 'environment_conditions', label: '환경 조건' },
  { key: 'expected_duration', label: '예상 소요시간' },
  { key: 'pipeline_progress', label: '파이프라인 진행' },
  { key: 'data_stats', label: '데이터 통계' },
  { key: 'tags', label: '태그' },
  { key: 'created_by', label: '생성자' },
  { key: 'created_at', label: '생성일' },
]

function formatDate(dateStr) {
  if (!dateStr) return '-'
  try {
    return new Date(dateStr).toLocaleDateString('ko-KR', { year: 'numeric', month: 'short', day: 'numeric' })
  } catch { return dateStr }
}

function renderCellValue(field, job) {
  const val = job[field.key]
  switch (field.key) {
    case 'status':
      return (
        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${statusColors[val] || 'text-gray-400'} bg-${statusColors[val]?.replace('text-', '').replace('-400', '-500/20') || 'gray-500/20'}`}>
          {statusLabels[val] || val || '-'}
        </span>
      )
    case 'category': {
      const cat = categoryConfig[val]
      return cat ? <span className="text-xs">{cat.icon} {cat.label}</span> : <span className="text-xs text-gray-500">-</span>
    }
    case 'difficulty_level': {
      const d = difficultyConfig[val]
      return d ? <span className="text-xs">{d.icon} {d.label}</span> : <span className="text-xs text-gray-500">-</span>
    }
    case 'priority': {
      const p = priorityConfig[val]
      return p ? <span className="text-xs">{p.label}</span> : <span className="text-xs text-gray-500">-</span>
    }
    case 'pipeline_progress': {
      const progress = job.progress || {}
      return (
        <div className="flex items-center gap-1.5">
          {Object.entries(stageLabels).map(([key, label]) => {
            const st = progress[key] || 'pending'
            const c = stageColors[key]
            return (
              <div key={key} className="flex items-center gap-0.5" title={`${label}: ${st}`}>
                <span className={`text-xs ${st === 'completed' ? `text-${c}-400` : st === 'in_progress' ? `text-${c}-400 animate-pulse` : 'text-gray-600'}`}>
                  {stageStatusIcons[st]}
                </span>
                <span className="text-[10px] text-gray-500">{label}</span>
              </div>
            )
          })}
        </div>
      )
    }
    case 'data_stats':
      return (
        <div className="flex items-center gap-3 text-[11px] text-gray-400">
          <span>Teleop: {job.teleop_session_count || 0}</span>
          <span>DS: {job.dataset_count || 0}</span>
          <span>Exp: {job.experiment_count || 0}</span>
        </div>
      )
    case 'tags': {
      const tags = job.tags || []
      if (tags.length === 0) return <span className="text-xs text-gray-500">-</span>
      return (
        <div className="flex flex-wrap gap-1">
          {tags.slice(0, 3).map((t, i) => (
            <span key={i} className="text-[10px] px-1.5 py-0.5 rounded bg-gray-700 text-gray-400">{t}</span>
          ))}
          {tags.length > 3 && <span className="text-[10px] text-gray-500">+{tags.length - 3}</span>}
        </div>
      )
    }
    case 'created_at':
      return <span className="text-xs text-gray-400">{formatDate(val)}</span>
    default:
      return <span className="text-xs text-gray-300">{val || '-'}</span>
  }
}

export default function JobCompare({ robot, jobs }) {
  const [selectedIds, setSelectedIds] = useState([])
  const [showSelector, setShowSelector] = useState(true)

  const availableJobs = useMemo(() => {
    return (jobs || []).filter(j => !j.is_template)
  }, [jobs])

  const selectedJobs = useMemo(() => {
    return selectedIds.map(id => availableJobs.find(j => j.id === id)).filter(Boolean)
  }, [selectedIds, availableJobs])

  const toggleJob = (id) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : prev.length < 4 ? [...prev, id] : prev
    )
  }

  const clearAll = () => setSelectedIds([])

  // --- Summary Stats ---
  const summaryStats = useMemo(() => {
    if (selectedJobs.length < 2) return null
    const stats = {
      avgDifficulty: 0,
      categories: {},
      statuses: {},
      completionRates: [],
    }
    selectedJobs.forEach(j => {
      stats.avgDifficulty += (difficultyOrder[j.difficulty_level] || 2)
      stats.categories[j.category] = (stats.categories[j.category] || 0) + 1
      stats.statuses[j.status] = (stats.statuses[j.status] || 0) + 1
      const progress = j.progress || {}
      const completed = Object.values(progress).filter(v => v === 'completed').length
      stats.completionRates.push(Math.round((completed / 4) * 100))
    })
    stats.avgDifficulty = Math.round(stats.avgDifficulty / selectedJobs.length * 10) / 10
    return stats
  }, [selectedJobs])

  return (
    <div className="space-y-4">
      {/* Job Selector */}
      <div className="bg-gray-800/70 rounded-xl border border-gray-700/50 overflow-hidden">
        <button
          onClick={() => setShowSelector(!showSelector)}
          className="w-full px-5 py-3 flex items-center justify-between hover:bg-gray-700/30 transition-colors"
        >
          <div className="flex items-center gap-3">
            <svg className="w-5 h-5 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            <span className="text-sm font-medium text-gray-200">
              비교할 Job 선택
              <span className="text-gray-500 ml-2">({selectedIds.length}/4)</span>
            </span>
          </div>
          <svg className={`w-4 h-4 text-gray-400 transition-transform ${showSelector ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {showSelector && (
          <div className="px-5 pb-4 border-t border-gray-700/50">
            <div className="flex items-center justify-between py-2">
              <span className="text-xs text-gray-500">최대 4개까지 선택 가능</span>
              {selectedIds.length > 0 && (
                <button onClick={clearAll} className="text-xs text-gray-500 hover:text-orange-400 transition-colors">
                  전체 해제
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 max-h-60 overflow-y-auto">
              {availableJobs.map(j => {
                const isSelected = selectedIds.includes(j.id)
                const cat = categoryConfig[j.category]
                return (
                  <button
                    key={j.id}
                    onClick={() => toggleJob(j.id)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg text-left text-xs transition-all border ${
                      isSelected
                        ? 'bg-orange-500/15 border-orange-500/40 text-orange-300'
                        : 'bg-gray-700/30 border-gray-600/30 text-gray-400 hover:bg-gray-700/50 hover:text-gray-300'
                    }`}
                  >
                    <div className={`w-4 h-4 rounded border flex items-center justify-center flex-shrink-0 ${
                      isSelected ? 'bg-orange-500 border-orange-500' : 'border-gray-600'
                    }`}>
                      {isSelected && (
                        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-medium">{j.name}</div>
                      <div className="text-[10px] text-gray-500 truncate">
                        {cat?.icon} {cat?.label} {j.job_type ? `· ${j.job_type}` : ''}
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
            {availableJobs.length === 0 && (
              <div className="text-center py-6 text-gray-500 text-sm">
                비교할 Job이 없습니다. Job 관리 탭에서 Job을 생성하세요.
              </div>
            )}
          </div>
        )}
      </div>

      {/* Not enough selection */}
      {selectedJobs.length < 2 && (
        <div className="bg-gray-800/50 rounded-xl border border-gray-700/50 p-8 text-center">
          <div className="text-3xl mb-3">
            <svg className="w-12 h-12 mx-auto text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <p className="text-gray-400 text-sm">2개 이상의 Job을 선택하면 비교 분석이 표시됩니다</p>
          <p className="text-gray-500 text-xs mt-1">위에서 비교할 Job을 선택하세요 (최대 4개)</p>
        </div>
      )}

      {/* Summary Stats */}
      {summaryStats && (
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-gray-800/70 rounded-xl border border-gray-700/50 p-4">
            <div className="text-[10px] text-gray-500 uppercase tracking-wider mb-2">평균 난이도</div>
            <div className="text-2xl font-bold text-orange-400">
              {summaryStats.avgDifficulty.toFixed(1)}
              <span className="text-xs text-gray-500 ml-1">/ 4</span>
            </div>
          </div>
          <div className="bg-gray-800/70 rounded-xl border border-gray-700/50 p-4">
            <div className="text-[10px] text-gray-500 uppercase tracking-wider mb-2">카테고리 분포</div>
            <div className="flex flex-wrap gap-1">
              {Object.entries(summaryStats.categories).map(([cat, count]) => (
                <span key={cat} className="text-xs px-2 py-0.5 rounded-full bg-gray-700 text-gray-300">
                  {categoryConfig[cat]?.icon} {count}
                </span>
              ))}
            </div>
          </div>
          <div className="bg-gray-800/70 rounded-xl border border-gray-700/50 p-4">
            <div className="text-[10px] text-gray-500 uppercase tracking-wider mb-2">파이프라인 완료율</div>
            <div className="flex items-center gap-2">
              {summaryStats.completionRates.map((rate, i) => (
                <div key={i} className="flex-1 text-center">
                  <div className="text-lg font-bold text-gray-200">{rate}%</div>
                  <div className="text-[10px] text-gray-500 truncate">{selectedJobs[i]?.name}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Comparison Table */}
      {selectedJobs.length >= 2 && (
        <div className="bg-gray-800/70 rounded-xl border border-gray-700/50 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-700/50">
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider w-36 bg-gray-800/50 sticky left-0">
                    항목
                  </th>
                  {selectedJobs.map((j, i) => (
                    <th key={j.id} className="text-left px-4 py-3 min-w-[200px]">
                      <div className="flex items-center gap-2">
                        <div className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold ${
                          i === 0 ? 'bg-orange-500/20 text-orange-400' :
                          i === 1 ? 'bg-blue-500/20 text-blue-400' :
                          i === 2 ? 'bg-emerald-500/20 text-emerald-400' :
                          'bg-violet-500/20 text-violet-400'
                        }`}>
                          {String.fromCharCode(65 + i)}
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-200 truncate max-w-[160px]">{j.name}</div>
                          <div className="text-[10px] text-gray-500">{categoryConfig[j.category]?.icon} {j.job_type || j.category}</div>
                        </div>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {compareFields.map((field, idx) => (
                  <tr key={field.key} className={`border-b border-gray-700/30 ${idx % 2 === 0 ? '' : 'bg-gray-800/30'}`}>
                    <td className="px-4 py-2.5 text-xs font-medium text-gray-500 bg-gray-800/50 sticky left-0">
                      {field.label}
                    </td>
                    {selectedJobs.map(j => {
                      return (
                        <td key={j.id} className="px-4 py-2.5">
                          {renderCellValue(field, j)}
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Pipeline Progress Visual Comparison */}
      {selectedJobs.length >= 2 && (
        <div className="bg-gray-800/70 rounded-xl border border-gray-700/50 p-5">
          <h3 className="text-sm font-medium text-gray-300 mb-4 flex items-center gap-2">
            <svg className="w-4 h-4 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
            파이프라인 진행도 비교
          </h3>
          <div className="space-y-3">
            {selectedJobs.map((j, i) => {
              const progress = j.progress || {}
              const completedCount = Object.values(progress).filter(v => v === 'completed').length
              const pct = Math.round((completedCount / 4) * 100)
              return (
                <div key={j.id} className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={`w-5 h-5 rounded flex items-center justify-center text-[10px] font-bold ${
                        i === 0 ? 'bg-orange-500/20 text-orange-400' :
                        i === 1 ? 'bg-blue-500/20 text-blue-400' :
                        i === 2 ? 'bg-emerald-500/20 text-emerald-400' :
                        'bg-violet-500/20 text-violet-400'
                      }`}>{String.fromCharCode(65 + i)}</div>
                      <span className="text-xs text-gray-300">{j.name}</span>
                    </div>
                    <span className="text-xs text-gray-500">{pct}%</span>
                  </div>
                  <div className="flex items-center gap-1">
                    {['teleop', 'sdg', 'training', 'deploy'].map(step => {
                      const st = progress[step] || 'pending'
                      const c = stageColors[step]
                      return (
                        <div key={step} className="flex-1">
                          <div className={`h-6 rounded flex items-center justify-center text-[10px] font-medium ${
                            st === 'completed' ? `bg-${c}-500/25 text-${c}-400 border border-${c}-500/30` :
                            st === 'in_progress' ? `bg-${c}-500/10 text-${c}-400/60 border border-${c}-500/20 animate-pulse` :
                            'bg-gray-700/40 text-gray-600 border border-gray-700/50'
                          }`}>
                            {stageLabels[step]}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
