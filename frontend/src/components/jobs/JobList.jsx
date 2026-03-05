import { useState, useMemo } from 'react'
import api from '../../utils/api'

export const categoryConfig = {
  dexterous: {
    label: 'Dexterous',
    icon: '🎯',
    desc: '정밀 조작 — 부품 조립, 도구 사용, 바늘 꿰기',
    tier: 'Skill Tier (ACT/Diffusion)',
    examples: ['부품 조립 (PCB 커넥터)', '도구 사용 (스패너/가위)', '바늘 꿰기 / 실 연결'],
  },
  deformable: {
    label: 'Deformable',
    icon: '🧶',
    desc: '변형 물체 — 요리, 의류 정리, 케이블 관리',
    tier: 'Skill Tier',
    examples: ['요리 (잼 바르기/야채 썰기)', '의류 정리 (수건 접기/옷걸이)', '케이블 정리 (하네스)'],
  },
  contact_rich: {
    label: 'Contact-Rich',
    icon: '✋',
    desc: '접촉 풍부 — 표면 청소, 문/서랍 열기, Peg-in-Hole',
    tier: 'Skill Tier',
    examples: ['표면 청소 (걸레/칠판)', '문/서랍 열기 (회전+직선)', '끼워 맞추기 (Peg-in-Hole)'],
  },
  long_horizon: {
    label: 'Long-Horizon',
    icon: '🔗',
    desc: '복합 Task — 샌드위치 만들기, 포장, 정리 정돈',
    tier: 'Intelligence Tier (VLA)',
    examples: ['샌드위치 만들기 (다단계)', '포장 및 물류 (접기→담기→밀봉)', '정리 정돈 (분류→배치→닫기)'],
  },
  custom: {
    label: 'Custom',
    icon: '⚙️',
    desc: '사용자 정의 — 직접 Task Type을 입력합니다',
    examples: [],
  },
}

const statusLabels = {
  created: '생성됨',
  data_collecting: '데이터 수집 중',
  training: '학습 중',
  trained: '학습 완료',
  deployed: '배포됨',
}

const statusColors = {
  created: 'text-gray-400 bg-gray-500/20',
  data_collecting: 'text-cyan-400 bg-cyan-500/20',
  training: 'text-amber-400 bg-amber-500/20',
  trained: 'text-emerald-400 bg-emerald-500/20',
  deployed: 'text-blue-400 bg-blue-500/20',
}

const difficultyConfig = {
  easy: { label: 'Easy', color: 'emerald', icon: '🟢' },
  medium: { label: 'Medium', color: 'amber', icon: '🟡' },
  hard: { label: 'Hard', color: 'orange', icon: '🟠' },
  expert: { label: 'Expert', color: 'rose', icon: '🔴' },
}

const priorityConfig = {
  low: { label: 'Low', color: 'gray', icon: '⬜' },
  medium: { label: 'Medium', color: 'blue', icon: '🔵' },
  high: { label: 'High', color: 'amber', icon: '🟡' },
  critical: { label: 'Critical', color: 'rose', icon: '🔴' },
}

const resetPolicyOptions = [
  { id: 'manual', label: '수동 리셋', desc: '사람이 직접 초기 상태로 복원' },
  { id: 'auto', label: '자동 리셋', desc: '로봇이 자동으로 초기화 동작 수행' },
  { id: 'semi', label: '반자동', desc: '사람 확인 후 로봇이 리셋 실행' },
]

const sortOptions = [
  { id: 'newest', label: '최신순' },
  { id: 'oldest', label: '오래된순' },
  { id: 'name', label: '이름순' },
  { id: 'priority', label: '우선순위순' },
]

const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 }

