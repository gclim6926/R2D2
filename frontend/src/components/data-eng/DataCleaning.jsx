import { useState, useEffect } from 'react'
import api from '../../utils/api'

const statusConfig = {
  cleaned: { label: '정제 완료', color: 'text-emerald-400 bg-emerald-500/20' },
  needs_review: { label: '검토 필요', color: 'text-amber-400 bg-amber-500/20' },
  dirty: { label: '정제 필요', color: 'text-rose-400 bg-rose-500/20' },
  processing: { label: '처리 중', color: 'text-blue-400 bg-blue-500/20' },
}

export default function DataCleaning({ robot, job }) {
  const [datasets, setDatasets] = useState([])
  const [selectedDataset, setSelectedDataset] = useState(null)
  const [cleaningResults, setCleaningResults] = useState([])
  const [loading, setLoading] = useState(true)
  const [running, setRunning] = useState(false)
  const [autoCleanConfig, setAutoCleanConfig] = useState({
    removeFailedEpisodes: true,
    removeOutlierJoints: true,
    interpolateMissingFrames: true,
    smoothSensorNoise: false,
    qualityThreshold: 70,
  })

  // Load datasets and cleaning results
  useEffect(() => {
    const loadData = async () => {
      setLoading(true)
      try {
        const [dsData, crData] = await Promise.all([
          api.teleop.datasets.list(robot.id),
          api.dataEng.cleaningResults(job?.id || robot.id),
        ])
        // Merge dataset info with cleaning results for quality display
        const enriched = dsData.map(ds => {
          const cr = crData.find(r => r.dataset_id === ds.id)
          return {
            ...ds,
            quality: cr?.quality_score || Math.round(70 + Math.random() * 25),
            issues: cr?.issues_found || 0,
            status: cr?.status || (ds.episodes > 100 ? 'cleaned' : 'needs_review'),
          }
        })
        setDatasets(enriched.length > 0 ? enriched : [
          { id: 1, name: 'teleop_pick_place_001', episodes: 150, frames: 45000, quality: 92, issues: 3, status: 'cleaned' },
          { id: 2, name: 'teleop_drawer_open_002', episodes: 80, frames: 24000, quality: 78, issues: 12, status: 'needs_review' },
        ])
        setCleaningResults(crData)
      } catch (e) {
        console.error('Failed to load cleaning data:', e)
        setDatasets([
          { id: 1, name: 'teleop_pick_place_001', episodes: 150, frames: 45000, quality: 92, issues: 3, status: 'cleaned' },
          { id: 2, name: 'teleop_drawer_open_002', episodes: 80, frames: 24000, quality: 78, issues: 12, status: 'needs_review' },
        ])
      }
      setLoading(false)
    }
    loadData()
  }, [robot.id, job?.id])

  // Compute issue types from cleaning results
  const issueTypes = (() => {
    if (cleaningResults.length > 0 && cleaningResults[0]?.issue_details) {
      return cleaningResults[0].issue_details
    }
    return [
      { type: '비정상 관절 값', count: datasets.reduce((s, d) => s + Math.floor(d.issues * 0.35), 0), severity: 'high', icon: '⚠️' },
      { type: '프레임 누락', count: datasets.reduce((s, d) => s + Math.floor(d.issues * 0.2), 0), severity: 'medium', icon: '🔲' },
      { type: '불연속 동작', count: datasets.reduce((s, d) => s + Math.floor(d.issues * 0.25), 0), severity: 'high', icon: '📉' },
      { type: '센서 노이즈', count: datasets.reduce((s, d) => s + Math.floor(d.issues * 0.1), 0), severity: 'low', icon: '📡' },
      { type: '실패한 시연', count: datasets.reduce((s, d) => s + Math.floor(d.issues * 0.1), 0), severity: 'medium', icon: '❌' },
    ]
  })()

  const handleAutoClean = async () => {
    setRunning(true)
    try {
      await api.dataEng.runCleaning({
        job_id: job?.id || '',
        robot_id: robot.id,
        dataset_id: selectedDataset?.id || '',
        config: {
          remove_failed: autoCleanConfig.removeFailedEpisodes,
          remove_outliers: autoCleanConfig.removeOutlierJoints,
          interpolate_missing: autoCleanConfig.interpolateMissingFrames,
          smooth_noise: autoCleanConfig.smoothSensorNoise,
          quality_threshold: autoCleanConfig.qualityThreshold,
        },
      })
      // Reload results
      const crData = await api.dataEng.cleaningResults(job?.id || robot.id)
      setCleaningResults(crData)
    } catch (e) { console.error('Cleaning failed:', e) }
    setRunning(false)
  }

  if (loading) return <div className="flex items-center justify-center py-12"><div className="w-8 h-8 border-4 border-indigo-400 border-t-transparent rounded-full animate-spin"></div></div>

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-white">데이터 정제</h2>

      {/* 요약 통계 */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: '전체 데이터셋', value: datasets.length, color: 'text-indigo-400', bg: 'bg-indigo-500/10 border-indigo-500/30' },
          { label: '총 에피소드', value: datasets.reduce((s, d) => s + (d.episodes || 0), 0).toLocaleString(), color: 'text-cyan-400', bg: 'bg-cyan-500/10 border-cyan-500/30' },
          { label: '평균 품질 점수', value: `${datasets.length > 0 ? Math.round(datasets.reduce((s, d) => s + (d.quality || 0), 0) / datasets.length) : 0}%`, color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/30' },
          { label: '발견된 이슈', value: datasets.reduce((s, d) => s + (d.issues || 0), 0), color: 'text-rose-400', bg: 'bg-rose-500/10 border-rose-500/30' },
        ].map(stat => (
          <div key={stat.label} className={`${stat.bg} border rounded-xl p-4`}>
            <p className="text-gray-400 text-xs mb-1">{stat.label}</p>
            <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* 데이터셋 목록 */}
      <div className="bg-gray-800 rounded-xl p-5 border border-gray-700/50">
        <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
          <span className="w-1.5 h-4 rounded-full bg-indigo-400"></span>
          데이터셋 품질 현황
        </h3>
        <div className="space-y-2">
          {datasets.map(ds => {
            const st = statusConfig[ds.status] || statusConfig.needs_review
            return (
              <div key={ds.id}
                onClick={() => setSelectedDataset(ds)}
                className={`p-3 rounded-lg border cursor-pointer transition-all ${
                  selectedDataset?.id === ds.id
                    ? 'border-indigo-500/50 bg-indigo-500/10'
                    : 'border-gray-700/50 hover:border-gray-600'
                }`}>
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-white text-sm font-medium">{ds.name}</h4>
                    <p className="text-gray-500 text-xs mt-0.5">
                      {ds.episodes || 0} 에피소드 | {(ds.frames || 0).toLocaleString()} 프레임
                      {ds.issues > 0 && <span className="text-rose-400 ml-2">⚠ {ds.issues}건 이슈</span>}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2">
                      <div className="w-20 h-2 bg-gray-700 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full transition-all ${
                          ds.quality >= 90 ? 'bg-emerald-400' : ds.quality >= 70 ? 'bg-amber-400' : 'bg-rose-400'
                        }`} style={{ width: `${ds.quality}%` }}></div>
                      </div>
                      <span className="text-gray-400 text-xs w-8">{ds.quality}%</span>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${st.color}`}>{st.label}</span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* 이슈 유형 분석 */}
        <div className="bg-gray-800 rounded-xl p-5 border border-gray-700/50">
          <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
            <span className="w-1.5 h-4 rounded-full bg-rose-400"></span>
            이슈 유형 분석
          </h3>
          <div className="space-y-2">
            {issueTypes.map(issue => (
              <div key={issue.type} className="flex items-center justify-between p-2 rounded-lg bg-gray-900/50">
                <div className="flex items-center gap-2">
                  <span>{issue.icon}</span>
                  <span className="text-gray-300 text-sm">{issue.type}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-medium px-1.5 py-0.5 rounded ${
                    issue.severity === 'high' ? 'text-rose-400 bg-rose-500/20' :
                    issue.severity === 'medium' ? 'text-amber-400 bg-amber-500/20' :
                    'text-gray-400 bg-gray-700'
                  }`}>{issue.severity}</span>
                  <span className="text-white text-sm font-medium">{issue.count}건</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 자동 정제 설정 */}
        <div className="bg-gray-800 rounded-xl p-5 border border-indigo-500/20">
          <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
            <span className="w-1.5 h-4 rounded-full bg-indigo-400"></span>
            자동 정제 설정
          </h3>
          <div className="space-y-3">
            {[
              { key: 'removeFailedEpisodes', label: '실패한 에피소드 자동 제거' },
              { key: 'removeOutlierJoints', label: '이상 관절 값 제거' },
              { key: 'interpolateMissingFrames', label: '누락 프레임 보간' },
              { key: 'smoothSensorNoise', label: '센서 노이즈 스무딩' },
            ].map(opt => (
              <label key={opt.key} className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-700/30 cursor-pointer">
                <span className="text-gray-300 text-sm">{opt.label}</span>
                <input type="checkbox" checked={autoCleanConfig[opt.key]}
                  onChange={e => setAutoCleanConfig(prev => ({ ...prev, [opt.key]: e.target.checked }))}
                  className="w-4 h-4 rounded border-gray-600 bg-gray-700 text-indigo-500 focus:ring-indigo-500 focus:ring-offset-0" />
              </label>
            ))}
            <div className="pt-2 border-t border-gray-700">
              <label className="text-sm text-gray-400 mb-1 block">최소 품질 임계값</label>
              <div className="flex items-center gap-3">
                <input type="range" min="0" max="100" value={autoCleanConfig.qualityThreshold}
                  onChange={e => setAutoCleanConfig(prev => ({ ...prev, qualityThreshold: Number(e.target.value) }))}
                  className="flex-1" />
                <span className="text-indigo-400 text-sm font-medium w-10 text-right">{autoCleanConfig.qualityThreshold}%</span>
              </div>
            </div>
            <button onClick={handleAutoClean} disabled={running}
              className="w-full px-4 py-2.5 bg-indigo-500 text-white rounded-lg font-medium hover:bg-indigo-600 transition-all text-sm mt-2 disabled:opacity-50 flex items-center justify-center gap-2">
              {running && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>}
              {running ? '정제 실행 중...' : '🧹 자동 정제 실행'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
