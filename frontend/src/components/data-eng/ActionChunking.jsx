import { useState, useEffect } from 'react'
import api from '../../utils/api'

export default function ActionChunking({ robot, job }) {
    const [config, setConfig] = useState({
        chunkSize: 100,
        predictionHorizon: 16,
        actionDim: 14,
        observationWindow: 2,
        temporalEnsemble: true,
        smoothingFactor: 0.1,
        jointMapping: 'auto',
    })
    const [saving, setSaving] = useState(false)
    const [running, setRunning] = useState(false)

    // Load saved config from backend
    useEffect(() => {
        if (!job?.id) return
        const loadConfig = async () => {
            try {
                const saved = await api.dataEng.getConfigs(job.id)
                if (saved?.chunking) {
                    const c = saved.chunking
                    setConfig(prev => ({
                        ...prev,
                        chunkSize: c.chunk_size ?? prev.chunkSize,
                        predictionHorizon: c.prediction_horizon ?? prev.predictionHorizon,
                        actionDim: c.action_dim ?? prev.actionDim,
                        observationWindow: c.observation_window ?? prev.observationWindow,
                        temporalEnsemble: c.temporal_ensemble ?? prev.temporalEnsemble,
                        smoothingFactor: c.smoothing_factor ?? prev.smoothingFactor,
                        jointMapping: c.joint_mapping || prev.jointMapping,
                    }))
                }
            } catch (e) { console.error('Failed to load chunking config:', e) }
        }
        loadConfig()
    }, [job?.id])

    const handleSave = async () => {
        if (!job?.id) return
        setSaving(true)
        try {
            await api.dataEng.saveConfigs(job.id, {
                chunking: {
                    chunk_size: config.chunkSize,
                    prediction_horizon: config.predictionHorizon,
                    action_dim: config.actionDim,
                    observation_window: config.observationWindow,
                    temporal_ensemble: config.temporalEnsemble,
                    smoothing_factor: config.smoothingFactor,
                    joint_mapping: config.jointMapping,
                },
            })
        } catch (e) { console.error('Failed to save chunking config:', e) }
        setSaving(false)
    }

    const handleRunChunking = async () => {
        setRunning(true)
        try {
            await api.dataEng.runChunking({
                job_id: job?.id || '',
                robot_id: robot.id,
                config: {
                    chunk_size: config.chunkSize,
                    prediction_horizon: config.predictionHorizon,
                    action_dim: config.actionDim,
                    observation_window: config.observationWindow,
                    temporal_ensemble: config.temporalEnsemble,
                    smoothing_factor: config.smoothingFactor,
                },
            })
        } catch (e) { console.error('Chunking failed:', e) }
        setRunning(false)
    }

    return (
        <div className="space-y-4">
            <h2 className="text-xl font-bold text-white">Action Chunking</h2>

            {/* 개념 설명 배너 */}
            <div className="bg-indigo-500/5 border-l-4 border-l-indigo-400 rounded-r-lg px-4 py-3">
                <p className="text-gray-400 text-sm leading-relaxed">
                    <span className="text-indigo-400 font-medium">Action Chunking</span>이란 연속된 동작을 하나의 묶음(chunk)으로 예측하는 기법입니다.
                    한 번에 여러 타임스텝의 동작을 예측하여 <span className="text-indigo-300">temporal consistency</span>를 확보하고,
                    <span className="text-indigo-300"> compounding error</span>를 줄입니다.
                </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
                {/* Chunking 핵심 설정 */}
                <div className="bg-gray-800 rounded-xl p-5 border border-indigo-500/20">
                    <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                        <span className="w-1.5 h-4 rounded-full bg-indigo-400"></span>
                        Chunking 파라미터
                    </h3>
                    <div className="space-y-3">
                        <div>
                            <label className="text-sm text-gray-400 mb-1 block">Chunk Size (묶음 크기)</label>
                            <div className="flex items-center gap-3">
                                <input type="range" min="10" max="500" value={config.chunkSize}
                                    onChange={e => setConfig(prev => ({ ...prev, chunkSize: Number(e.target.value) }))}
                                    className="flex-1" />
                                <input type="number" value={config.chunkSize}
                                    onChange={e => setConfig(prev => ({ ...prev, chunkSize: Number(e.target.value) }))}
                                    className="w-20 px-2 py-1.5 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm text-center" />
                            </div>
                            <p className="text-gray-600 text-xs mt-1">한 에피소드를 분할하는 단위 (프레임 수)</p>
                        </div>

                        <div>
                            <label className="text-sm text-gray-400 mb-1 block">Prediction Horizon (예측 길이)</label>
                            <div className="flex items-center gap-3">
                                <input type="range" min="1" max="64" value={config.predictionHorizon}
                                    onChange={e => setConfig(prev => ({ ...prev, predictionHorizon: Number(e.target.value) }))}
                                    className="flex-1" />
                                <input type="number" value={config.predictionHorizon}
                                    onChange={e => setConfig(prev => ({ ...prev, predictionHorizon: Number(e.target.value) }))}
                                    className="w-20 px-2 py-1.5 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm text-center" />
                            </div>
                            <p className="text-gray-600 text-xs mt-1">한 번에 예측할 미래 타임스텝 수</p>
                        </div>

                        <div>
                            <label className="text-sm text-gray-400 mb-1 block">Observation Window (관찰 윈도우)</label>
                            <div className="flex items-center gap-3">
                                <input type="range" min="1" max="10" value={config.observationWindow}
                                    onChange={e => setConfig(prev => ({ ...prev, observationWindow: Number(e.target.value) }))}
                                    className="flex-1" />
                                <input type="number" value={config.observationWindow}
                                    onChange={e => setConfig(prev => ({ ...prev, observationWindow: Number(e.target.value) }))}
                                    className="w-20 px-2 py-1.5 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm text-center" />
                            </div>
                            <p className="text-gray-600 text-xs mt-1">과거 관찰 프레임 수 (입력으로 사용)</p>
                        </div>
                    </div>
                </div>

                {/* 관절/Action 설정 */}
                <div className="bg-gray-800 rounded-xl p-5 border border-gray-700/50">
                    <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                        <span className="w-1.5 h-4 rounded-full bg-amber-400"></span>
                        Action 차원 설정
                    </h3>
                    <div className="space-y-3">
                        <div>
                            <label className="text-sm text-gray-400 mb-1 block">Action 차원 (DoF)</label>
                            <input type="number" value={config.actionDim}
                                onChange={e => setConfig(prev => ({ ...prev, actionDim: Number(e.target.value) }))}
                                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-indigo-400" />
                            <p className="text-gray-600 text-xs mt-1">로봇의 자유도 수 (예: 7축 팔 + 1 그리퍼 = 8)</p>
                        </div>

                        <div>
                            <label className="text-sm text-gray-400 mb-1 block">관절 매핑 방식</label>
                            <select value={config.jointMapping}
                                onChange={e => setConfig(prev => ({ ...prev, jointMapping: e.target.value }))}
                                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-indigo-400">
                                <option value="auto">자동 감지 (URDF 기반)</option>
                                <option value="position">Position 제어</option>
                                <option value="velocity">Velocity 제어</option>
                                <option value="delta_position">Delta Position</option>
                            </select>
                        </div>

                        <div className="pt-3 border-t border-gray-700">
                            <label className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-700/30 cursor-pointer">
                                <div>
                                    <span className="text-gray-300 text-sm">Temporal Ensemble</span>
                                    <p className="text-gray-600 text-xs mt-0.5">겹치는 예측을 가중 평균하여 스무딩</p>
                                </div>
                                <input type="checkbox" checked={config.temporalEnsemble}
                                    onChange={e => setConfig(prev => ({ ...prev, temporalEnsemble: e.target.checked }))}
                                    className="w-4 h-4 rounded border-gray-600 bg-gray-700 text-indigo-500 focus:ring-indigo-500 focus:ring-offset-0" />
                            </label>
                            {config.temporalEnsemble && (
                                <div className="mt-2 px-2">
                                    <label className="text-xs text-gray-500 mb-1 block">Smoothing Factor (β)</label>
                                    <div className="flex items-center gap-3">
                                        <input type="range" min="0.01" max="1" step="0.01" value={config.smoothingFactor}
                                            onChange={e => setConfig(prev => ({ ...prev, smoothingFactor: Number(e.target.value) }))}
                                            className="flex-1" />
                                        <span className="text-indigo-400 text-sm w-10 text-right">{config.smoothingFactor}</span>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* 시각화 + 저장 */}
            <div className="bg-gray-800 rounded-xl p-5 border border-gray-700/50">
                <div className="mb-4">
                    <h3 className="text-white font-semibold mb-2">시각화 미리보기</h3>
                    <div className="bg-gray-900 rounded-lg p-4 flex items-center justify-center min-h-[80px]">
                        <div className="flex items-center gap-1">
                            {Array.from({ length: Math.min(config.predictionHorizon, 16) }, (_, i) => (
                                <div key={i} className="flex flex-col items-center gap-1">
                                    <div className={`w-6 h-6 rounded flex items-center justify-center text-[8px] font-bold ${i < config.observationWindow
                                            ? 'bg-cyan-500/30 text-cyan-400 border border-cyan-500/50'
                                            : 'bg-indigo-500/30 text-indigo-400 border border-indigo-500/50'
                                        }`}>t{i < config.observationWindow ? `-${config.observationWindow - i}` : `+${i - config.observationWindow + 1}`}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="flex items-center gap-4 mt-2 text-xs">
                        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-cyan-500/30 border border-cyan-500/50"></span><span className="text-gray-500">관찰 윈도우</span></span>
                        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-indigo-500/30 border border-indigo-500/50"></span><span className="text-gray-500">예측 horizon</span></span>
                    </div>
                </div>
                <div className="flex items-center justify-between">
                    <p className="text-gray-500 text-xs">대상: <span className="text-indigo-400">{job?.name || '미선택'}</span></p>
                    <div className="flex items-center gap-2">
                        <button onClick={handleRunChunking} disabled={running}
                            className="px-4 py-2.5 bg-violet-500 text-white rounded-lg font-medium hover:bg-violet-600 transition-all text-sm disabled:opacity-50 flex items-center gap-2">
                            {running && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>}
                            {running ? '실행 중...' : '▶ Chunking 실행'}
                        </button>
                        <button onClick={handleSave} disabled={saving || !job?.id}
                            className="px-6 py-2.5 bg-indigo-500 text-white rounded-lg font-medium hover:bg-indigo-600 transition-all text-sm disabled:opacity-50 flex items-center gap-2">
                            {saving && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>}
                            {saving ? '저장 중...' : '설정 저장'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}