export default function JobList({ robot, jobs, selectedJob, onSelectJob, onRefresh, user, onMenuChange }) {
  const [showForm, setShowForm] = useState(false)
  const [editingJob, setEditingJob] = useState(null) // null = 생성, object = 편집
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [viewMode, setViewMode] = useState('list') // 'list' | 'table'
  const [expandedJobs, setExpandedJobs] = useState(new Set())

  // 필터 상태
  const [filterStatus, setFilterStatus] = useState('all') // 'all', 'created', 'data_collecting', ...
  const [filterCategory, setFilterCategory] = useState('all')
  const [filterMine, setFilterMine] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState('newest')
  const [showFilters, setShowFilters] = useState(false)

  // 기본 정보
  const [name, setName] = useState('')
  const [customType, setCustomType] = useState('')
  const [category, setCategory] = useState('dexterous')
  const [description, setDescription] = useState('')

  // 작업 환경 & 목표
  const [targetObject, setTargetObject] = useState('')
  const [workspace, setWorkspace] = useState('')
  const [successCriteria, setSuccessCriteria] = useState('')
  const [environmentConditions, setEnvironmentConditions] = useState('')
  const [expectedDuration, setExpectedDuration] = useState('30')
  const [resetPolicy, setResetPolicy] = useState('manual')
  const [envPhotos, setEnvPhotos] = useState([]) // { file, preview }

  // 관리
  const [priority, setPriority] = useState('medium')
  const [tagsInput, setTagsInput] = useState('')
  const [additionalNotes, setAdditionalNotes] = useState('')



  const resetForm = () => {
    setName(''); setCustomType(''); setCategory('dexterous'); setDescription('')
    setTargetObject(''); setWorkspace(''); setSuccessCriteria(''); setEnvironmentConditions('')
    setExpectedDuration('30'); setResetPolicy('manual'); setEnvPhotos([])
    setPriority('medium'); setTagsInput(''); setAdditionalNotes(''); setShowAdvanced(false)
  }

  const toggleExpand = (jobId, e) => {
    e.stopPropagation()
    setExpandedJobs(prev => {
      const next = new Set(prev)
      if (next.has(jobId)) next.delete(jobId)
      else next.add(jobId)
      return next
    })
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return ''
    try {
      return new Date(dateStr).toLocaleDateString('ko-KR', { year: 'numeric', month: 'short', day: 'numeric' })
    } catch { return dateStr }
  }

  const DetailField = ({ label, value, icon }) => (
    <div>
      <p className="text-[10px] text-gray-600 mb-0.5">{icon && <span className="mr-1">{icon}</span>}{label}</p>
      <p className="text-xs text-gray-300 leading-relaxed">
        {value || <span className="text-gray-700">-</span>}
      </p>
    </div>
  )

  const StatBadge = ({ label, value, color }) => {
    const colorMap = {
      cyan: 'bg-cyan-500/10 border-cyan-500/20 text-cyan-400',
      emerald: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400',
      amber: 'bg-amber-500/10 border-amber-500/20 text-amber-400',
    }
    const cls = colorMap[color] || colorMap.cyan
    return (
      <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border ${cls.split(' ').slice(0, 2).join(' ')}`}>
        <span className={`font-semibold text-xs ${cls.split(' ')[2]}`}>{value}</span>
        <span className="text-gray-500 text-[10px]">{label}</span>
      </div>
    )
  }

  const handlePhotoUpload = (e) => {
    const files = Array.from(e.target.files)
    const newPhotos = files.map(file => ({
      file,
      preview: URL.createObjectURL(file),
    }))
    setEnvPhotos(prev => [...prev, ...newPhotos].slice(0, 4)) // max 4장
  }

  const removePhoto = (index) => {
    setEnvPhotos(prev => {
      const updated = [...prev]
      URL.revokeObjectURL(updated[index].preview)
      updated.splice(index, 1)
      return updated
    })
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    try {
      const payload = {
        robot_id: robot.id,
        name,
        job_type: category === 'custom' ? customType : categoryConfig[category]?.label || category,
        category,
        description,
        target_object: targetObject,
        workspace,
        success_criteria: successCriteria,
        environment_conditions: environmentConditions,
        expected_duration: expectedDuration,
        reset_policy: resetPolicy,
        priority,
        tags: tagsInput.split(',').map(t => t.trim()).filter(t => t),
        additional_notes: additionalNotes,
        created_by: user?.name || user?.email || '',
      }

      if (editingJob) {
        // 편집 모드
        await api.jobs.update(editingJob.id, payload)
      } else {
        // 생성 모드
        const created = await api.jobs.create(payload)
        onSelectJob(created)
      }
      setShowForm(false)
      setEditingJob(null)
      resetForm()
      onRefresh()
    } catch (e) {
      console.error(e)
    }
  }

  const handleEdit = (job, e) => {
    e?.stopPropagation()
    setEditingJob(job)
    setName(job.name)
    setCustomType(job.category === 'custom' ? job.job_type : '')
    setCategory(job.category || 'dexterous')
    setDescription(job.description || '')
    setTargetObject(job.target_object || '')
    setWorkspace(job.workspace || '')
    setSuccessCriteria(job.success_criteria || '')
    setEnvironmentConditions(job.environment_conditions || '')
    setExpectedDuration(job.expected_duration || '30')
    setResetPolicy(job.reset_policy || 'manual')
    setPriority(job.priority || 'medium')
    setTagsInput((job.tags || []).join(', '))
    setAdditionalNotes(job.additional_notes || '')
    setEnvPhotos([])
    setShowForm(true)
    setShowAdvanced(false)
  }

  const handleDelete = async (id, e) => {
    e.stopPropagation()
    if (!confirm('이 Task를 삭제하시겠습니까?')) return
    try {
      await api.jobs.delete(id)
      if (selectedJob?.id === id) onSelectJob(null)
      onRefresh()
    } catch (e) {
      console.error(e)
    }
  }

  const handleDuplicate = async (id, e) => {
    e.stopPropagation()
    try {
      const duplicated = await api.jobs.duplicate(id)
      onRefresh()
      onSelectJob(duplicated)
    } catch (e) {
      console.error(e)
    }
  }

  const handleSaveAsTemplate = async (job, e) => {
    e.stopPropagation()
    try {
      await api.jobs.update(job.id, { is_template: true })
      onRefresh()
    } catch (e) {
      console.error(e)
    }
  }



  // 필터링 + 정렬
  const filteredJobs = useMemo(() => {
    let result = [...jobs]

    // 상태 필터
    if (filterStatus !== 'all') {
      result = result.filter(j => j.status === filterStatus)
    }

    // 카테고리 필터
    if (filterCategory !== 'all') {
      result = result.filter(j => j.category === filterCategory)
    }

    // 내가 생성한 것만
    if (filterMine && user) {
      const me = user.name || user.email || ''
      result = result.filter(j => j.created_by === me)
    }

    // 검색
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      result = result.filter(j =>
        j.name.toLowerCase().includes(q) ||
        (j.job_type || '').toLowerCase().includes(q) ||
        (j.description || '').toLowerCase().includes(q) ||
        (j.tags || []).some(t => t.toLowerCase().includes(q))
      )
    }

    // 정렬
    result.sort((a, b) => {
      switch (sortBy) {
        case 'newest': return (b.created_at || '').localeCompare(a.created_at || '')
        case 'oldest': return (a.created_at || '').localeCompare(b.created_at || '')
        case 'name': return a.name.localeCompare(b.name)
        case 'priority': return (priorityOrder[a.priority] ?? 9) - (priorityOrder[b.priority] ?? 9)
        default: return 0
      }
    })

    return result
  }, [jobs, filterStatus, filterCategory, filterMine, searchQuery, sortBy, user])

  // 상태별 카운트
  const statusCounts = useMemo(() => {
    const counts = { all: jobs.length }
    jobs.forEach(j => { counts[j.status] = (counts[j.status] || 0) + 1 })
    return counts
  }, [jobs])

  const activeFilterCount = [filterStatus !== 'all', filterCategory !== 'all', filterMine, searchQuery.trim()].filter(Boolean).length

  return (
    <div className="space-y-4">
      {/* 헤더 + 액션 바 */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">Task 관리</h2>
          <p className="text-gray-500 text-sm mt-0.5">로봇이 수행할 작업(Task)을 정의하고 관리합니다</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 bg-orange-500/20 text-orange-400 rounded-lg hover:bg-orange-500/30 transition-all text-sm font-medium border border-orange-500/30"
        >
          + 새 Task
        </button>
      </div>

      {/* 검색 + 필터 + 정렬 + 뷰 전환 바 */}
      <div className="bg-gray-800/50 rounded-xl p-3 border border-gray-700/50 space-y-3">
        {/* 상단 행: 검색 + 정렬 + 뷰 */}
        <div className="flex items-center gap-3">
          {/* 검색 */}
          <div className="relative flex-1">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
              placeholder="이름, 태그, Task Type 검색..."
              className="w-full pl-10 pr-3 py-2 bg-gray-700/50 border border-gray-600/50 rounded-lg text-white text-sm focus:outline-none focus:border-orange-400/50 placeholder-gray-500"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            )}
          </div>

          {/* 필터 토글 */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5 border ${showFilters || activeFilterCount > 0
              ? 'bg-orange-500/15 text-orange-400 border-orange-500/30'
              : 'bg-gray-700/50 text-gray-400 border-gray-600/50 hover:text-white'
              }`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
            </svg>
            필터
            {activeFilterCount > 0 && (
              <span className="text-[10px] bg-orange-500 text-white w-4 h-4 rounded-full flex items-center justify-center font-bold">{activeFilterCount}</span>
            )}
          </button>

          {/* 정렬 */}
          <select value={sortBy} onChange={e => setSortBy(e.target.value)}
            className="px-3 py-2 bg-gray-700/50 border border-gray-600/50 rounded-lg text-gray-300 text-sm focus:outline-none focus:border-orange-400/50">
            {sortOptions.map(opt => (
              <option key={opt.id} value={opt.id}>{opt.label}</option>
            ))}
          </select>

          {/* 뷰 모드 전환 */}
          <div className="flex items-center bg-gray-700/50 rounded-lg border border-gray-600/50 p-0.5">
            <button onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-md transition-all ${viewMode === 'list' ? 'bg-gray-600 text-white' : 'text-gray-500 hover:text-gray-300'}`}
              title="리스트 뷰">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h10" />
              </svg>
            </button>
            <button onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-md transition-all ${viewMode === 'table' ? 'bg-gray-600 text-white' : 'text-gray-500 hover:text-gray-300'}`}
              title="테이블 뷰">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>

        {/* 필터 패널 (접기/펼치기) */}
        {showFilters && (
          <div className="pt-3 border-t border-gray-700/50 space-y-3">
            {/* 상태 필터 칩 */}
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] text-gray-500 font-medium w-12 shrink-0">상태</span>
              {[{ id: 'all', label: '전체' }, ...Object.entries(statusLabels).map(([k, v]) => ({ id: k, label: v }))].map(s => (
                <button key={s.id} onClick={() => setFilterStatus(s.id)}
                  className={`px-2.5 py-1 rounded-full text-xs font-medium transition-all ${filterStatus === s.id
                    ? s.id === 'all' ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30' : `${statusColors[s.id] || ''} border border-current/20`
                    : 'bg-gray-700/50 text-gray-500 border border-transparent hover:text-gray-300'
                    }`}
                >
                  {s.label}
                  {statusCounts[s.id] !== undefined && <span className="ml-1 opacity-60">{statusCounts[s.id]}</span>}
                </button>
              ))}
            </div>

            {/* Task Type 필터 칩 */}
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] text-gray-500 font-medium w-12 shrink-0">Type</span>
              <button onClick={() => setFilterCategory('all')}
                className={`px-2.5 py-1 rounded-full text-xs font-medium transition-all ${filterCategory === 'all' ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30' : 'bg-gray-700/50 text-gray-500 border border-transparent hover:text-gray-300'
                  }`}>전체</button>
              {Object.entries(categoryConfig).map(([key, cfg]) => (
                <button key={key} onClick={() => setFilterCategory(key)}
                  className={`px-2.5 py-1 rounded-full text-xs font-medium transition-all flex items-center gap-1 ${filterCategory === key ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30' : 'bg-gray-700/50 text-gray-500 border border-transparent hover:text-gray-300'
                    }`}>
                  <span>{cfg.icon}</span>{cfg.label}
                </button>
              ))}
            </div>

            {/* 내 Job만 보기 */}
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-gray-500 font-medium w-12 shrink-0">기타</span>
              <button onClick={() => setFilterMine(!filterMine)}
                className={`px-2.5 py-1 rounded-full text-xs font-medium transition-all flex items-center gap-1 ${filterMine ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30' : 'bg-gray-700/50 text-gray-500 border border-transparent hover:text-gray-300'
                  }`}>
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                내가 생성한 Task만
              </button>
              {activeFilterCount > 0 && (
                <button onClick={() => { setFilterStatus('all'); setFilterCategory('all'); setFilterMine(false); setSearchQuery('') }}
                  className="px-2.5 py-1 rounded-full text-xs text-gray-500 hover:text-gray-300 transition-all flex items-center gap-1">
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                  필터 초기화
                </button>
              )}
            </div>
          </div>
        )}

        {/* 결과 카운트 */}
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>{filteredJobs.length}개 Task {filteredJobs.length !== jobs.length && `(전체 ${jobs.length}개 중)`}</span>
          {viewMode === 'list' && filteredJobs.length > 0 && (
            <button
              onClick={() => {
                if (expandedJobs.size >= filteredJobs.length) {
                  setExpandedJobs(new Set())
                } else {
                  setExpandedJobs(new Set(filteredJobs.map(j => j.id)))
                }
              }}
              className="text-gray-600 hover:text-gray-400 transition-colors text-[11px]"
            >
              {expandedJobs.size >= filteredJobs.length ? '모두 접기' : '모두 펼치기'}
            </button>
          )}
        </div>
      </div>

      {/* 생성/편집 폼 */}
      {showForm && (
        <form onSubmit={handleCreate} className="bg-gray-800 rounded-xl border border-orange-500/20 overflow-hidden">

          {/* 섹션 헤더 */}
          <div className="px-5 pt-4 pb-2 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-1 h-4 rounded-full bg-orange-400"></div>
              <span className="text-xs font-bold text-gray-300 uppercase tracking-wider">
                {editingJob ? 'Task 편집' : '새 Task 생성'}
              </span>
              {editingJob && (
                <span className="text-[10px] px-2 py-0.5 bg-cyan-500/15 text-cyan-400 rounded-full">
                  {editingJob.name}
                </span>
              )}
            </div>
          </div>

          {/* 섹션 1: 기본 정보 */}
          <div className="p-5 space-y-4">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-1 h-4 rounded-full bg-orange-400"></div>
              <span className="text-xs font-bold text-gray-300 uppercase tracking-wider">기본 정보</span>
            </div>

            <div>
              <label className="text-xs text-gray-400 mb-1.5 block font-medium">Task 이름 <span className="text-rose-400">*</span></label>
              <input
                type="text" value={name} onChange={e => setName(e.target.value)} required
                placeholder="예: 빨간 컵 집어 옮기기"
                className="w-full px-3 py-2.5 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-orange-400 placeholder-gray-500"
              />
            </div>

            <div>
              <label className="text-xs text-gray-400 mb-2 block font-medium">Task Type <span className="text-rose-400">*</span></label>
              <div className="grid grid-cols-5 gap-2">
                {Object.entries(categoryConfig).map(([key, cfg]) => (
                  <button key={key} type="button" onClick={() => { setCategory(key); setCustomType('') }}
                    className={`p-3 rounded-lg border text-left transition-all ${category === key
                      ? 'bg-orange-500/15 border-orange-500/50 ring-1 ring-orange-500/30'
                      : 'bg-gray-700/50 border-gray-600/50 hover:border-gray-500'
                      }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xl">{cfg.icon}</span>
                      <span className={`text-[11px] font-semibold ${category === key ? 'text-orange-300' : 'text-gray-300'}`}>{cfg.label}</span>
                    </div>
                    <div className="text-[10px] text-gray-500 leading-snug">{cfg.desc}</div>
                    {cfg.tier && category === key && (
                      <div className={`text-[9px] mt-1.5 px-1.5 py-0.5 rounded-full inline-block ${cfg.tier.includes('Intelligence') ? 'bg-violet-500/15 text-violet-400' : 'bg-cyan-500/15 text-cyan-400'
                        }`}>{cfg.tier}</div>
                    )}
                  </button>
                ))}
              </div>

              {/* Custom 선택 시 직접 입력 */}
              {category === 'custom' && (
                <div className="mt-3">
                  <input
                    type="text" value={customType} onChange={e => setCustomType(e.target.value)}
                    placeholder="사용자 정의 Task Type 이름 입력"
                    required
                    className="w-full px-3 py-2.5 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-orange-400 placeholder-gray-500"
                  />
                </div>
              )}

              {/* 선택된 Type 예시 */}
              {categoryConfig[category]?.examples?.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {categoryConfig[category].examples.map((ex, i) => (
                    <span key={i} className="px-2 py-0.5 bg-gray-700/50 text-gray-500 text-[10px] rounded-full border border-gray-600/30">
                      {ex}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="text-xs text-gray-400 mb-1.5 block font-medium">설명</label>
              <input
                type="text" value={description} onChange={e => setDescription(e.target.value)}
                placeholder="이 Task에 대한 간단한 설명 (선택)"
                className="w-full px-3 py-2.5 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-orange-400 placeholder-gray-500"
              />
            </div>
          </div>

          {/* 섹션 2: 작업 환경 & 목표 (항상 표시) */}
          <div className="p-5 space-y-4 border-t border-gray-700/30">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-1 h-4 rounded-full bg-cyan-400"></div>
              <span className="text-xs font-bold text-gray-300 uppercase tracking-wider">작업 환경 & 목표</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-gray-400 mb-1.5 block font-medium">대상 객체</label>
                <input type="text" value={targetObject} onChange={e => setTargetObject(e.target.value)}
                  placeholder="예: 빨간 컵, 서랍 손잡이, PCB 커넥터"
                  className="w-full px-3 py-2.5 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-cyan-400 placeholder-gray-500" />
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-1.5 block font-medium">작업 공간</label>
                <input type="text" value={workspace} onChange={e => setWorkspace(e.target.value)}
                  placeholder="예: 80×60cm 테이블, 높이 72cm"
                  className="w-full px-3 py-2.5 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-cyan-400 placeholder-gray-500" />
              </div>
            </div>

            <div>
              <label className="text-xs text-gray-400 mb-1.5 block font-medium">성공 기준 <span className="text-rose-400">*</span></label>
              <textarea value={successCriteria} onChange={e => setSuccessCriteria(e.target.value)}
                placeholder="예: 컵을 5cm 이상 들어올리고, 목표 위치 2cm 이내에 배치"
                required
                rows={2}
                className="w-full px-3 py-2.5 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-cyan-400 placeholder-gray-500 resize-none" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-gray-400 mb-1.5 block font-medium">환경 조건</label>
                <input type="text" value={environmentConditions} onChange={e => setEnvironmentConditions(e.target.value)}
                  placeholder="예: 실내 연구실, 조명 양호, 나무 테이블"
                  className="w-full px-3 py-2.5 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-cyan-400 placeholder-gray-500" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-gray-400 mb-1.5 block font-medium">에피소드 제한시간</label>
                  <div className="flex items-center gap-2">
                    <input type="number" value={expectedDuration} onChange={e => setExpectedDuration(e.target.value)}
                      min="1" max="600"
                      className="w-full px-3 py-2.5 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-cyan-400" />
                    <span className="text-gray-500 text-xs shrink-0">sec</span>
                  </div>
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1.5 block font-medium">리셋 정책</label>
                  <select value={resetPolicy} onChange={e => setResetPolicy(e.target.value)}
                    className="w-full px-3 py-2.5 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-cyan-400">
                    {resetPolicyOptions.map(opt => (
                      <option key={opt.id} value={opt.id}>{opt.label}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* 환경 사진 첨부 */}
            <div>
              <label className="text-xs text-gray-400 mb-2 block font-medium">환경 사진 <span className="text-gray-600">(최대 4장)</span></label>
              <div className="flex items-start gap-3">
                {/* 업로드된 사진 미리보기 */}
                {envPhotos.map((photo, i) => (
                  <div key={i} className="relative group">
                    <img src={photo.preview} alt={`환경 ${i + 1}`}
                      className="w-24 h-24 rounded-lg object-cover border border-gray-600" />
                    <button type="button" onClick={() => removePhoto(i)}
                      className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-rose-500 text-white rounded-full flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity shadow-lg">
                      ×
                    </button>
                  </div>
                ))}

                {/* 업로드 버튼 */}
                {envPhotos.length < 4 && (
                  <label className="w-24 h-24 rounded-lg border-2 border-dashed border-gray-600 hover:border-cyan-400/50 cursor-pointer flex flex-col items-center justify-center gap-1 transition-colors group">
                    <svg className="w-6 h-6 text-gray-600 group-hover:text-cyan-400 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <span className="text-[10px] text-gray-600 group-hover:text-cyan-400 transition-colors">사진 추가</span>
                    <input type="file" accept="image/*" multiple onChange={handlePhotoUpload}
                      className="hidden" />
                  </label>
                )}
              </div>
            </div>
          </div>

          {/* 관리 정보 토글 */}
          <button type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="w-full px-5 py-2.5 bg-gray-750 border-t border-b border-gray-700/50 text-gray-400 text-xs font-medium hover:text-gray-300 hover:bg-gray-700/50 transition-all flex items-center justify-center gap-2"
          >
            <svg className={`w-3 h-3 transition-transform ${showAdvanced ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
            {showAdvanced ? '관리 정보 접기' : '관리 정보 펼치기 (우선순위, 태그, 메모)'}
          </button>

          {showAdvanced && (
            <div className="p-5 space-y-4 border-t border-gray-700/30">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-1 h-4 rounded-full bg-violet-400"></div>
                <span className="text-xs font-bold text-gray-300 uppercase tracking-wider">관리</span>
              </div>

              <div>
                <label className="text-xs text-gray-400 mb-2 block font-medium">우선순위</label>
                <div className="grid grid-cols-4 gap-1.5">
                  {Object.entries(priorityConfig).map(([key, cfg]) => (
                    <button key={key} type="button" onClick={() => setPriority(key)}
                      className={`px-2 py-2 rounded-lg border text-center transition-all text-xs ${priority === key
                        ? `bg-${cfg.color}-500/15 border-${cfg.color}-500/50 text-${cfg.color}-400 ring-1 ring-${cfg.color}-500/30`
                        : 'bg-gray-700/50 border-gray-600/50 text-gray-400 hover:border-gray-500'
                        }`}
                    >
                      <div className="text-sm mb-0.5">{cfg.icon}</div>
                      <div className="font-medium">{cfg.label}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs text-gray-400 mb-1.5 block font-medium">태그</label>
                <input type="text" value={tagsInput} onChange={e => setTagsInput(e.target.value)}
                  placeholder="쉼표로 구분 (예: grasping, cup, tabletop)"
                  className="w-full px-3 py-2.5 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-violet-400 placeholder-gray-500" />
                {tagsInput && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {tagsInput.split(',').map(t => t.trim()).filter(t => t).map((tag, i) => (
                      <span key={i} className="px-2 py-0.5 bg-violet-500/15 text-violet-400 text-[10px] font-medium rounded-full border border-violet-500/30">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="text-xs text-gray-400 mb-1.5 block font-medium">추가 메모</label>
                <textarea value={additionalNotes} onChange={e => setAdditionalNotes(e.target.value)}
                  placeholder="참고 사항, 주의점 등 (선택)"
                  rows={2}
                  className="w-full px-3 py-2.5 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-violet-400 placeholder-gray-500 resize-none" />
              </div>
            </div>
          )}

          {/* 폼 버튼 */}
          <div className="px-5 py-4 bg-gray-800/50 border-t border-gray-700/50 flex gap-2">
            <button type="submit" className="px-5 py-2 bg-orange-500 text-white rounded-lg text-sm font-medium hover:bg-orange-600 transition-all">
              {editingJob ? '수정 저장' : '생성'}
            </button>
            <button type="button" onClick={() => { setShowForm(false); setEditingJob(null); resetForm() }} className="px-5 py-2 bg-gray-700 text-gray-300 rounded-lg text-sm hover:bg-gray-600 transition-all">
              취소
            </button>
          </div>
        </form>
      )}

      {/* Task 목록 */}
      {filteredJobs.length === 0 ? (
        <div className="bg-gray-800 rounded-xl p-10 text-center border border-gray-700/50">
          <div className="text-4xl mb-3">{jobs.length === 0 ? '📋' : '🔍'}</div>
          <p className="text-gray-400 font-medium">{jobs.length === 0 ? '등록된 Task가 없습니다' : '검색/필터 결과가 없습니다'}</p>
          <p className="text-gray-500 text-sm mt-1">{jobs.length === 0 ? '+ 새 Task 버튼으로 로봇의 작업을 정의하세요' : '필터 조건을 변경하거나 검색어를 수정해보세요'}</p>
        </div>
      ) : viewMode === 'list' ? (
        /* 확장형 리스트 뷰 */
        <div className="space-y-2">
          {filteredJobs.map(job => {
            const cat = categoryConfig[job.category] || categoryConfig.custom
            const prio = priorityConfig[job.priority] || priorityConfig.medium
            const isSelected = selectedJob?.id === job.id
            const isExpanded = expandedJobs.has(job.id)
            const jobTags = job.tags || []
            const resetLabel = { manual: '수동', auto: '자동', semi: '반자동' }

            return (
              <div
                key={job.id}
                className={`rounded-xl border overflow-hidden transition-all ${isSelected
                  ? 'border-l-4 border-l-orange-400 border-y-orange-500/40 border-r-orange-500/40 bg-orange-500/5 shadow-lg shadow-orange-500/5'
                  : 'border-gray-700/50 bg-gray-800 hover:border-gray-600'
                }`}
              >
                {/* 접힌 행 */}
                <div
                  onClick={() => onSelectJob(job)}
                  className="flex items-center gap-3 px-4 py-3 cursor-pointer group"
                >
                  {/* 카테고리 아이콘 */}
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${isSelected ? 'bg-orange-500/15' : 'bg-gray-700/50'}`}>
                    <span className="text-xl">{cat.icon}</span>
                  </div>

                  {/* 이름 + 설명 */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className={`font-semibold truncate text-sm ${isSelected ? 'text-orange-200' : 'text-white'}`}>
                        {job.name}
                      </h3>
                      <span className="text-[10px] text-gray-600 shrink-0">{cat.label}</span>
                    </div>
                    {job.description && (
                      <p className="text-[11px] text-gray-500 truncate mt-0.5">{job.description}</p>
                    )}
                  </div>

                  {/* 상태 뱃지 */}
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium shrink-0 ${statusColors[job.status] || statusColors.created}`}>
                    {statusLabels[job.status] || job.status}
                  </span>

                  {/* 우선순위 */}
                  <span className="text-[11px] shrink-0" title={`우선순위: ${prio.label}`}>
                    {prio.icon}
                  </span>

                  {/* 퀵 메트릭 */}
                  <div className="hidden lg:flex items-center gap-3 text-[10px] text-gray-600 shrink-0">
                    {job.target_object && <span className="truncate max-w-[120px]" title={job.target_object}>📌 {job.target_object}</span>}
                    {job.teleop_session_count > 0 && <span>세션 {job.teleop_session_count}</span>}
                    {job.dataset_count > 0 && <span>DS {job.dataset_count}</span>}
                  </div>

                  {/* 액션 버튼 (호버) */}
                  <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                    <button onClick={(e) => handleEdit(job, e)} className="p-1.5 text-gray-500 hover:text-cyan-400 rounded-lg hover:bg-cyan-500/10 transition-all" title="편집">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                    </button>
                    <button onClick={(e) => handleDuplicate(job.id, e)} className="p-1.5 text-gray-500 hover:text-blue-400 rounded-lg hover:bg-blue-500/10 transition-all" title="복제">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                    </button>
                    <button onClick={(e) => handleDelete(job.id, e)} className="p-1.5 text-gray-500 hover:text-rose-400 rounded-lg hover:bg-rose-500/10 transition-all" title="삭제">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  </div>

                  {/* 펼치기/접기 셰브론 */}
                  <button
                    onClick={(e) => toggleExpand(job.id, e)}
                    className={`p-1.5 rounded-lg transition-all shrink-0 ${isExpanded ? 'text-orange-400 bg-orange-500/10' : 'text-gray-600 hover:text-gray-400'}`}
                    title={isExpanded ? '접기' : '상세 보기'}
                  >
                    <svg className={`w-4 h-4 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                </div>

                {/* 펼친 상세 패널 */}
                {isExpanded && (
                  <div className="border-t border-gray-700/50 bg-gray-850/50 px-5 py-4 space-y-4">
                    {/* 섹션 1: 기본 정보 */}
                    <div>
                      <div className="flex items-center gap-2 mb-2.5">
                        <div className="w-1 h-3 rounded-full bg-orange-400"></div>
                        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">기본 정보</span>
                      </div>
                      <div className="grid grid-cols-3 gap-4">
                        <div className="col-span-2">
                          <DetailField label="설명" value={job.description} />
                        </div>
                        <div>
                          <DetailField label="Job Type" value={job.job_type || cat.label} />
                        </div>
                      </div>
                      {jobTags.length > 0 && (
                        <div className="mt-3">
                          <p className="text-[10px] text-gray-600 mb-1.5">태그</p>
                          <div className="flex flex-wrap gap-1.5">
                            {jobTags.map((tag, i) => (
                              <span key={i} className="px-2 py-0.5 bg-violet-500/15 text-violet-400 text-[10px] font-medium rounded-full border border-violet-500/30">
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* 섹션 2: 작업 환경 & 목표 */}
                    <div>
                      <div className="flex items-center gap-2 mb-2.5">
                        <div className="w-1 h-3 rounded-full bg-cyan-400"></div>
                        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">작업 환경 & 목표</span>
                      </div>
                      <div className="grid grid-cols-2 gap-x-6 gap-y-3">
                        <DetailField label="대상 객체" value={job.target_object} icon="📌" />
                        <DetailField label="작업 공간" value={job.workspace} icon="🏗️" />
                        <div className="col-span-2">
                          <DetailField label="성공 기준" value={job.success_criteria} icon="✅" />
                        </div>
                        <DetailField label="환경 조건" value={job.environment_conditions} icon="🌡️" />
                        <div className="flex gap-6">
                          <DetailField label="에피소드 제한시간" value={job.expected_duration ? `${job.expected_duration}초` : null} icon="⏱️" />
                          <DetailField label="리셋 정책" value={resetLabel[job.reset_policy] || job.reset_policy} icon="🔄" />
                        </div>
                      </div>
                    </div>

                    {/* 섹션 3: 데이터 & 정보 */}
                    <div>
                      <div className="flex items-center gap-2 mb-2.5">
                        <div className="w-1 h-3 rounded-full bg-violet-400"></div>
                        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">데이터 & 정보</span>
                      </div>
                      <div className="flex items-center gap-3 flex-wrap">
                        <StatBadge label="세션" value={job.teleop_session_count || 0} color="cyan" />
                        <StatBadge label="데이터셋" value={job.dataset_count || 0} color="emerald" />
                        <StatBadge label="실험" value={job.experiment_count || 0} color="amber" />
                        <div className="ml-auto flex items-center gap-4 text-[11px] text-gray-500">
                          {job.created_by && <span>생성자: {job.created_by}</span>}
                          {job.created_at && <span>{formatDate(job.created_at)}</span>}
                        </div>
                      </div>
                    </div>

                    {/* 추가 메모 */}
                    {job.additional_notes && (
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-1 h-3 rounded-full bg-gray-500"></div>
                          <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">메모</span>
                        </div>
                        <p className="text-xs text-gray-400 leading-relaxed">{job.additional_notes}</p>
                      </div>
                    )}

                    {/* 액션 바 */}
                    <div className="flex items-center gap-2 pt-3 border-t border-gray-700/30">
                      <button
                        onClick={() => onSelectJob(job)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${isSelected
                          ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30'
                          : 'bg-gray-700/50 text-gray-400 border border-gray-600/50 hover:text-white hover:border-gray-500'
                        }`}
                      >
                        {isSelected ? '✓ 선택됨' : 'Task 선택'}
                      </button>
                      <button onClick={(e) => handleEdit(job, e)} className="px-3 py-1.5 text-gray-500 hover:text-cyan-400 text-xs rounded-lg hover:bg-cyan-500/10 border border-gray-700/50 transition-all">편집</button>
                      <button onClick={(e) => handleDuplicate(job.id, e)} className="px-3 py-1.5 text-gray-500 hover:text-blue-400 text-xs rounded-lg hover:bg-blue-500/10 border border-gray-700/50 transition-all">복제</button>
                      <button onClick={(e) => handleSaveAsTemplate(job, e)} className="px-3 py-1.5 text-gray-500 hover:text-amber-400 text-xs rounded-lg hover:bg-amber-500/10 border border-gray-700/50 transition-all">템플릿 저장</button>
                      <div className="flex-1"></div>
                      <button onClick={(e) => handleDelete(job.id, e)} className="px-3 py-1.5 text-gray-500 hover:text-rose-400 text-xs rounded-lg hover:bg-rose-500/10 border border-gray-700/50 transition-all">삭제</button>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      ) : (
        /* 테이블 뷰 */
        <div className="bg-gray-800 rounded-xl border border-gray-700/50 overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-700/50">
                <th className="px-4 py-3 text-left text-[11px] text-gray-500 font-medium uppercase tracking-wider">Task</th>
                <th className="px-4 py-3 text-left text-[11px] text-gray-500 font-medium uppercase tracking-wider">대상/환경</th>
                <th className="px-4 py-3 text-left text-[11px] text-gray-500 font-medium uppercase tracking-wider">상태</th>
                <th className="px-4 py-3 text-center text-[11px] text-gray-500 font-medium uppercase tracking-wider">우선순위</th>
                <th className="px-4 py-3 text-right text-[11px] text-gray-500 font-medium uppercase tracking-wider">데이터</th>
                <th className="px-4 py-3 w-28"></th>
              </tr>
            </thead>
            <tbody>
              {filteredJobs.map(job => {
                const cat = categoryConfig[job.category] || categoryConfig.custom
                const prio = priorityConfig[job.priority] || priorityConfig.medium
                const isSelected = selectedJob?.id === job.id
                return (
                  <tr key={job.id} onClick={() => onSelectJob(job)}
                    className={`border-b border-gray-700/30 cursor-pointer transition-all group ${isSelected ? 'bg-orange-500/10' : 'hover:bg-gray-700/30'
                      }`}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-orange-400 animate-pulse"></div>}
                        <span className="text-lg">{cat.icon}</span>
                        <div>
                          <p className={`text-sm font-medium ${isSelected ? 'text-orange-200' : 'text-white'}`}>{job.name}</p>
                          <p className="text-[10px] text-gray-600">{cat.label}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-[11px] text-gray-400 max-w-[200px]">
                        {job.target_object && <span className="block truncate">📌 {job.target_object}</span>}
                        {job.success_criteria && <span className="block truncate text-gray-600">✅ {job.success_criteria}</span>}
                        {!job.target_object && !job.success_criteria && <span className="text-gray-700">-</span>}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${statusColors[job.status] || statusColors.created}`}>
                        {statusLabels[job.status] || job.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center text-sm">{prio.icon}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-3 text-[10px] text-gray-500">
                        {job.teleop_session_count > 0 && <span>세션 {job.teleop_session_count}</span>}
                        {job.dataset_count > 0 && <span>DS {job.dataset_count}</span>}
                        {job.experiment_count > 0 && <span>실험 {job.experiment_count}</span>}
                        {!job.teleop_session_count && !job.dataset_count && !job.experiment_count && <span className="text-gray-700">-</span>}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={(e) => handleEdit(job, e)} className="p-1 text-gray-600 hover:text-cyan-400 rounded hover:bg-cyan-500/10 transition-all" title="편집">
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                        </button>
                        <button onClick={(e) => handleDuplicate(job.id, e)} className="p-1 text-gray-600 hover:text-blue-400 rounded hover:bg-blue-500/10 transition-all" title="복제">
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                        </button>
                        <button onClick={(e) => handleDelete(job.id, e)} className="p-1 text-gray-600 hover:text-rose-400 rounded hover:bg-rose-500/10 transition-all" title="삭제">
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
