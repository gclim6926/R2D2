import { useState, useEffect } from 'react'
import api from '../../utils/api'

export default function ObsActionSpace({ robot, job }) {
    const [obsConfig, setObsConfig] = useState({
        images: [
            { key: 'observation.images.wrist_cam', source: 'wrist_cam', shape: [480, 640, 3], dtype: 'uint8', enabled: true },
            { key: 'observation.images.front_cam', source: 'front_cam', shape: [480, 640, 3], dtype: 'uint8', enabled: false },
        ],
        state: {
            key: 'observation.state',
            features: [
                { name: 'joint_positions', dim: 6, dtype: 'float32', enabled: true, desc: '관절 각도 (radian)' },
                { name: 'joint_velocities', dim: 6, dtype: 'float32', enabled: false, desc: '관절 속도' },
                { name: 'gripper_position', dim: 1, dtype: 'float32', enabled: true, desc: '그리퍼 개폐 상태' },
                { name: 'ee_pos', dim: 3, dtype: 'float32', enabled: false, desc: 'End-Effector 위치 (forward kinematics)' },
                { name: 'ee_quat', dim: 4, dtype: 'float32', enabled: false, desc: 'End-Effector 방향 (quaternion)' },
            ],
        },
    })

    const [actionConfig, setActionConfig] = useState({
        key: 'action',
        type: 'joint_position',
        dim: 6,
        features: [
            { name: 'joint_position_target', dim: 6, dtype: 'float32', enabled: true, desc: '목표 관절 각도' },
            { name: 'gripper_command', dim: 1, dtype: 'float32', enabled: true, desc: '그리퍼 명령' },
        ],
        controlFreq: 30,
    })

    const [datasetConfig, setDatasetConfig] = useState({
        repoId: `lerobot/${robot?.name || 'my_robot'}_${job?.name || 'task'}`,
        episodeFormat: 'parquet',
        imageCodec: 'png',
        videoCodec: 'none',
        fps: 30,
    })

    const [saving, setSaving] = useState(false)

    // Load saved schema from backend
    useEffect(() => {
        if (!job?.id) return
        const loadSchema = async () => {
            try {
                const schema = await api.jobSchema.get(job.id)
                if (schema && schema.observation) {
                    if (schema.observation.images) {
                        setObsConfig(prev => ({ ...prev, images: schema.observation.images.length > 0 ? schema.observation.images : prev.images }))
                    }
                    if (schema.observation.state) {
                        setObsConfig(prev => ({
                            ...prev,
                            state: {
                                ...prev.state,
                                features: schema.observation.state.features || prev.state.features,
                            }
                        }))
                    }
                }
                if (schema && schema.action) {
                    setActionConfig(prev => ({
                        ...prev,
                        type: schema.action.type || prev.type,
                        dim: schema.action.dim || prev.dim,
                        features: schema.action.features || prev.features,
                        controlFreq: schema.action.control_freq || prev.controlFreq,
                    }))
                }
                if (schema && schema.dataset) {
                    setDatasetConfig(prev => ({
                        ...prev,
                        repoId: schema.dataset.repo_id || prev.repoId,
                        fps: schema.dataset.fps || prev.fps,
                        imageCodec: schema.dataset.image_codec || prev.imageCodec,
                        videoCodec: schema.dataset.video_codec || prev.videoCodec,
                    }))
                }
            } catch (e) { console.error('Failed to load schema:', e) }
        }
        loadSchema()
    }, [job?.id])

    const handleSave = async () => {
        if (!job?.id) return
        setSaving(true)
        try {
            await api.jobSchema.save(job.id, {
                observation: {
                    images: obsConfig.images,
                    state: obsConfig.state,
                },
                action: {
                    type: actionConfig.type,
                    dim: actionConfig.dim,
                    features: actionConfig.features,
                    control_freq: actionConfig.controlFreq,
                    gripper: { type: 'binary', dim: 1 },
                },
                dataset: {
                    repo_id: datasetConfig.repoId,
                    fps: datasetConfig.fps,
                    image_codec: datasetConfig.imageCodec,
                    video_codec: datasetConfig.videoCodec,
                    version: 'v3.0',
                    format: datasetConfig.episodeFormat,
                },
            })
        } catch (e) { console.error('Failed to save schema:', e) }
        setSaving(false)
    }

    const toggleObsImage = (idx) => {
        setObsConfig(prev => ({
            ...prev,
            images: prev.images.map((img, i) => i === idx ? { ...img, enabled: !img.enabled } : img)
        }))
    }

    const toggleObsFeature = (idx) => {
        setObsConfig(prev => ({
            ...prev,
            state: {
                ...prev.state,
                features: prev.state.features.map((f, i) => i === idx ? { ...f, enabled: !f.enabled } : f)
            }
        }))
    }

    const totalObsDim = obsConfig.state.features.filter(f => f.enabled).reduce((s, f) => s + f.dim, 0)
    const totalActionDim = actionConfig.features.filter(f => f.enabled).reduce((s, f) => s + f.dim, 0)
    const enabledCams = obsConfig.images.filter(i => i.enabled).length

    return (
        <div className="space-y-4">
            <h2 className="text-xl font-bold text-white">관측 / 행동 공간 정의</h2>

            <div className="bg-orange-500/5 border-l-4 border-l-orange-400 rounded-r-lg px-4 py-3">
                <p className="text-gray-400 text-sm leading-relaxed">
                    로봇 <span className="text-orange-400 font-medium">Dataset 스키마</span>를 정의합니다.
                    <span className="text-orange-300"> Observation Space</span>(로봇이 보는 것)과
                    <span className="text-orange-300"> Action Space</span>(로봇이 하는 것)를 구성하면
                    데이터 수집 및 학습에 자동 반영됩니다.
                </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
                {/* Observation Space */}
                <div className="space-y-4">
                    {/* 이미지 관측 */}
                    <div className="bg-gray-800 rounded-xl p-5 border border-cyan-500/20">
                        <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                            <span className="w-1.5 h-4 rounded-full bg-cyan-400"></span>
                            Observation — 이미지
                            <span className="text-xs text-gray-500 bg-gray-700 px-2 py-0.5 rounded-full">{enabledCams}개 활성</span>
                        </h3>
                        <div className="space-y-2">
                            {obsConfig.images.map((img, idx) => (
                                <div key={idx} className={`p-3 rounded-lg border transition-all ${img.enabled ? 'border-cyan-500/30 bg-cyan-500/5' : 'border-gray-700/30 bg-gray-900/30 opacity-60'
                                    }`}>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <input type="checkbox" checked={img.enabled} onChange={() => toggleObsImage(idx)}
                                                className="w-4 h-4 rounded border-gray-600 bg-gray-700 text-cyan-500" />
                                            <div>
                                                <p className="text-white text-sm font-mono">{img.key}</p>
                                                <p className="text-gray-500 text-xs">source: {img.source} | shape: [{img.shape.join(', ')}] | {img.dtype}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* 상태 관측 */}
                    <div className="bg-gray-800 rounded-xl p-5 border border-violet-500/20">
                        <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                            <span className="w-1.5 h-4 rounded-full bg-violet-400"></span>
                            Observation — 상태 (Proprioception)
                            <span className="text-xs text-gray-500 bg-gray-700 px-2 py-0.5 rounded-full">dim: {totalObsDim}</span>
                        </h3>
                        <div className="space-y-2">
                            {obsConfig.state.features.map((feat, idx) => (
                                <label key={idx} className={`flex items-center justify-between p-2.5 rounded-lg border cursor-pointer transition-all ${feat.enabled ? 'border-violet-500/30 bg-violet-500/5' : 'border-gray-700/30 hover:border-gray-600'
                                    }`}>
                                    <div className="flex items-center gap-3">
                                        <input type="checkbox" checked={feat.enabled} onChange={() => toggleObsFeature(idx)}
                                            className="w-4 h-4 rounded border-gray-600 bg-gray-700 text-violet-500" />
                                        <div>
                                            <p className={`text-sm font-mono ${feat.enabled ? 'text-white' : 'text-gray-500'}`}>{feat.name}</p>
                                            <p className="text-gray-600 text-xs">{feat.desc}</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <span className="text-gray-500 text-xs">dim: {feat.dim}</span>
                                        <p className="text-gray-600 text-[10px]">{feat.dtype}</p>
                                    </div>
                                </label>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Action Space + Dataset */}
                <div className="space-y-4">
                    {/* Action Space */}
                    <div className="bg-gray-800 rounded-xl p-5 border border-emerald-500/20">
                        <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                            <span className="w-1.5 h-4 rounded-full bg-emerald-400"></span>
                            Action Space
                            <span className="text-xs text-gray-500 bg-gray-700 px-2 py-0.5 rounded-full">dim: {totalActionDim}</span>
                        </h3>
                        <div className="space-y-3">
                            <div>
                                <label className="text-sm text-gray-400 mb-1 block">Action Type</label>
                                <select value={actionConfig.type}
                                    onChange={e => setActionConfig(prev => ({ ...prev, type: e.target.value }))}
                                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-emerald-400">
                                    <option value="joint_position">Joint Position (관절 위치 제어)</option>
                                    <option value="joint_velocity">Joint Velocity (관절 속도 제어)</option>
                                    <option value="ee_pose">End-Effector Pose (EE 포즈 제어)</option>
                                </select>
                            </div>
                            <div>
                                <label className="text-sm text-gray-400 mb-1 block">Control Frequency (Hz)</label>
                                <select value={actionConfig.controlFreq}
                                    onChange={e => setActionConfig(prev => ({ ...prev, controlFreq: Number(e.target.value) }))}
                                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-emerald-400">
                                    <option value={10}>10 Hz</option>
                                    <option value={20}>20 Hz</option>
                                    <option value={30}>30 Hz (기본)</option>
                                    <option value={50}>50 Hz</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                {actionConfig.features.map((feat, idx) => (
                                    <div key={idx} className="p-2.5 rounded-lg border border-emerald-500/20 bg-emerald-500/5">
                                        <div className="flex items-center justify-between">
                                            <p className="text-white text-sm font-mono">{feat.name}</p>
                                            <span className="text-gray-500 text-xs">dim: {feat.dim} ({feat.dtype})</span>
                                        </div>
                                        <p className="text-gray-600 text-xs">{feat.desc}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Dataset 설정 */}
                    <div className="bg-gray-800 rounded-xl p-5 border border-gray-700/50">
                        <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                            <span className="w-1.5 h-4 rounded-full bg-amber-400"></span>
                            Dataset 설정 (v3.0)
                        </h3>
                        <div className="space-y-3">
                            <div>
                                <label className="text-sm text-gray-400 mb-1 block">Dataset Repo ID</label>
                                <input type="text" value={datasetConfig.repoId}
                                    onChange={e => setDatasetConfig(prev => ({ ...prev, repoId: e.target.value }))}
                                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm font-mono focus:outline-none focus:border-amber-400" />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="text-sm text-gray-400 mb-1 block">이미지 코덱</label>
                                    <select value={datasetConfig.imageCodec}
                                        onChange={e => setDatasetConfig(prev => ({ ...prev, imageCodec: e.target.value }))}
                                        className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-amber-400">
                                        <option value="png">PNG (무손실)</option>
                                        <option value="jpeg">JPEG (손실)</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-sm text-gray-400 mb-1 block">비디오 코덱</label>
                                    <select value={datasetConfig.videoCodec}
                                        onChange={e => setDatasetConfig(prev => ({ ...prev, videoCodec: e.target.value }))}
                                        className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-amber-400">
                                        <option value="none">없음 (프레임 저장)</option>
                                        <option value="mp4">MP4 (H.264)</option>
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className="text-sm text-gray-400 mb-1 block">녹화 FPS</label>
                                <select value={datasetConfig.fps}
                                    onChange={e => setDatasetConfig(prev => ({ ...prev, fps: Number(e.target.value) }))}
                                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-amber-400">
                                    <option value={15}>15 fps</option>
                                    <option value={30}>30 fps (기본)</option>
                                    <option value={60}>60 fps</option>
                                </select>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* 요약 및 저장 */}
            <div className="bg-gray-800 rounded-xl p-5 border border-gray-700/50">
                <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                    <span className="w-1.5 h-4 rounded-full bg-orange-400"></span>
                    스키마 요약
                </h3>
                <div className="grid grid-cols-3 gap-4 mb-4">
                    <div className="p-3 rounded-lg bg-cyan-500/5 border border-cyan-500/20">
                        <p className="text-gray-400 text-xs mb-1">Observation (이미지)</p>
                        <p className="text-cyan-400 text-lg font-bold">{enabledCams}개 카메라</p>
                    </div>
                    <div className="p-3 rounded-lg bg-violet-500/5 border border-violet-500/20">
                        <p className="text-gray-400 text-xs mb-1">Observation (상태)</p>
                        <p className="text-violet-400 text-lg font-bold">dim: {totalObsDim}</p>
                    </div>
                    <div className="p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/20">
                        <p className="text-gray-400 text-xs mb-1">Action</p>
                        <p className="text-emerald-400 text-lg font-bold">dim: {totalActionDim}</p>
                    </div>
                </div>
                <div className="flex items-center justify-between">
                    <p className="text-gray-500 text-xs">Dataset: <span className="text-amber-400 font-mono">{datasetConfig.repoId}</span> | {datasetConfig.fps}fps | {actionConfig.type}</p>
                    <button onClick={handleSave} disabled={saving || !job?.id}
                        className="px-6 py-2.5 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600 transition-all text-sm disabled:opacity-50 flex items-center gap-2">
                        {saving && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>}
                        {saving ? '저장 중...' : '💾 스키마 저장'}
                    </button>
                </div>
            </div>
        </div>
    )
}
