import { categoryConfig } from './JobList'

const pipelineSteps = [
  {
    id: 'teleop', menuId: 'data',
    label: 'Teleoperation', desc: '원천 데이터 수집', color: 'cyan',
    bgColor: 'bg-cyan-500/15', textColor: 'text-cyan-400', borderColor: 'border-cyan-500/30',
    icon: (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 11.5V14m0-2.5v-6a1.5 1.5 0 113 0m-3 6a1.5 1.5 0 00-3 0v2a7.5 7.5 0 0015 0v-5a1.5 1.5 0 00-3 0m-6-3V11m0-5.5v-1a1.5 1.5 0 013 0v1m0 0V11m0-5.5a1.5 1.5 0 013 0v3m0 0V11" /></svg>),
  },
  {
    id: 'sdg', menuId: 'data',
    label: 'SDG', desc: '합성데이터 생성', color: 'violet',
    bgColor: 'bg-violet-500/15', textColor: 'text-violet-400', borderColor: 'border-violet-500/30',
    icon: (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>),
  },
  {
    id: 'training', menuId: 'training',
    label: 'RFM Train', desc: 'Policy 학습', color: 'amber',
    bgColor: 'bg-amber-500/15', textColor: 'text-amber-400', borderColor: 'border-amber-500/30',
    icon: (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>),
  },
  {
    id: 'deploy', menuId: 'deploy',
    label: 'Deploy', desc: '실로봇 배포', color: 'emerald',
    bgColor: 'bg-emerald-500/15', textColor: 'text-emerald-400', borderColor: 'border-emerald-500/30',
    icon: (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>),
  },
]

const statusIcons = {
  pending: (<div className="w-6 h-6 rounded-full bg-gray-700 border-2 border-gray-600 flex items-center justify-center"><div className="w-2 h-2 rounded-full bg-gray-500"></div></div>),
  in_progress: (<div className="w-6 h-6 rounded-full bg-amber-500/20 border-2 border-amber-400 flex items-center justify-center animate-pulse"><div className="w-2 h-2 rounded-full bg-amber-400"></div></div>),
  completed: (<div className="w-6 h-6 rounded-full bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center"><svg className="w-3.5 h-3.5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg></div>),
}

const statusLabels = { pending: '대기 중', in_progress: '진행 중', completed: '완료' }

const jobStatusLabels = {
  created: '생성됨', data_collecting: '데이터 수집 중', training: '학습 중', trained: '학습 완료', deployed: '배포됨',
}
const jobStatusColors = {
  created: 'text-gray-400 bg-gray-500/20', data_collecting: 'text-cyan-400 bg-cyan-500/20',
  training: 'text-amber-400 bg-amber-500/20', trained: 'text-emerald-400 bg-emerald-500/20',
  deployed: 'text-blue-400 bg-blue-500/20',
}

export default function JobProgress({ robot, job, jobs, onMenuChange }) {
  // Job이 null이면 전체 대시보드 모드
  if (!job) {
    const allJobs = jobs || []

    // 상태별 카운트
    const statusDistribution = {}
    allJobs.forEach(j => {
      statusDistribution[j.status] = (statusDistribution[j.status] || 0) + 1
    })

    // 단계별 분포
    const stepDistribution = pipelineSteps.map(step => {
      const counts = { pending: 0, in_progress: 0, completed: 0 }
      allJobs.forEach(j => {
        const s = j.progress?.[step.id] || 'pending'
        counts[s] = (counts[s] || 0) + 1
      })
      return { ...step, counts }
    })

    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-bold text-white">전체 진행 현황</h2>
          <p className="text-gray-500 text-sm mt-0.5">{robot.name}의 모든 Task 진행 상태를 한눈에 확인합니다</p>
        </div>

        {allJobs.length === 0 ? (
          <div className="bg-gray-800 rounded-xl p-10 text-center border border-gray-700/50">
            <div className="text-4xl mb-3">📊</div>
            <p className="text-gray-400 font-medium">등록된 Task가 없습니다</p>
            <p className="text-gray-500 text-sm mt-1">Task 관리 탭에서 새 Task를 생성하세요</p>
          </div>
        ) : (
          <>
            {/* 상태 요약 카드 */}
            <div className="grid grid-cols-5 gap-3">
              {Object.entries(jobStatusLabels).map(([key, label]) => (
                <div key={key} className="bg-gray-800 rounded-xl p-4 border border-gray-700/50 text-center">
                  <div className={`text-2xl font-bold ${(jobStatusColors[key] || '').split(' ')[0] || 'text-gray-400'}`}>
                    {statusDistribution[key] || 0}
                  </div>
                  <div className="text-[11px] text-gray-500 mt-1">{label}</div>
                </div>
              ))}
            </div>

            {/* 파이프라인 단계별 분포 */}
            <div>
              <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                <div className="w-1.5 h-5 rounded-full bg-gradient-to-b from-orange-400 to-amber-500"></div>
                파이프라인 단계별 분포
              </h3>
              <div className="grid grid-cols-4 gap-3">
                {stepDistribution.map((step, idx) => {
                  const total = step.counts.pending + step.counts.in_progress + step.counts.completed
                  const completedPct = total > 0 ? Math.round((step.counts.completed / total) * 100) : 0
                  return (
                    <div key={step.id} className={`bg-gray-800 rounded-xl p-4 border ${step.borderColor}`}>
                      <div className="flex items-center gap-2 mb-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${step.bgColor} ${step.textColor}`}>
                          {step.icon}
                        </div>
                        <div>
                          <p className="text-white text-sm font-semibold">Step {idx + 1}</p>
                          <p className={`text-[11px] ${step.textColor}`}>{step.label}</p>
                        </div>
                      </div>
                      {/* 프로그레스 바 */}
                      <div className="w-full h-2 bg-gray-700 rounded-full overflow-hidden mb-2">
                        <div className={`h-full rounded-full transition-all ${step.bgColor.replace('/15', '')}`}
                          style={{ width: `${completedPct}%` }}></div>
                      </div>
                      <div className="flex justify-between text-[10px] text-gray-500">
                        <span className="text-emerald-400">{step.counts.completed} 완료</span>
                        <span className="text-amber-400">{step.counts.in_progress} 진행</span>
                        <span>{step.counts.pending} 대기</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* 최근 Job 리스트 (간략) */}
            <div>
              <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                <div className="w-1.5 h-5 rounded-full bg-gradient-to-b from-orange-400 to-amber-500"></div>
                최근 Task
              </h3>
              <div className="space-y-2">
                {allJobs.slice(0, 8).map(j => {
                  const cat = categoryConfig[j.category] || categoryConfig.custom
                  const progress = j.progress || {}
                  const completedSteps = pipelineSteps.filter(s => progress[s.id] === 'completed').length
                  return (
                    <div key={j.id} className="bg-gray-800 rounded-lg p-3 border border-gray-700/50 flex items-center gap-3">
                      <span className="text-lg">{cat.icon}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-white font-medium truncate">{j.name}</p>
                        <p className="text-[10px] text-gray-500">{cat.label}</p>
                      </div>
                      {/* 미니 스텝 표시 */}
                      <div className="flex items-center gap-1">
                        {pipelineSteps.map(step => {
                          const s = progress[step.id] || 'pending'
                          return (
                            <div key={step.id} className={`w-2 h-2 rounded-full ${s === 'completed' ? 'bg-emerald-400' : s === 'in_progress' ? 'bg-amber-400 animate-pulse' : 'bg-gray-600'
                              }`} title={`${step.label}: ${statusLabels[s]}`}></div>
                          )
                        })}
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${jobStatusColors[j.status] || jobStatusColors.created}`}>
                        {completedSteps}/{pipelineSteps.length}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>
          </>
        )}
      </div>
    )
  }

  // 선택된 Job 상세 모드
  const progress = job.progress || {}
  const cat = categoryConfig[job.category] || categoryConfig.custom

  return (
    <div className="space-y-6">
      {/* Job 정보 헤더 */}
      <div className="bg-gray-800 rounded-xl p-5 border border-orange-500/20">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-orange-500/15 flex items-center justify-center text-2xl">
            {cat.icon}
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-bold text-white">{job.name}</h2>
            <div className="flex items-center gap-3 mt-1">
              <span className="text-xs text-orange-400 font-medium">{cat.label}</span>
              {job.job_type && <span className="text-[11px] text-gray-600 bg-gray-700/50 px-2 py-0.5 rounded font-mono">{job.job_type}</span>}
              <span className="text-gray-600">•</span>
              <span className="text-xs text-gray-500">{robot.name}</span>
              {job.created_by && (
                <>
                  <span className="text-gray-600">•</span>
                  <span className="text-xs text-gray-500">by {job.created_by}</span>
                </>
              )}
            </div>
            {job.description && (
              <p className="text-sm text-gray-400 mt-2">{job.description}</p>
            )}
          </div>
        </div>
      </div>

      {/* 파이프라인 진행 현황 */}
      <div>
        <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
          <div className="w-1.5 h-5 rounded-full bg-gradient-to-b from-orange-400 to-amber-500"></div>
          파이프라인 진행 현황
          <span className="text-[10px] text-gray-500 ml-2">클릭하여 해당 모듈로 이동</span>
        </h3>

        <div className="relative">
          {/* 연결선 */}
          <div className="absolute top-0 bottom-0 left-[47px] w-[2px] bg-gray-700"></div>

          <div className="space-y-0">
            {pipelineSteps.map((step, idx) => {
              const stepStatus = progress[step.id] || 'pending'
              return (
                <div key={step.id}
                  className="relative flex items-start gap-4 py-4 cursor-pointer group/step"
                  onClick={() => onMenuChange && onMenuChange(step.menuId)}
                >
                  {/* 상태 아이콘 (연결선 위) */}
                  <div className="relative z-10 ml-[35px]">
                    {statusIcons[stepStatus]}
                  </div>

                  {/* 단계 카드 */}
                  <div className={`flex-1 p-4 rounded-xl border transition-all group-hover/step:shadow-md ${stepStatus === 'completed'
                      ? `${step.bgColor} ${step.borderColor}`
                      : stepStatus === 'in_progress'
                        ? `bg-gray-800 border-amber-500/30 shadow-lg shadow-amber-500/5`
                        : 'bg-gray-800/60 border-gray-700/50 group-hover/step:border-gray-600'
                    }`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${stepStatus === 'pending' ? 'bg-gray-700 text-gray-500' : `${step.bgColor} ${step.textColor}`
                          }`}>
                          {step.icon}
                        </div>
                        <div>
                          <h4 className={`text-sm font-semibold ${stepStatus === 'pending' ? 'text-gray-500' : 'text-white'
                            }`}>
                            Step {idx + 1}: {step.label}
                          </h4>
                          <p className={`text-xs ${stepStatus === 'pending' ? 'text-gray-600' : 'text-gray-400'}`}>
                            {step.desc}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-medium ${stepStatus === 'completed' ? 'text-emerald-400 bg-emerald-500/20' :
                            stepStatus === 'in_progress' ? 'text-amber-400 bg-amber-500/20' :
                              'text-gray-500 bg-gray-700'
                          }`}>
                          {statusLabels[stepStatus]}
                        </span>
                        <svg className="w-4 h-4 text-gray-600 opacity-0 group-hover/step:opacity-100 transition-opacity" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </div>
                    </div>

                    {/* 관련 데이터 카운트 */}
                    {step.id === 'teleop' && job.teleop_session_count > 0 && (
                      <div className="mt-3 pt-3 border-t border-gray-700/50 flex gap-4 text-xs text-gray-400">
                        <span>세션: <span className="text-cyan-400 font-medium">{job.teleop_session_count}</span></span>
                      </div>
                    )}
                    {step.id === 'sdg' && job.dataset_count > 0 && (
                      <div className="mt-3 pt-3 border-t border-gray-700/50 flex gap-4 text-xs text-gray-400">
                        <span>데이터셋: <span className="text-violet-400 font-medium">{job.dataset_count}</span></span>
                      </div>
                    )}
                    {step.id === 'training' && job.experiment_count > 0 && (
                      <div className="mt-3 pt-3 border-t border-gray-700/50 flex gap-4 text-xs text-gray-400">
                        <span>실험: <span className="text-amber-400 font-medium">{job.experiment_count}</span></span>
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* 요약 카드 */}
      <div className="grid grid-cols-4 gap-3">
        <div className="bg-gray-800 rounded-xl p-4 border border-gray-700/50 text-center">
          <div className="text-2xl font-bold text-cyan-400">{job.teleop_session_count}</div>
          <div className="text-[11px] text-gray-500 mt-1">Teleop 세션</div>
        </div>
        <div className="bg-gray-800 rounded-xl p-4 border border-gray-700/50 text-center">
          <div className="text-2xl font-bold text-violet-400">{job.dataset_count}</div>
          <div className="text-[11px] text-gray-500 mt-1">데이터셋</div>
        </div>
        <div className="bg-gray-800 rounded-xl p-4 border border-gray-700/50 text-center">
          <div className="text-2xl font-bold text-amber-400">{job.experiment_count}</div>
          <div className="text-[11px] text-gray-500 mt-1">학습 실험</div>
        </div>
        <div className="bg-gray-800 rounded-xl p-4 border border-gray-700/50 text-center">
          <div className="text-2xl font-bold text-gray-500">-</div>
          <div className="text-[11px] text-gray-500 mt-1">배포 패키지</div>
        </div>
      </div>

      {/* 상세 정보 (있으면) */}
      {(job.target_object || job.success_criteria || job.environment_conditions) && (
        <div className="bg-gray-800 rounded-xl p-5 border border-gray-700/50 space-y-3">
          <h3 className="text-white font-semibold text-sm flex items-center gap-2">
            <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            Task 상세 정보
          </h3>
          {job.target_object && (
            <div><span className="text-[11px] text-gray-500">대상 객체:</span> <span className="text-sm text-gray-300">{job.target_object}</span></div>
          )}
          {job.success_criteria && (
            <div><span className="text-[11px] text-gray-500">성공 기준:</span> <span className="text-sm text-gray-300">{job.success_criteria}</span></div>
          )}
          {job.environment_conditions && (
            <div><span className="text-[11px] text-gray-500">환경 조건:</span> <span className="text-sm text-gray-300">{job.environment_conditions}</span></div>
          )}
          {job.additional_notes && (
            <div><span className="text-[11px] text-gray-500">메모:</span> <span className="text-sm text-gray-300">{job.additional_notes}</span></div>
          )}
        </div>
      )}
    </div>
  )
}
