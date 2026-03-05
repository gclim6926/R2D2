import { useState, useEffect } from 'react'
import { categoryConfig } from './components/jobs/JobList'
import Login from './components/common/Login'
import RobotList from './components/common/RobotList'
import RobotModal from './components/common/RobotModal'
import FlowGuide from './components/common/FlowGuide'
// Step 1: Task & Env
import JobList from './components/jobs/JobList'
import JobProgress from './components/jobs/JobProgress'
import RobotHWConfig from './components/task-env/RobotHWConfig'
import ObsActionSpace from './components/task-env/ObsActionSpace'
// Step 2: Data (Acquisition + Engineering 통합)
import SessionManager from './components/teleop/SessionManager'
import DatasetList from './components/teleop/DatasetList'
import DatasetViewer from './components/teleop/DatasetViewer'
import URDFConverter from './components/sdg/URDFConverter'
import RetargetConfig from './components/sdg/RetargetConfig'
import SynthDataGen from './components/sdg/SynthDataGen'
import AssetManager from './components/sdg/AssetManager'
import DataCleaning from './components/data-eng/DataCleaning'
import ImageNormalization from './components/data-eng/ImageNormalization'
import ActionChunking from './components/data-eng/ActionChunking'
// Step 3: RFM Training (VLA Hub + Policy Hub)
import VLAHub from './components/training/VLAHub'
import PolicyHub from './components/training/PolicyHub'
import TrainingMonitor from './components/training/TrainingMonitor'
import ModelRegistry from './components/training/ModelRegistry'
import VLABenchmark from './components/training/VLABenchmark'
// Step 4: Evaluation & Validation
import ValidationResult from './components/training/ValidationResult'
import GapDashboard from './components/gap-analyzer/GapDashboard'
import TransferScore from './components/gap-analyzer/TransferScore'
import FailureCases from './components/gap-analyzer/FailureCases'
// Step 5: Deploy & Optimize
import DeployManager from './components/deploy/DeployManager'
import InferenceConfig from './components/deploy/InferenceConfig'
import DeployHistory from './components/deploy/DeployHistory'
// Step 6: Fleet & Continuous Learning
import FleetManager from './components/fleet/FleetManager'
import ContinuousLearning from './components/fleet/ContinuousLearning'
import FeedbackLoop from './components/fleet/FeedbackLoop'
// Tools
import PipelineBuilder from './components/pipeline/PipelineBuilder'
import PipelineList from './components/pipeline/PipelineList'
import PipelineMonitor from './components/pipeline/PipelineMonitor'
// Settings
import SettingsGeneral from './components/settings/SettingsGeneral'
import api from './utils/api'



// 로봇 타입 아이콘/라벨
const robotTypeIcons = { arm: '🦾', humanoid: '🤖', mobile: '🚗', drone: '🚁' }
const robotTypeLabels = { arm: 'Arm', humanoid: 'Humanoid', mobile: 'Mobile', drone: 'Drone' }

