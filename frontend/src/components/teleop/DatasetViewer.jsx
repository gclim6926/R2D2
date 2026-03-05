import { useState, useEffect } from 'react'
import api from '../../utils/api'

export default function DatasetViewer({ robot, job }) {
  const [datasets, setDatasets] = useState([])
  const [selectedDataset, setSelectedDataset] = useState(null)
  const [selectedEpisode, setSelectedEpisode] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => { loadDatasets() }, [robot.id])

  const loadDatasets = async () => {
    setLoading(true)
    try {
      const data = await api.teleop.datasets.list(robot.id)
      setDatasets(data)
      if (data.length > 0) setSelectedDataset(data[0])
    } catch (e) { console.error('Failed to load datasets:', e) }
    setLoading(false)
  }

  const generateEpisodeData = (idx) => {
    const steps = 50, data = []
    for (let i = 0; i < steps; i++) {
      const t = i / steps
      data.push({
        step: i,
        joint_0: Math.sin(t * Math.PI * 2 + idx) * 0.5 + 0.3,
        joint_1: Math.cos(t * Math.PI * 1.5 + idx) * 0.4 + 0.2,
        joint_2: Math.sin(t * Math.PI * 3 + idx * 0.5) * 0.3,
        joint_3: Math.cos(t * Math.PI * 2.5 + idx) * 0.6 - 0.1,
        joint_4: Math.sin(t * Math.PI + idx * 0.3) * 0.2 + 0.5,
        joint_5: Math.cos(t * Math.PI * 2 + idx * 0.7) * 0.35,
        gripper: t > 0.6 ? 1.0 : 0.0,
        ee_x: Math.sin(t * Math.PI) * 0.3 + 0.5,
        ee_y: Math.cos(t * Math.PI * 0.8) * 0.2 + 0.4,
        ee_z: t * 0.3 + 0.1,
      })
    }
    return data
  }

  const episodeData = generateEpisodeData(selectedEpisode)
  const totalEpisodes = selectedDataset ? Math.max(selectedDataset.total_frames ? Math.ceil(selectedDataset.total_frames / 50) : 10, 1) : 0
  const statusColors = { created: 'bg-gray-500', processing: 'bg-blue-500 animate-pulse', ready: 'bg-emerald-500', failed: 'bg-rose-500' }

  if (loading) return <div className="flex items-center justify-center py-12"><div className="w-8 h-8 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin"></div></div>

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">데이터 뷰어</h2>
        <button onClick={loadDatasets} className="text-xs text-gray-400 hover:text-white px-3 py-1.5 bg-gray-700 rounded-lg">새로고침</button>
      </div>

      {datasets.length === 0 ? (
        <div className="bg-gray-800 rounded-xl p-8 text-center border border-gray-700/50">
          <div className="w-16 h-16 rounded-full bg-cyan-500/10 flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
          </div>
          <p className="text-gray-400">수집된 데이터셋이 없습니다. 텔레오퍼레이션으로 데이터를 먼저 수집하세요.</p>
        </div>
      ) : (
        <div className="grid grid-cols-4 gap-4">
          <div className="col-span-1 space-y-2">
            <p className="text-xs text-gray-500 font-medium uppercase">데이터셋 목록</p>
            {datasets.map(ds => (
              <button key={ds.id} onClick={() => { setSelectedDataset(ds); setSelectedEpisode(0) }}
                className={`w-full text-left p-3 rounded-lg border transition-all ${selectedDataset?.id === ds.id ? 'bg-cyan-500/10 border-cyan-500/50 text-cyan-400' : 'bg-gray-800 border-gray-700/50 text-gray-400 hover:bg-gray-700/50'}`}>
                <div className="flex items-center gap-2 mb-1">
                  <div className={`w-2 h-2 rounded-full ${statusColors[ds.status] || 'bg-gray-500'}`}></div>
                  <span className="text-sm font-medium truncate">{ds.name || ds.id?.slice(0, 8)}</span>
                </div>
                <div className="text-[10px] text-gray-500">{ds.total_frames || 0} frames | {ds.format || 'parquet'} | {ds.size_mb || 0}MB</div>
              </button>
            ))}
          </div>
          <div className="col-span-3 space-y-4">
            {selectedDataset && (<>
              <div className="bg-gray-800 rounded-xl p-4 border border-gray-700/50">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <h3 className="text-white font-medium text-sm">에피소드</h3>
                    <span className="text-xs text-gray-500">#{selectedEpisode + 1} / {totalEpisodes}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button disabled={selectedEpisode <= 0} onClick={() => setSelectedEpisode(p => p - 1)} className="px-2 py-1 bg-gray-700 rounded text-gray-400 text-xs hover:bg-gray-600 disabled:opacity-30">이전</button>
                    <button disabled={selectedEpisode >= totalEpisodes - 1} onClick={() => setSelectedEpisode(p => p + 1)} className="px-2 py-1 bg-gray-700 rounded text-gray-400 text-xs hover:bg-gray-600 disabled:opacity-30">다음</button>
                  </div>
                </div>
                <input type="range" min={0} max={totalEpisodes - 1} value={selectedEpisode} onChange={e => setSelectedEpisode(Number(e.target.value))} className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-cyan-400" />
              </div>

              <div className="bg-gray-800 rounded-xl p-4 border border-gray-700/50">
                <h3 className="text-white font-medium text-sm mb-3">관절 궤적 (Joint Trajectory)</h3>
                <div className="grid grid-cols-3 gap-3">
                  {['joint_0','joint_1','joint_2','joint_3','joint_4','joint_5'].map((joint, idx) => {
                    const colors = ['text-cyan-400','text-blue-400','text-violet-400','text-amber-400','text-emerald-400','text-rose-400']
                    const bgColors = ['bg-cyan-500/10','bg-blue-500/10','bg-violet-500/10','bg-amber-500/10','bg-emerald-500/10','bg-rose-500/10']
                    const values = episodeData.map(d => d[joint])
                    const min = Math.min(...values), max = Math.max(...values), range = max - min || 1
                    return (
                      <div key={joint} className={`${bgColors[idx]} rounded-lg p-3 border border-gray-700/30`}>
                        <div className="flex items-center justify-between mb-2">
                          <span className={`text-xs font-medium ${colors[idx]}`}>Joint {idx}</span>
                          <span className="text-[10px] text-gray-500">{values[values.length-1]?.toFixed(3)}</span>
                        </div>
                        <svg viewBox="0 0 100 30" className="w-full h-8">
                          <polyline fill="none" stroke="currentColor" strokeWidth="1.5" className={colors[idx]}
                            points={values.map((v, i) => `${(i/values.length)*100},${30 - ((v-min)/range)*28}`).join(' ')} />
                        </svg>
                        <div className="flex justify-between text-[9px] text-gray-600 mt-1"><span>{min.toFixed(2)}</span><span>{max.toFixed(2)}</span></div>
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-800 rounded-xl p-4 border border-gray-700/50">
                  <h3 className="text-white font-medium text-sm mb-3">엔드이펙터 위치</h3>
                  <div className="grid grid-cols-3 gap-2">
                    {[['X','ee_x','text-rose-400'],['Y','ee_y','text-emerald-400'],['Z','ee_z','text-blue-400']].map(([label, key, color]) => (
                      <div key={key} className="bg-gray-900/50 rounded-lg p-3 text-center">
                        <span className={`text-xs font-medium ${color}`}>{label}</span>
                        <p className="text-lg font-bold text-white mt-1">{(episodeData[episodeData.length-1]?.[key] || 0).toFixed(3)}</p>
                        <p className="text-[9px] text-gray-600">m</p>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="bg-gray-800 rounded-xl p-4 border border-gray-700/50">
                  <h3 className="text-white font-medium text-sm mb-3">그리퍼 상태</h3>
                  <div className="flex items-center gap-4">
                    <div className={`w-16 h-16 rounded-full flex items-center justify-center ${episodeData[episodeData.length-1]?.gripper > 0.5 ? 'bg-emerald-500/20 border-2 border-emerald-400' : 'bg-gray-700/50 border-2 border-gray-600'}`}>
                      <span className="text-2xl">{episodeData[episodeData.length-1]?.gripper > 0.5 ? '\u270a' : '\u270b'}</span>
                    </div>
                    <div>
                      <p className={`text-sm font-medium ${episodeData[episodeData.length-1]?.gripper > 0.5 ? 'text-emerald-400' : 'text-gray-400'}`}>
                        {episodeData[episodeData.length-1]?.gripper > 0.5 ? 'Closed' : 'Open'}
                      </p>
                      <svg viewBox="0 0 100 12" className="w-32 h-3 mt-2">
                        {episodeData.map((d, i) => <rect key={i} x={(i/episodeData.length)*100} y={0} width={100/episodeData.length+0.5} height={12} className={d.gripper > 0.5 ? 'fill-emerald-500/60' : 'fill-gray-700'} />)}
                      </svg>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-gray-800 rounded-xl p-4 border border-gray-700/50">
                <h3 className="text-white font-medium text-sm mb-2">데이터셋 정보</h3>
                <div className="grid grid-cols-5 gap-3 text-xs">
                  {[['포맷', selectedDataset.format || 'parquet'], ['프레임', selectedDataset.total_frames || 0], ['크기', `${selectedDataset.size_mb || 0} MB`], ['상태', selectedDataset.status], ['생성일', selectedDataset.created_at?.slice(0,10) || '-']].map(([l, v]) => (
                    <div key={l} className="bg-gray-900/50 rounded-lg p-2 text-center"><p className="text-gray-500 mb-0.5">{l}</p><p className="text-white font-medium">{v}</p></div>
                  ))}
                </div>
              </div>
            </>)}
          </div>
        </div>
      )}
    </div>
  )
}
