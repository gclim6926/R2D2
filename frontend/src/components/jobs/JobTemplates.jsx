import { useState, useEffect } from 'react'
import { categoryConfig } from './JobList'
import api from '../../utils/api'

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

export default function JobTemplates({ robot, onRefresh, user }) {
  const [templates, setTemplates] = useState([])
  const [loading, setLoading] = useState(false)
  const [creating, setCreating] = useState(false)
  const [selectedTemplate, setSelectedTemplate] = useState(null)
  const [filterCategory, setFilterCategory] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')

  // Load templates
  const loadTemplates = async () => {
    if (!robot) return
    setLoading(true)
    try {
      const data = await api.jobs.templates(robot.id)
      setTemplates(data)
    } catch (e) {
      console.error('Failed to load templates:', e)
      setTemplates([])
    }
    setLoading(false)
  }

  useEffect(() => {
    loadTemplates()
  }, [robot?.id])

  // Create Job from template
  const handleCreateFromTemplate = async (template) => {
    setCreating(true)
    try {
      await api.jobs.duplicate(template.id)
      if (onRefresh) onRefresh()
      setSelectedTemplate(null)
      alert(`"${template.name}" 템플릿에서 새 Job이 생성되었습니다.`)
    } catch (e) {
      alert('Job 생성에 실패했습니다: ' + e.message)
    }
    setCreating(false)
  }

  // Delete template (revert to regular job)
  const handleDeleteTemplate = async (template) => {
    if (!confirm(`"${template.name}" 템플릿을 삭제하시겠습니까?`)) return
    try {
      await api.jobs.delete(template.id)
      loadTemplates()
      if (onRefresh) onRefresh()
    } catch (e) {
      alert('삭제에 실패했습니다: ' + e.message)
    }
  }

  // Filter templates
  const filteredTemplates = templates.filter(t => {
    if (filterCategory !== 'all' && t.category !== filterCategory) return false
    if (searchQuery) {
      const q = searchQuery.toLowerCase()
      return (
        (t.name || '').toLowerCase().includes(q) ||
        (t.job_type || '').toLowerCase().includes(q) ||
        (t.description || '').toLowerCase().includes(q) ||
        (t.tags || []).some(tag => tag.toLowerCase().includes(q))
      )
    }
    return true
  })

  // Built-in suggestion templates (pre-defined, not from API)
  const builtInSuggestions = [
    { name: 'Pick & Place - Basic', category: 'manipulation', job_type: 'pick_and_place', difficulty_level: 'easy', description: '기본 물체 집기-놓기 작업. 단일 객체를 지정된 위치로 옮깁니다.' },
    { name: 'Pick & Place - Multi Object', category: 'manipulation', job_type: 'pick_and_place', difficulty_level: 'medium', description: '여러 물체를 순서대로 집어 목표 위치에 배치합니다.' },
    { name: 'Drawer Open/Close', category: 'manipulation', job_type: 'open_drawer', difficulty_level: 'medium', description: '서랍을 열고 닫는 작업. 손잡이 파지 + 당기기/밀기 동작 포함.' },
    { name: 'Screw Tightening', category: 'assembly', job_type: 'screw_tightening', difficulty_level: 'hard', description: '나사를 집어 지정된 구멍에 삽입하고 조이는 정밀 조립 작업.' },
    { name: 'Cable Routing', category: 'assembly', job_type: 'cable_routing', difficulty_level: 'expert', description: '유연한 케이블을 지정된 경로를 따라 배선하는 고난이도 작업.' },
    { name: 'Visual Inspection', category: 'inspection', job_type: 'visual_check', difficulty_level: 'easy', description: '카메라를 사용하여 제품의 외관 결함을 검사합니다.' },
    { name: 'Waypoint Navigation', category: 'locomotion', job_type: 'navigate_waypoint', difficulty_level: 'medium', description: '지정된 경유점들을 순서대로 방문하는 자율 주행 작업.' },
  ]

  const handleCreateFromSuggestion = async (suggestion) => {
    setCreating(true)
    try {
      await api.jobs.create({
        robot_id: robot.id,
        name: suggestion.name,
        job_type: suggestion.job_type,
        category: suggestion.category,
        description: suggestion.description,
        difficulty_level: suggestion.difficulty_level,
        priority: 'medium',
        is_template: true,
        created_by: user?.name || user?.email || '',
        tags: [],
        target_object: '',
        success_criteria: '',
        environment_conditions: '',
        expected_duration: '',
        additional_notes: '',
      })
      loadTemplates()
      if (onRefresh) onRefresh()
    } catch (e) {
      alert('템플릿 생성에 실패했습니다: ' + e.message)
    }
    setCreating(false)
  }

  return (
    <div className="space-y-5">
      {/* My Templates */}
      <div className="bg-gray-800/70 rounded-xl border border-gray-700/50 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-700/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2" />
              </svg>
              <span className="text-sm font-medium text-gray-200">저장된 템플릿</span>
              <span className="text-[11px] text-orange-400 bg-orange-500/15 px-2 py-0.5 rounded-full">{templates.length}</span>
            </div>
            <button
              onClick={loadTemplates}
              className="text-xs text-gray-500 hover:text-gray-300 transition-colors"
            >
              새로고침
            </button>
          </div>

          {/* Filter & Search */}
          <div className="flex items-center gap-3 mt-3">
            <div className="flex items-center gap-1">
              <button
                onClick={() => setFilterCategory('all')}
                className={`text-[11px] px-2 py-1 rounded-md transition-colors ${
                  filterCategory === 'all' ? 'bg-orange-500/20 text-orange-400' : 'text-gray-500 hover:text-gray-300'
                }`}
              >
                전체
              </button>
              {Object.entries(categoryConfig).map(([key, cfg]) => (
                <button
                  key={key}
                  onClick={() => setFilterCategory(key)}
                  className={`text-[11px] px-2 py-1 rounded-md transition-colors ${
                    filterCategory === key ? 'bg-orange-500/20 text-orange-400' : 'text-gray-500 hover:text-gray-300'
                  }`}
                >
                  {cfg.icon}
                </button>
              ))}
            </div>
            <div className="flex-1 relative">
              <svg className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="템플릿 검색..."
                className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-gray-700/50 border border-gray-600/50 text-xs text-gray-300 placeholder-gray-500 focus:outline-none focus:border-orange-500/50"
              />
            </div>
          </div>
        </div>

        <div className="p-4">
          {loading ? (
            <div className="text-center py-8">
              <div className="w-8 h-8 border-2 border-orange-400 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
              <p className="text-xs text-gray-500">로딩 중...</p>
            </div>
          ) : filteredTemplates.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-3xl mb-2">📑</div>
              <p className="text-gray-400 text-sm">
                {templates.length === 0 ? '저장된 템플릿이 없습니다' : '검색 결과가 없습니다'}
              </p>
              <p className="text-gray-500 text-xs mt-1">
                {templates.length === 0 ? 'Job 관리에서 Job을 템플릿으로 저장하거나, 아래 추천 템플릿을 사용하세요' : '검색 조건을 변경해 보세요'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredTemplates.map(t => {
                const cat = categoryConfig[t.category]
                const diff = difficultyConfig[t.difficulty_level]
                return (
                  <div
                    key={t.id}
                    className={`bg-gray-700/30 rounded-xl border transition-all cursor-pointer group ${
                      selectedTemplate?.id === t.id
                        ? 'border-orange-500/50 bg-orange-500/5'
                        : 'border-gray-600/30 hover:border-gray-500/50'
                    }`}
                    onClick={() => setSelectedTemplate(selectedTemplate?.id === t.id ? null : t)}
                  >
                    <div className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">{cat?.icon || '📋'}</span>
                          <div>
                            <div className="text-sm font-medium text-gray-200 group-hover:text-white transition-colors">
                              {t.name}
                            </div>
                            <div className="text-[10px] text-gray-500">
                              {cat?.label} {t.job_type ? `· ${t.job_type}` : ''}
                            </div>
                          </div>
                        </div>
                        {diff && (
                          <span className="text-[10px]" title={`난이도: ${diff.label}`}>
                            {diff.icon}
                          </span>
                        )}
                      </div>
                      {t.description && (
                        <p className="text-[11px] text-gray-400 line-clamp-2 mb-2">{t.description}</p>
                      )}
                      {t.tags && t.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mb-2">
                          {t.tags.slice(0, 3).map((tag, i) => (
                            <span key={i} className="text-[9px] px-1.5 py-0.5 rounded bg-gray-600/50 text-gray-400">{tag}</span>
                          ))}
                        </div>
                      )}
                      {t.created_by && (
                        <div className="text-[10px] text-gray-500">by {t.created_by}</div>
                      )}
                    </div>

                    {/* Action buttons (visible on selection) */}
                    {selectedTemplate?.id === t.id && (
                      <div className="px-4 pb-3 flex items-center gap-2 border-t border-gray-600/30 pt-3">
                        <button
                          onClick={e => { e.stopPropagation(); handleCreateFromTemplate(t) }}
                          disabled={creating}
                          className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-orange-500/20 text-orange-400 text-xs font-medium hover:bg-orange-500/30 transition-colors disabled:opacity-50"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                          </svg>
                          이 템플릿으로 Job 생성
                        </button>
                        <button
                          onClick={e => { e.stopPropagation(); handleDeleteTemplate(t) }}
                          className="px-3 py-2 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                          title="템플릿 삭제"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Suggested Templates */}
      <div className="bg-gray-800/70 rounded-xl border border-gray-700/50 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-700/50">
          <div className="flex items-center gap-2">
            <svg className="w-5 h-5 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
            <span className="text-sm font-medium text-gray-200">추천 템플릿</span>
            <span className="text-[10px] text-gray-500 ml-1">클릭하여 내 템플릿으로 추가</span>
          </div>
        </div>

        <div className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2">
            {builtInSuggestions.map((s, i) => {
              const cat = categoryConfig[s.category]
              const diff = difficultyConfig[s.difficulty_level]
              const alreadyExists = templates.some(t => t.name === s.name)
              return (
                <button
                  key={i}
                  onClick={() => !alreadyExists && handleCreateFromSuggestion(s)}
                  disabled={alreadyExists || creating}
                  className={`text-left p-3 rounded-xl border transition-all ${
                    alreadyExists
                      ? 'bg-gray-700/20 border-gray-700/30 opacity-50 cursor-not-allowed'
                      : 'bg-gray-700/30 border-gray-600/30 hover:border-amber-500/30 hover:bg-amber-500/5 cursor-pointer'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-sm">{cat?.icon || '📋'}</span>
                    <span className="text-xs font-medium text-gray-200 truncate">{s.name}</span>
                    {diff && <span className="text-[10px] ml-auto">{diff.icon}</span>}
                  </div>
                  <p className="text-[10px] text-gray-500 line-clamp-2">{s.description}</p>
                  {alreadyExists && (
                    <div className="text-[10px] text-emerald-400 mt-1.5 flex items-center gap-1">
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      추가됨
                    </div>
                  )}
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