// 6단계 핵심 워크플로우 메뉴
const coreMenus = {
  'task-env': {
    id: 'task-env', label: 'Task & Env', step: 1,
    description: '작업 정의 - 로봇이 수행할 구체적인 작업(Task)과 환경(Scene)을 설정합니다. 성공 조건, 환경 파라미터를 정의합니다.',
    icon: (<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>),
    bgActive: 'bg-orange-500/20', textActive: 'text-orange-400', borderActive: 'border-orange-500/50', subMenuBorder: 'border-orange-400',
    bannerBg: 'bg-orange-500/5', bannerBorder: 'border-l-orange-400',
  },
  data: {
    id: 'data', label: 'Data', step: 2,
    description: '데이터 수집 & 정제 - Teleoperation·SDG로 데이터를 확보하고, 정제·정규화·Action Chunking까지 한 흐름으로 처리합니다.',
    icon: (<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 11.5V14m0-2.5v-6a1.5 1.5 0 113 0m-3 6a1.5 1.5 0 00-3 0v2a7.5 7.5 0 0015 0v-5a1.5 1.5 0 00-3 0m-6-3V11m0-5.5v-1a1.5 1.5 0 013 0v1m0 0V11m0-5.5a1.5 1.5 0 013 0v3m0 0V11" /></svg>),
    bgActive: 'bg-cyan-500/20', textActive: 'text-cyan-400', borderActive: 'border-cyan-500/50', subMenuBorder: 'border-cyan-400',
    bannerBg: 'bg-cyan-500/5', bannerBorder: 'border-l-cyan-400',
  },
  training: {
    id: 'training', label: 'RFM Train', step: 3,
    description: 'RFM 모델 학습 - Intelligence Tier(VLA Hub: LoRA 파인튜닝)와 Skill Tier(Policy Hub: 스크래치 학습)로 이원화된 로봇 모델 학습 체계.',
    icon: (<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>),
    bgActive: 'bg-amber-500/20', textActive: 'text-amber-400', borderActive: 'border-amber-500/50', subMenuBorder: 'border-amber-400',
    bannerBg: 'bg-amber-500/5', bannerBorder: 'border-l-amber-400',
  },
  evaluation: {
    id: 'evaluation', label: 'Evaluation', step: 4,
    description: '검증 - 시뮬레이션(Sim-Eval)과 실로봇(Real-Eval)에서 성능을 검증하고, Sim-to-Real Gap을 분석합니다.',
    icon: (<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>),
    bgActive: 'bg-rose-500/20', textActive: 'text-rose-400', borderActive: 'border-rose-500/50', subMenuBorder: 'border-rose-400',
    bannerBg: 'bg-rose-500/5', bannerBorder: 'border-l-rose-400',
  },
  deploy: {
    id: 'deploy', label: 'Deploy', step: 5,
    description: '배포 및 최적화 - 학습된 모델을 TensorRT/ONNX 변환 후 Jetson 등 Edge 디바이스에 배포합니다.',
    icon: (<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>),
    bgActive: 'bg-emerald-500/20', textActive: 'text-emerald-400', borderActive: 'border-emerald-500/50', subMenuBorder: 'border-emerald-400',
    bannerBg: 'bg-emerald-500/5', bannerBorder: 'border-l-emerald-400',
  },
  fleet: {
    id: 'fleet', label: 'Fleet', step: 6,
    description: '확산 및 지속 학습 - Cross-Device 배포, Feedback Loop를 통한 Data Flywheel로 모델을 지속 개선합니다.',
    icon: (<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>),
    bgActive: 'bg-blue-500/20', textActive: 'text-blue-400', borderActive: 'border-blue-500/50', subMenuBorder: 'border-blue-400',
    bannerBg: 'bg-blue-500/5', bannerBorder: 'border-l-blue-400',
  },
}

// 지원 도구 메뉴
const toolMenus = {
  pipeline: {
    id: 'pipeline', label: 'Pipeline',
    description: '파이프라인 자동화 - 전체 6단계 워크플로우를 시각적으로 구성하고 자동 실행합니다.',
    icon: (<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>),
    bgActive: 'bg-sky-500/20', textActive: 'text-sky-400', borderActive: 'border-sky-500/50', subMenuBorder: 'border-sky-400',
    bannerBg: 'bg-sky-500/5', bannerBorder: 'border-l-sky-400',
  },
}

// 전체 메뉴 (통합 조회용)
const menuConfig = { ...coreMenus, ...toolMenus }

// Settings 서브메뉴
const settingsSubMenus = [
  { id: 'general', label: '일반 설정' },
  { id: 'about', label: '정보' },
]

const subMenus = {
  'task-env': [
    { id: 'list', label: 'Task 관리', desc: '로봇이 수행할 작업(Task)을 생성·관리합니다' },
    { id: 'robot-hw', label: '로봇 설정 변경', desc: '모터 포트, Leader/Follower, 카메라, 캘리브레이션 설정' },
    { id: 'obs-action', label: '데이터 스키마', desc: 'Observation(이미지·상태) / Action(관절 명령) 및 Dataset 스키마' },
    { id: 'progress', label: '진행 현황', desc: '선택한 Task의 전체 파이프라인 단계별 진행 대시보드' },
  ],
  data: [
    { id: 'sessions', label: '텔레오퍼레이션', desc: 'Leader-Follower 방식의 시연 데이터 녹화 세션 관리' },
    { id: 'sdg-urdf', label: 'URDF 변환', desc: 'URDF → USD 로봇 모델 변환 (Isaac Sim용)' },
    { id: 'sdg-retarget', label: 'Retargeter & IK', desc: '사람 동작을 로봇 관절로 리타겟팅 및 IK 적용' },
    { id: 'sdg-synth', label: '합성데이터 생성', desc: 'Isaac Sim 기반 AI 합성 데이터 대량 생성' },
    { id: 'sdg-assets', label: 'Asset 관리', desc: '시뮬레이션 오브젝트·환경 USD Asset 관리' },
    { id: 'datasets', label: '데이터셋', desc: '수집된 모든 데이터셋 조회 및 관리' },
    { id: 'viewer', label: '데이터 뷰어', desc: '에피소드별 이미지·관절 데이터 시각화 및 검수' },
    { id: 'cleaning', label: '데이터 정제', desc: '이상치·결측값 제거, 중복 프레임 필터링 등 품질 향상' },
    { id: 'normalization', label: '이미지 정규화', desc: '해상도 통일, 색상 정규화, 데이터 증강(Augmentation)' },
    { id: 'chunking', label: 'Action Chunking', desc: '연속 action을 chunk로 묶어 학습 효율 극대화 (ACT 방식)' },
  ],
  training: [
    { id: 'vla-hub', label: 'VLA Hub (Intelligence)', desc: 'π₀/OpenVLA Foundation Model을 LoRA로 파인튜닝' },
    { id: 'policy-hub', label: 'Policy Hub (Skill)', desc: 'ACT/Diffusion Policy를 처음부터 스크래치 학습' },
    { id: 'monitor', label: '학습 모니터링', desc: 'Loss·LR·GPU 사용률 등 실시간 학습 현황 추적' },
    { id: 'models', label: '모델 레지스트리', desc: '학습 완료 모델 버전 관리 및 비교' },
    { id: 'benchmark', label: 'VLA 벤치마크', desc: 'VLA 모델 성능 비교 및 선택 가이드' },
  ],
  evaluation: [
    { id: 'sim-eval', label: 'Sim 검증', desc: '시뮬레이션 환경에서 성공률·정밀도 정량 평가' },
    { id: 'real-eval', label: 'Real 검증', desc: '실로봇에서 실제 작업 수행률 측정 및 평가' },
    { id: 'dashboard', label: 'Gap 대시보드', desc: 'Sim-to-Real 격차를 정량 분석하는 통합 대시보드' },
    { id: 'transfer-score', label: '전이 점수', desc: '시뮬레이션→실로봇 전이 가능성을 점수화' },
    { id: 'failures', label: '실패 분석', desc: '실패 에피소드 원인 분류 및 패턴 분석' },
  ],
  deploy: [
    { id: 'packages', label: '배포 패키지', desc: 'TensorRT/ONNX 변환 및 최적화된 배포 패키지 구성' },
    { id: 'inference', label: '추론 서버', desc: 'Edge(Jetson) 또는 클라우드 추론 서버 관리' },
    { id: 'history', label: '배포 이력', desc: '모델 버전별 배포 이력 및 롤백 관리' },
  ],
  fleet: [
    { id: 'fleet-manage', label: 'Fleet 관리', desc: '다수 로봇 현황 모니터링 및 Cross-Device 배포' },
    { id: 'continuous', label: '지속 학습', desc: 'Data Flywheel 기반 자동 재학습 정책 관리' },
    { id: 'feedback', label: 'Feedback Loop', desc: '실패·엣지케이스 자동 수집 → 2단계 재순환' },
  ],
  pipeline: [
    { id: 'builder', label: '파이프라인 구성', desc: '1~6단계 워크플로우를 시각적으로 연결·자동화' },
    { id: 'list', label: '파이프라인 목록', desc: '저장된 파이프라인 설정 조회 및 실행' },
    { id: 'monitor', label: '실행 모니터링', desc: '파이프라인 실행 상태 및 로그 실시간 추적' },
  ],
}

// 모듈 설명 배너 컴포넌트 (Top 메뉴 + 선택된 Sub 메뉴 설명)
function ModuleDescriptionBanner({ menuId, subMenuId }) {
  const config = menuConfig[menuId]
  if (!config) return null
  const subs = subMenus[menuId]
  const activeSub = subs?.find(s => s.id === subMenuId)

  return (
    <div className={`${config.bannerBg} border-l-4 ${config.bannerBorder} rounded-r-lg px-4 py-3 mb-4`}>
      <div className="flex items-center gap-3">
        <div className={`${config.textActive} shrink-0`}>{config.icon}</div>
        <p className="text-gray-400 text-sm leading-relaxed">
          <span className={`${config.textActive} font-medium`}>{config.step ? `${config.step}단계` : ''} {config.label}</span>
          {' — '}{config.description}
        </p>
      </div>
      {activeSub?.desc && (
        <p className="text-gray-500 text-xs mt-2 ml-7 pl-0.5 border-l-2 border-gray-700 pl-2">
          <span className="text-gray-300 font-medium">{activeSub.label}</span>{' · '}{activeSub.desc}
        </p>
      )}
    </div>
  )
}

function App() {
  const [user, setUser] = useState(null)
  const [selectedRobot, setSelectedRobot] = useState(null)
  const [selectedJob, setSelectedJob] = useState(null)
  const [robots, setRobots] = useState([])
  const [jobs, setJobs] = useState([])
  const [activeTopMenu, setActiveTopMenu] = useState('task-env')
  const [activeSubMenu, setActiveSubMenu] = useState('list')
  const [activeSettingsMenu, setActiveSettingsMenu] = useState(null)
  const [activeSettingsSubMenu, setActiveSettingsSubMenu] = useState('general')
  const [isLoading, setIsLoading] = useState(true)
  const [apiError, setApiError] = useState(null)
  const [showRobotModal, setShowRobotModal] = useState(false)
  const [editingRobot, setEditingRobot] = useState(null)
  const [showFlowGuide, setShowFlowGuide] = useState(true)

  useEffect(() => {
    const savedUser = localStorage.getItem('r2d2_user')
    const savedToken = localStorage.getItem('r2d2_token')
    if (savedUser && savedToken) setUser(JSON.parse(savedUser))
    loadInitialData()
  }, [])

  const loadInitialData = async () => {
    setIsLoading(true)
    try {
      const robotsData = await api.robots.list()
      setRobots(robotsData)
      setApiError(null)
    } catch (error) {
      console.error('Failed to load robots:', error)
      setApiError('서버 연결 실패. 백엔드 서버를 확인하세요.')
      setRobots([])
    }
    setIsLoading(false)
  }

  const handleLogin = (userData, token, remember) => {
    setUser(userData)
    if (remember) {
      localStorage.setItem('r2d2_user', JSON.stringify(userData))
      localStorage.setItem('r2d2_token', token)
    }
  }

  const handleLogout = () => {
    setUser(null)
    localStorage.removeItem('r2d2_user')
    localStorage.removeItem('r2d2_token')
  }

  const handleRobotAdd = async (robotData) => {
    const saved = await api.robots.create(robotData)
    setRobots(prev => [...prev, saved])
    setShowRobotModal(false)
    return saved
  }

  const handleRobotUpdate = async (id, robotData) => {
    const updated = await api.robots.update(id, robotData)
    setRobots(prev => prev.map(r => r.id === id ? updated : r))
    if (selectedRobot?.id === id) setSelectedRobot(updated)
    setEditingRobot(null)
    setShowRobotModal(false)
    return updated
  }

  const handleRobotDelete = async (id) => {
    await api.robots.delete(id)
    setRobots(prev => prev.filter(r => r.id !== id))
    if (selectedRobot?.id === id) {
      setSelectedRobot(null)
      setSelectedJob(null)
      setJobs([])
    }
  }

  // Job 관련 핸들러
  const loadJobs = async (robotId) => {
    try {
      const jobsData = await api.jobs.list(robotId || selectedRobot?.id)
      setJobs(jobsData)
    } catch (e) {
      console.error('Failed to load jobs:', e)
      setJobs([])
    }
  }

  const handleSelectJob = (job) => {
    setSelectedJob(job)
  }

  if (!user) return <Login onLogin={handleLogin} />

  const handleTopMenuChange = (menuId) => {
    setActiveTopMenu(menuId)
    setActiveSubMenu(subMenus[menuId]?.[0]?.id || '')
    setActiveSettingsMenu(null)
    setShowFlowGuide(false)
  }

  const handleSettingsMenuClick = () => {
    setActiveSettingsMenu('settings')
    setSelectedRobot(null)
    setShowFlowGuide(false)
  }

  const handleLogoClick = () => {
    setShowFlowGuide(true)
    setSelectedRobot(null)
    setActiveSettingsMenu(null)
  }

  const handleSelectRobot = async (robot) => {
    setSelectedRobot(robot)
    setSelectedJob(null)
    setActiveSettingsMenu(null)
    setShowFlowGuide(false)
    // 로봇의 Job 목록 로드
    try {
      const jobsData = await api.jobs.list(robot.id)
      setJobs(jobsData)
    } catch (e) {
      setJobs([])
    }
  }

  const currentMenuConfig = menuConfig[activeTopMenu]

  const renderContent = () => {
    if (activeSettingsMenu) {
      switch (activeSettingsSubMenu) {
        case 'general': return <SettingsGeneral />
        case 'about': return (
          <div className="bg-gray-800 rounded-xl p-8 max-w-lg">
            <div className="text-center mb-6">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-400 via-amber-500 to-yellow-500 flex items-center justify-center shadow-xl shadow-orange-500/30 mx-auto mb-4">
                <span className="text-white font-black text-lg">R2</span>
              </div>
              <h2 className="text-2xl font-bold text-white">R2D2</h2>
              <p className="text-gray-400">Robot to Digital Twin Platform</p>
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between py-2 border-b border-gray-700"><span className="text-gray-400">Version</span><span className="text-white">1.0.0</span></div>
              <div className="flex justify-between py-2 border-b border-gray-700"><span className="text-gray-400">Build</span><span className="text-white">2026.02.10</span></div>
              <div className="flex justify-between py-2 border-b border-gray-700"><span className="text-gray-400">Backend</span><span className="text-white">FastAPI + JSON Storage</span></div>
              <div className="flex justify-between py-2"><span className="text-gray-400">Frontend</span><span className="text-white">React + Vite + Tailwind</span></div>
            </div>
          </div>
        )
        default: return null
      }
    }

    if (!selectedRobot) return (
      <div className="bg-gray-800 rounded-xl p-8 text-center">
        <div className="text-4xl mb-3">👈</div>
        <p className="text-gray-400">왼쪽 사이드바에서 로봇을 선택하세요</p>
      </div>
    )

    // Step 1: Task & Env — robot만 필요 (job 선택은 여기서 함)
    if (activeTopMenu === 'task-env') {
      // list, robot-hw는 Job 불필요 / obs-action, progress는 Job 필요
      const needsJob = !['list', 'robot-hw'].includes(activeSubMenu)
      if (needsJob && !selectedJob) {
        return (
          <div className="bg-gray-800 rounded-xl p-8 text-center">
            <div className="text-4xl mb-3">📋</div>
            <p className="text-gray-400">Task 목록에서 Task를 먼저 선택하세요</p>
            <button onClick={() => setActiveSubMenu('list')}
              className="mt-4 px-4 py-2 bg-orange-500/20 text-orange-400 rounded-lg hover:bg-orange-500/30 transition-all text-sm font-medium border border-orange-500/30">
              Task 목록으로 이동
            </button>
          </div>
        )
      }
      switch (activeSubMenu) {
        case 'list': return <JobList robot={selectedRobot} jobs={jobs} selectedJob={selectedJob}
          onSelectJob={handleSelectJob} onRefresh={() => loadJobs(selectedRobot.id)}
          user={user} onMenuChange={handleTopMenuChange} />
        case 'robot-hw': return <RobotHWConfig robot={selectedRobot} job={selectedJob} />
        case 'obs-action': return <ObsActionSpace robot={selectedRobot} job={selectedJob} />
        case 'progress': return selectedJob
          ? <JobProgress robot={selectedRobot} job={selectedJob} onMenuChange={handleTopMenuChange} />
          : <JobProgress robot={selectedRobot} job={null} jobs={jobs} onMenuChange={handleTopMenuChange} />
        default: return null
      }
    }

    // Step 2~6 + Tools: job 선택 필요
    if (!selectedJob) return (
      <div className="bg-gray-800 rounded-xl p-8 text-center">
        <div className="text-4xl mb-3">📋</div>
        <p className="text-gray-400">1단계(Task & Env)에서 Task를 먼저 선택하세요</p>
        <button onClick={() => handleTopMenuChange('task-env')}
          className="mt-4 px-4 py-2 bg-orange-500/20 text-orange-400 rounded-lg hover:bg-orange-500/30 transition-all text-sm font-medium border border-orange-500/30">
          Task & Env 탭으로 이동
        </button>
      </div>
    )

    // Step 2: Data (Acquisition + Engineering 통합)
    if (activeTopMenu === 'data') {
      switch (activeSubMenu) {
        case 'sessions': return <SessionManager robot={selectedRobot} job={selectedJob} />
        case 'sdg-urdf': return <URDFConverter robot={selectedRobot} job={selectedJob} />
        case 'sdg-retarget': return <RetargetConfig robot={selectedRobot} job={selectedJob} />
        case 'sdg-synth': return <SynthDataGen robot={selectedRobot} job={selectedJob} />
        case 'sdg-assets': return <AssetManager robot={selectedRobot} job={selectedJob} />
        case 'datasets': return <DatasetList robot={selectedRobot} job={selectedJob} />
        case 'viewer': return <DatasetViewer robot={selectedRobot} job={selectedJob} />
        case 'cleaning': return <DataCleaning robot={selectedRobot} job={selectedJob} />
        case 'normalization': return <ImageNormalization robot={selectedRobot} job={selectedJob} />
        case 'chunking': return <ActionChunking robot={selectedRobot} job={selectedJob} />
        default: return null
      }
    }

    // Step 3: RFM Training (VLA Hub + Policy Hub)
    if (activeTopMenu === 'training') {
      switch (activeSubMenu) {
        case 'vla-hub': return <VLAHub robot={selectedRobot} job={selectedJob} />
        case 'policy-hub': return <PolicyHub robot={selectedRobot} job={selectedJob} />
        case 'monitor': return <TrainingMonitor robot={selectedRobot} job={selectedJob} />
        case 'models': return <ModelRegistry robot={selectedRobot} job={selectedJob} />
        case 'benchmark': return <VLABenchmark robot={selectedRobot} job={selectedJob} />
        default: return null
      }
    }

    // Step 4: Evaluation & Validation
    if (activeTopMenu === 'evaluation') {
      switch (activeSubMenu) {
        case 'sim-eval': return <ValidationResult robot={selectedRobot} job={selectedJob} />
        case 'real-eval': return <ValidationResult robot={selectedRobot} job={selectedJob} />
        case 'dashboard': return <GapDashboard robot={selectedRobot} job={selectedJob} />
        case 'transfer-score': return <TransferScore robot={selectedRobot} job={selectedJob} />
        case 'failures': return <FailureCases robot={selectedRobot} job={selectedJob} />
        default: return null
      }
    }

    // Step 5: Deploy
    if (activeTopMenu === 'deploy') {
      switch (activeSubMenu) {
        case 'packages': return <DeployManager robot={selectedRobot} job={selectedJob} />
        case 'inference': return <InferenceConfig robot={selectedRobot} job={selectedJob} />
        case 'history': return <DeployHistory robot={selectedRobot} job={selectedJob} />
        default: return null
      }
    }

    // Step 6: Fleet & Continuous Learning
    if (activeTopMenu === 'fleet') {
      switch (activeSubMenu) {
        case 'fleet-manage': return <FleetManager robot={selectedRobot} job={selectedJob} />
        case 'continuous': return <ContinuousLearning robot={selectedRobot} job={selectedJob} />
        case 'feedback': return <FeedbackLoop robot={selectedRobot} job={selectedJob} />
        default: return null
      }
    }

    // Tool: Pipeline
    if (activeTopMenu === 'pipeline') {
      switch (activeSubMenu) {
        case 'builder': return <PipelineBuilder robot={selectedRobot} job={selectedJob} />
        case 'list': return <PipelineList robot={selectedRobot} job={selectedJob} />
        case 'monitor': return <PipelineMonitor robot={selectedRobot} job={selectedJob} />
        default: return null
      }
    }

    return null
  }

  if (isLoading) return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-orange-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-gray-400">로딩 중...</p>
      </div>
    </div>
  )

  const showFullUI = selectedRobot || activeSettingsMenu

  return (
    <div className="min-h-screen bg-slate-950 flex">
      {/* 사이드바 */}
      <aside className="w-72 bg-gradient-to-b from-gray-900 via-slate-900 to-gray-950 border-r border-slate-700/50 flex flex-col shadow-2xl shadow-black/50 relative z-20">
        {/* 로고 - 클릭 시 Flow Guide */}
        <div
          className="p-5 border-b border-indigo-500/30 relative overflow-hidden cursor-pointer group"
          onClick={handleLogoClick}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-gray-950 via-slate-900 to-gray-950"></div>
          <div className="absolute inset-0 cyber-grid animate-grid-flow opacity-40"></div>
          <div className="absolute inset-0 animate-neon-pulse bg-gradient-to-r from-orange-500/15 via-amber-500/10 to-indigo-500/15"></div>

          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute top-[20%] w-full h-[2px] animate-scan-line">
              <div className="w-24 h-full bg-gradient-to-r from-transparent via-amber-400/70 to-transparent shadow-lg shadow-amber-500/50"></div>
            </div>
          </div>
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute top-1/2 -translate-y-1/2 w-full h-[2px] animate-scan-line-delay-1">
              <div className="w-20 h-full bg-gradient-to-r from-transparent via-indigo-400/60 to-transparent shadow-lg shadow-indigo-500/50"></div>
            </div>
          </div>

          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-orange-500/80 via-amber-400 to-yellow-500/80"></div>
          <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-indigo-500/80 via-blue-400 to-cyan-500/80"></div>
          <div className="absolute top-0 left-0 w-4 h-4 border-l-2 border-t-2 border-orange-400/80"></div>
          <div className="absolute top-0 right-0 w-4 h-4 border-r-2 border-t-2 border-yellow-400/80"></div>
          <div className="absolute bottom-0 left-0 w-4 h-4 border-l-2 border-b-2 border-indigo-400/80"></div>
          <div className="absolute bottom-0 right-0 w-4 h-4 border-r-2 border-b-2 border-blue-400/80"></div>

          <div className="flex items-center gap-4 relative z-10">
            <div className="relative group">
              <div className="absolute -inset-2 rounded-xl bg-gradient-to-br from-orange-400 via-amber-500 to-yellow-500 blur-xl opacity-50 animate-neon-pulse"></div>
              <div className="absolute -inset-1 rounded-xl bg-gradient-to-br from-orange-400 via-amber-500 to-yellow-500 blur-md opacity-60"></div>
              <div className="relative w-12 h-12 rounded-xl bg-gradient-to-br from-orange-400 via-amber-500 to-yellow-500 flex items-center justify-center shadow-lg shadow-orange-500/50 ring-2 ring-white/20">
                <span className="text-white font-black text-lg tracking-tight drop-shadow-lg">R2</span>
              </div>
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight drop-shadow-lg">R2D2</h1>
              <p className="text-[11px] text-orange-400/80 font-medium">Robot to Digital Twin</p>
            </div>
          </div>
        </div>

        {/* Settings + 사용자 */}
        <div className="px-4 pt-4 pb-3">
          <div className="relative rounded-xl overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-gray-800/90 via-slate-800/50 to-gray-800/90"></div>
            <div className="absolute inset-0 rounded-xl border border-indigo-500/20"></div>
            <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-indigo-400/50 to-transparent"></div>

            <div className="relative p-2 space-y-2">
              <button
                onClick={handleSettingsMenuClick}
                className={`w-full px-3 py-2.5 rounded-lg text-sm font-medium transition-all flex items-center gap-2.5 ${activeSettingsMenu
                  ? 'bg-gradient-to-r from-orange-500/15 via-amber-500/15 to-indigo-500/15 text-orange-300 border border-orange-500/40 shadow-lg shadow-orange-500/10'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
                  }`}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                <span>일반 설정</span>
                {activeSettingsMenu && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-orange-400 animate-pulse"></div>}
              </button>

              <div className="pt-2 border-t border-slate-600/30">
                <div className="flex items-center justify-between px-1 py-1.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-500 via-amber-500 to-yellow-500 flex items-center justify-center shadow-md shadow-orange-500/20 ring-1 ring-white/10">
                      <span className="text-white text-xs font-bold">{(user.name || user.email)[0].toUpperCase()}</span>
                    </div>
                    <div className="min-w-0">
                      <p className="text-white text-xs font-medium truncate">{user.name || user.email}</p>
                      <p className="text-slate-500 text-[10px] truncate">{user.email}</p>
                    </div>
                  </div>
                  <button onClick={handleLogout} className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-all" title="로그아웃">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Robots 목록 */}
        <div className="px-4 pt-1 pb-4 flex-1 overflow-hidden flex flex-col">
          <div className="relative rounded-xl overflow-hidden flex-1 flex flex-col">
            <div className="absolute inset-0 bg-gradient-to-br from-gray-800/90 via-slate-800/50 to-gray-800/90"></div>
            <div className="absolute inset-0 rounded-xl border border-amber-500/20"></div>
            <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-amber-400/50 to-transparent"></div>

            <div className="relative flex flex-col flex-1 overflow-hidden">
              <div className="px-3 pt-3 pb-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-4 rounded-full bg-gradient-to-b from-amber-400 to-orange-500"></div>
                    <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">Robots</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-amber-400 bg-amber-500/15 px-2.5 py-1 rounded-full font-semibold">{robots.length}</span>
                    <button onClick={() => { setEditingRobot(null); setShowRobotModal(true) }} className="p-1 text-amber-400 hover:text-amber-300 hover:bg-amber-500/20 rounded-lg transition-all" title="로봇 추가">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto px-2 pb-2">
                <RobotList
                  robots={robots}
                  selectedRobot={selectedRobot}
                  onSelectRobot={handleSelectRobot}
                  onEdit={(robot) => { setEditingRobot(robot); setShowRobotModal(true) }}
                  onDelete={handleRobotDelete}
                />
              </div>
            </div>
          </div>
        </div>

      </aside>

      {/* 메인 영역 */}
      {showFlowGuide ? (
        <FlowGuide />
      ) : !showFullUI ? (
        <div className="flex-1 flex items-center justify-center bg-slate-950">
          <div className="text-center max-w-md px-8">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-orange-400 via-amber-500 to-yellow-500 flex items-center justify-center shadow-2xl shadow-orange-500/30 mx-auto mb-6">
              <span className="text-white font-black text-2xl tracking-tight">R2</span>
            </div>
            <h1 className="text-3xl font-bold text-white mb-3">R2D2</h1>
            <p className="text-gray-400 mb-8">Robot to Digital Twin Platform v1.0</p>
            {apiError && <div className="mb-4 p-3 bg-amber-500/20 border border-amber-500/50 rounded-lg"><p className="text-amber-400 text-sm">{apiError}</p></div>}
            <div className="bg-gray-800/80 rounded-2xl border border-gray-700/50 p-6 text-left">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-orange-500/20 flex items-center justify-center"><span className="text-xl">👈</span></div>
                <div><h3 className="text-white font-semibold">로봇을 선택하세요</h3><p className="text-gray-500 text-sm">왼쪽 사이드바에서 시작</p></div>
              </div>
              <div className="space-y-3 text-sm">
                <div className="flex items-center gap-3 p-3 bg-gray-900/50 rounded-lg"><span className="text-cyan-400">
                  <svg className="w-4 h-4 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 11.5V14m0-2.5v-6a1.5 1.5 0 113 0m-3 6a1.5 1.5 0 00-3 0v2a7.5 7.5 0 0015 0v-5a1.5 1.5 0 00-3 0m-6-3V11m0-5.5v-1a1.5 1.5 0 013 0v1m0 0V11m0-5.5a1.5 1.5 0 013 0v3m0 0V11" /></svg>
                </span><span className="text-gray-300">Teleoperation - 원천 데이터 수집</span></div>
                <div className="flex items-center gap-3 p-3 bg-gray-900/50 rounded-lg"><span className="text-violet-400">
                  <svg className="w-4 h-4 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>
                </span><span className="text-gray-300">SDG - 합성데이터 생성</span></div>
                <div className="flex items-center gap-3 p-3 bg-gray-900/50 rounded-lg"><span className="text-amber-400">
                  <svg className="w-4 h-4 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
                </span><span className="text-gray-300">RFM Train - Policy 학습</span></div>
                <div className="flex items-center gap-3 p-3 bg-gray-900/50 rounded-lg"><span className="text-emerald-400">
                  <svg className="w-4 h-4 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                </span><span className="text-gray-300">Deploy - 실로봇 배포</span></div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col min-w-0 bg-slate-950">
          {activeSettingsMenu ? (
            <>
              <header className="bg-gray-800/90 backdrop-blur-sm border-b border-gray-700/50 sticky top-0 z-10">
                <div className="px-5"><div className="flex items-center h-14"><div className="flex items-center gap-3">
                  <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                  <h1 className="text-white font-semibold">Settings</h1>
                </div></div></div>
              </header>
              <div className="bg-gray-800/50 border-b border-gray-700/50">
                <div className="px-5">
                  <nav className="flex items-center gap-1 h-12 overflow-x-auto">
                    {settingsSubMenus.map(menu => (
                      <button key={menu.id} onClick={() => setActiveSettingsSubMenu(menu.id)}
                        className={`px-4 py-2.5 text-sm transition-all flex items-center gap-2 border-b-2 -mb-px whitespace-nowrap ${activeSettingsSubMenu === menu.id
                          ? 'border-orange-400 text-orange-400 font-medium'
                          : 'border-transparent text-gray-400 hover:text-white hover:border-gray-600'
                          }`}
                      ><span>{menu.label}</span></button>
                    ))}
                  </nav>
                </div>
              </div>
            </>
          ) : (
            <>
              <header className="bg-gray-800/90 backdrop-blur-sm border-b border-gray-700/50 sticky top-0 z-10">
                <div className="px-5">
                  <div className="flex items-center justify-between h-14">
                    <nav className="flex items-center gap-1">
                      {/* 핵심 워크플로우 모듈 */}
                      {Object.values(coreMenus).map(menu => (
                        <button key={menu.id} onClick={() => handleTopMenuChange(menu.id)}
                          className={`relative px-3 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5 ${activeTopMenu === menu.id && !activeSettingsMenu
                            ? `${menu.bgActive} ${menu.textActive} border ${menu.borderActive} shadow-sm`
                            : 'text-gray-400 hover:text-white hover:bg-gray-700/50 border border-transparent'
                            }`}
                        >
                          <span className="text-[9px] font-bold opacity-50">{menu.step}</span>
                          {menu.icon}<span>{menu.label}</span>
                        </button>
                      ))}

                      {/* 지원 도구 그룹 */}
                      <div className="ml-3 flex items-center gap-1 px-2 py-1 rounded-lg bg-gray-700/30 border border-gray-600/30">
                        <span className="text-[10px] text-gray-500 font-medium uppercase tracking-wider mr-1">Tools</span>
                        {Object.values(toolMenus).map(menu => (
                          <button key={menu.id} onClick={() => handleTopMenuChange(menu.id)}
                            className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${activeTopMenu === menu.id && !activeSettingsMenu
                              ? `${menu.bgActive} ${menu.textActive} border ${menu.borderActive} shadow-sm`
                              : 'text-gray-400 hover:text-gray-200 hover:bg-gray-600/40 border border-transparent'
                              }`}
                          >
                            {menu.icon}<span>{menu.label}</span>
                          </button>
                        ))}
                      </div>
                    </nav>
                    <div className="flex items-center gap-3">
                      {selectedRobot && (
                        <div className="flex items-center gap-2.5 px-3 py-1.5 bg-gray-700/50 rounded-lg border border-gray-600/50">
                          {/* 로봇 타입 아이콘 + 이름 */}
                          <span className="text-base leading-none">{robotTypeIcons[selectedRobot.type] || '🤖'}</span>
                          <span className="text-gray-500 text-[10px] font-medium uppercase">{robotTypeLabels[selectedRobot.type] || 'Robot'}</span>
                          <span className="text-gray-200 text-sm font-medium">{selectedRobot.name}</span>
                          <div className={`w-1.5 h-1.5 rounded-full ${selectedRobot.status === 'online' ? 'bg-emerald-400 shadow-emerald-400/50 animate-pulse' : 'bg-gray-500'} shadow-sm`}></div>

                          {selectedJob && (() => {
                            const cat = categoryConfig[selectedJob.category] || categoryConfig.custom
                            return (
                              <>
                                <span className="text-gray-600 text-xs">›</span>
                                <span className="text-base leading-none">{cat.icon}</span>
                                <span className="text-orange-400/70 text-[10px] font-medium">{cat.label}:</span>
                                <span className="text-orange-300 text-sm font-medium">{selectedJob.name}</span>
                                <button onClick={() => setSelectedJob(null)} className="text-gray-500 hover:text-gray-300 transition" title="Job 선택 해제">
                                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" /></svg>
                                </button>
                              </>
                            )
                          })()}

                          <button onClick={() => { setSelectedRobot(null); setSelectedJob(null); setJobs([]) }} className="ml-1 text-gray-500 hover:text-gray-300 transition" title="로봇 선택 해제">
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" /></svg>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </header>

              <div className="bg-gray-800/50 border-b border-gray-700/50">
                <div className="px-5">
                  <nav className="flex items-center gap-1 h-12 overflow-x-auto">
                    {subMenus[activeTopMenu]?.map(menu => (
                      <button key={menu.id} onClick={() => setActiveSubMenu(menu.id)}
                        className={`px-4 py-2.5 text-sm transition-all flex items-center gap-2 border-b-2 -mb-px whitespace-nowrap ${activeSubMenu === menu.id
                          ? `${currentMenuConfig.subMenuBorder} ${currentMenuConfig.textActive} font-medium`
                          : 'border-transparent text-gray-400 hover:text-white hover:border-gray-600'
                          }`}
                      ><span>{menu.label}</span></button>
                    ))}
                  </nav>
                </div>
              </div>
            </>
          )}

          <main className="flex-1 overflow-y-auto p-5">
            {!activeSettingsMenu && selectedRobot && <ModuleDescriptionBanner menuId={activeTopMenu} subMenuId={activeSubMenu} />}
            {renderContent()}
          </main>
        </div>
      )}

      {/* Robot Modal */}
      {showRobotModal && (
        <RobotModal
          robot={editingRobot}
          onSave={editingRobot ? (data) => handleRobotUpdate(editingRobot.id, data) : handleRobotAdd}
          onClose={() => { setShowRobotModal(false); setEditingRobot(null) }}
        />
      )}
    </div>
  )
}

export default App
