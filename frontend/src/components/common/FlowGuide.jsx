const CALZERO_URL = import.meta.env.VITE_CALZERO_URL || 'https://calzero.koyeb.app/'

const flowSteps = [
  {
    step: 0,
    label: 'CalZero',
    title: '로봇 캘리브레이션',
    desc: 'Actuator/Camera/Sensor 캘리브레이션으로 로봇 HW를 보정합니다. R2D2 사용 전 반드시 완료해야 합니다.',
    color: 'cyan', bgColor: 'bg-cyan-500/10', borderColor: 'border-cyan-500/30', textColor: 'text-cyan-400', dotColor: 'bg-cyan-400',
    isExternal: true,
    icon: (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>),
  },
  {
    step: 1,
    label: 'Task & Environment',
    title: '1단계: 작업 및 환경 정의',
    desc: '로봇이 수행할 구체적인 작업(Task)과 환경(Scene)을 설정합니다. 성공 조건, 환경 파라미터를 정의하고, Task는 모든 모듈을 관통하는 중심 개념입니다.',
    insight: '초기에는 특정 환경·조건에서만 동작하지만, 학습 사이클(2→6→2…)이 반복될수록 로봇은 환경 변화에 둔감해지고 다양한 상황에서 스스로 판단하는 일반화된 지능을 획득합니다.',
    color: 'orange', bgColor: 'bg-orange-500/10', borderColor: 'border-orange-500/30', textColor: 'text-orange-400', dotColor: 'bg-orange-400',
    isJobStep: true,
    icon: (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>),
  },
  {
    step: 2,
    label: 'Data Pipeline',
    title: '2단계: 데이터 수집 & 정제',
    desc: 'Teleoperation(시연)·SDG(합성)로 데이터를 확보한 뒤, 정제·정규화·Action Chunking까지 한 흐름으로 처리합니다. 수집과 가공을 하나의 파이프라인으로 통합하여 학습 데이터 품질을 극대화합니다.',
    color: 'cyan', bgColor: 'bg-cyan-500/10', borderColor: 'border-cyan-500/30', textColor: 'text-cyan-400', dotColor: 'bg-cyan-400',
    icon: (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 11.5V14m0-2.5v-6a1.5 1.5 0 113 0m-3 6a1.5 1.5 0 00-3 0v2a7.5 7.5 0 0015 0v-5a1.5 1.5 0 00-3 0m-6-3V11m0-5.5v-1a1.5 1.5 0 013 0v1m0 0V11m0-5.5a1.5 1.5 0 013 0v3m0 0V11" /></svg>),
  },
  {
    step: 3,
    label: 'RFM Training',
    title: '3단계: RFM 모델 학습',
    desc: 'Intelligence Tier(VLA Hub: π₀/OpenVLA LoRA 파인튜닝)와 Skill Tier(Policy Hub: ACT/Diffusion Policy 스크래치 학습)로 이원화된 로봇 모델 학습 체계.',
    color: 'amber', bgColor: 'bg-amber-500/10', borderColor: 'border-amber-500/30', textColor: 'text-amber-400', dotColor: 'bg-amber-400',
    icon: (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>),
  },
  {
    step: 4,
    label: 'Evaluation',
    title: '4단계: 검증',
    desc: '시뮬레이션(Sim-Eval)과 실로봇(Real-Eval)에서 성능을 검증하고, Sim-to-Real Gap을 분석하여 전이 가능성을 평가합니다.',
    color: 'rose', bgColor: 'bg-rose-500/10', borderColor: 'border-rose-500/30', textColor: 'text-rose-400', dotColor: 'bg-rose-400',
    icon: (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>),
  },
  {
    step: 5,
    label: 'Deploy',
    title: '5단계: 배포 및 최적화',
    desc: '학습된 모델을 TensorRT/ONNX 변환 후 Jetson 등 Edge 디바이스에 배포합니다. 추론 서버를 통한 실시간 제어.',
    color: 'emerald', bgColor: 'bg-emerald-500/10', borderColor: 'border-emerald-500/30', textColor: 'text-emerald-400', dotColor: 'bg-emerald-400',
    icon: (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>),
  },
  {
    step: 6,
    label: 'Fleet & Learning',
    title: '6단계: 확산 및 지속 학습',
    desc: 'Cross-Device 배포로 다수의 로봇에 확산하고, Feedback Loop(Data Flywheel)를 통해 실패 데이터를 2단계로 재순환시켜 모델을 지속 개선합니다.',
    color: 'blue', bgColor: 'bg-blue-500/10', borderColor: 'border-blue-500/30', textColor: 'text-blue-400', dotColor: 'bg-blue-400',
    isFeedbackStep: true,
    icon: (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>),
  },
]

const supportServices = [
  {
    label: 'Pipeline Orchestrator',
    desc: '전체 6단계 워크플로우를 시각적으로 구성하고 자동 실행하는 오케스트레이션 도구',
    color: 'sky', bgColor: 'bg-sky-500/10', borderColor: 'border-sky-500/30', textColor: 'text-sky-400',
    icon: (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>),
  },
]

export default function FlowGuide() {
  return (
    <div className="flex-1 overflow-y-auto bg-slate-950">
      <div className="max-w-4xl mx-auto px-8 py-10">
        {/* 헤더 */}
        <div className="text-center mb-10">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-400 via-amber-500 to-yellow-500 flex items-center justify-center shadow-xl shadow-orange-500/30 mx-auto mb-4">
            <span className="text-white font-black text-xl">R2</span>
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">R2D2 Platform Guide</h1>
          <p className="text-gray-400">Robot to Digital Twin - End-to-End 워크플로우</p>
        </div>

        {/* 섹션 1: 시작하기 */}
        <div className="mb-8 bg-gray-800/50 rounded-xl p-5 border border-gray-700/50">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-lg bg-orange-500/20 flex items-center justify-center">
              <svg className="w-4 h-4 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h2 className="text-white font-semibold">시작하기</h2>
          </div>
          <p className="text-gray-400 text-sm leading-relaxed">
            왼쪽 사이드바에서 <span className="text-amber-400 font-medium">학습하고자 하는 로봇을 등록/선택</span>한 후,
            <span className="text-orange-400 font-medium"> 1단계(Task & Env)에서 해결할 작업(Task)을 정의</span>합니다.
            로봇과 Task를 먼저 선택해야 2~6단계 각 모듈 기능을 사용할 수 있습니다.
          </p>
        </div>

        {/* 섹션 2: 전체 워크플로우 타임라인 */}
        <div className="mb-8">
          <h2 className="text-white font-semibold mb-4 flex items-center gap-2">
            <div className="w-1.5 h-5 rounded-full bg-gradient-to-b from-orange-400 to-amber-500"></div>
            전체 워크플로우
          </h2>

          <div className="space-y-0">
            {flowSteps.map((step, idx) => (
              <div key={step.step} className="relative">
                {/* 연결선 */}
                {idx < flowSteps.length - 1 && (
                  <div className="absolute left-[19px] top-[44px] w-[2px] h-[calc(100%-20px)] bg-gradient-to-b from-gray-600 to-gray-700"></div>
                )}

                {/* Step 0과 Step 1 사이 구분선 */}
                {step.step === 0 && (
                  <div className="absolute left-[11px] bottom-[-12px] z-10 flex items-center gap-2">
                    <div className="w-[18px] h-[2px] bg-orange-500/50"></div>
                  </div>
                )}

                {step.isExternal ? (
                  <a
                    href={CALZERO_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`flex items-start gap-4 p-4 rounded-xl ${step.bgColor} border ${step.borderColor} mb-3 hover:brightness-125 transition-all group cursor-pointer`}
                  >
                    <div className={`w-10 h-10 rounded-xl ${step.bgColor} border ${step.borderColor} flex items-center justify-center shrink-0 ${step.textColor}`}>
                      {step.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-[10px] font-bold uppercase tracking-wider ${step.textColor} opacity-70`}>Pre-step</span>
                        <span className={`text-sm font-semibold ${step.textColor}`}>{step.label}</span>
                        <svg className="w-3.5 h-3.5 text-gray-500 group-hover:text-cyan-400 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                        </svg>
                      </div>
                      <p className="text-white text-sm font-medium mb-0.5">{step.title}</p>
                      <p className="text-gray-400 text-xs leading-relaxed">{step.desc}</p>
                    </div>
                  </a>
                ) : step.isJobStep ? (
                  <div className={`flex items-start gap-4 p-4 rounded-xl ${step.bgColor} border ${step.borderColor} border-dashed mb-3`}>
                    <div className={`w-10 h-10 rounded-xl ${step.bgColor} border ${step.borderColor} flex items-center justify-center shrink-0 ${step.textColor}`}>
                      {step.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-[10px] font-bold uppercase tracking-wider ${step.textColor} opacity-70`}>Foundation</span>
                        <span className={`text-sm font-semibold ${step.textColor}`}>{step.label}</span>
                        <span className="text-[9px] text-orange-400/60 bg-orange-500/10 px-1.5 py-0.5 rounded-full font-medium">모든 모듈의 기준</span>
                      </div>
                      <p className="text-white text-sm font-medium mb-0.5">{step.title}</p>
                      <p className="text-gray-400 text-xs leading-relaxed">{step.desc}</p>
                      {step.insight && (
                        <div className="mt-2.5 flex items-start gap-2 bg-gradient-to-r from-orange-500/5 via-amber-500/5 to-transparent rounded-lg px-3 py-2 border-l-2 border-orange-400/40">
                          <span className="text-amber-400 text-xs mt-0.5 shrink-0">💡</span>
                          <p className="text-amber-300/80 text-[11px] leading-relaxed italic">{step.insight}</p>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className={`flex items-start gap-4 p-4 rounded-xl ${step.bgColor} border ${step.borderColor} mb-3`}>
                    <div className={`w-10 h-10 rounded-xl ${step.bgColor} border ${step.borderColor} flex items-center justify-center shrink-0 ${step.textColor}`}>
                      {step.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-[10px] font-bold uppercase tracking-wider ${step.textColor} opacity-70`}>Step {step.step}</span>
                        <span className={`text-sm font-semibold ${step.textColor}`}>{step.label}</span>
                      </div>
                      <p className="text-white text-sm font-medium mb-0.5">{step.title}</p>
                      <p className="text-gray-400 text-xs leading-relaxed">{step.desc}</p>
                    </div>
                  </div>
                )}

                {/* CalZero → R2D2 구분 */}
                {step.step === 0 && (
                  <div className="flex items-center gap-3 my-4 px-4">
                    <div className="flex-1 h-[1px] bg-gradient-to-r from-transparent via-orange-500/40 to-transparent"></div>
                    <span className="text-[10px] text-orange-400/70 font-medium uppercase tracking-widest">R2D2 Modules</span>
                    <div className="flex-1 h-[1px] bg-gradient-to-r from-transparent via-orange-500/40 to-transparent"></div>
                  </div>
                )}

                {/* 화살표 (Step 1~3 사이, Job→Teleop 포함) */}
                {((step.isJobStep) || (step.step >= 1 && step.step < 3)) && (
                  <div className="flex items-center justify-center my-1">
                    <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                    </svg>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* 섹션 3: 지원 서비스 */}
        <div className="mb-8">
          <h2 className="text-white font-semibold mb-4 flex items-center gap-2">
            <div className="w-1.5 h-5 rounded-full bg-gradient-to-b from-indigo-400 to-blue-500"></div>
            지원 서비스
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {supportServices.map(svc => (
              <div key={svc.label} className={`p-4 rounded-xl ${svc.bgColor} border ${svc.borderColor}`}>
                <div className="flex items-center gap-3 mb-2">
                  <div className={`w-8 h-8 rounded-lg ${svc.bgColor} border ${svc.borderColor} flex items-center justify-center ${svc.textColor}`}>
                    {svc.icon}
                  </div>
                  <span className={`text-sm font-semibold ${svc.textColor}`}>{svc.label}</span>
                </div>
                <p className="text-gray-400 text-xs leading-relaxed">{svc.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* 하단 안내 */}
        <div className="text-center text-gray-600 text-xs">
          왼쪽 사이드바에서 로봇을 선택하면 각 모듈을 사용할 수 있습니다
        </div>
      </div>
    </div>
  )
}
