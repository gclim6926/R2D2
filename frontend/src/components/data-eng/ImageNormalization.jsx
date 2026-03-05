import { useState, useEffect } from 'react'
import api from '../../utils/api'

export default function ImageNormalization({ robot, job }) {
    const [config, setConfig] = useState({
        targetSize: '224x224',
        colorSpace: 'RGB',
        normMethod: 'imagenet',
        augmentation: {
            randomCrop: true,
            colorJitter: true,
            gaussianBlur: false,
            randomRotation: false,
        },
        cropPadding: 10,
        brightness: 0.2,
        contrast: 0.2,
        saturation: 0.2,
    })
    const [saving, setSaving] = useState(false)
    const [running, setRunning] = useState(false)

    const presets = [
        { id: 'imagenet', label: 'ImageNet Standard', desc: 'mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]' },
        { id: 'clip', label: 'CLIP / OpenVLA', desc: 'CLIP 전처리 기준, 224×224' },
        { id: 'custom', label: '사용자 정의', desc: '직접 mean/std 지정' },
    ]

    // Load saved config from backend
    useEffect(() => {
        if (!job?.id) return
        const loadConfig = async () => {
            try {
                const saved = await api.dataEng.getConfigs(job.id)
                if (saved?.normalization) {
                    const n = saved.normalization
                    setConfig(prev => ({
                        ...prev,
                        targetSize: n.target_size || prev.targetSize,
                        colorSpace: n.color_space || prev.colorSpace,
                        normMethod: n.norm_method || prev.normMethod,
                        augmentation: n.augmentation || prev.augmentation,
                        brightness: n.brightness ?? prev.brightness,
                        contrast: n.contrast ?? prev.contrast,
                        saturation: n.saturation ?? prev.saturation,
                    }))
                }
            } catch (e) { console.error('Failed to load normalization config:', e) }
        }
        loadConfig()
    }, [job?.id])

    const handleApply = async () => {
        if (!job?.id) return
        setSaving(true)
        try {
            await api.dataEng.saveConfigs(job.id, {
                normalization: {
                    target_size: config.targetSize,
                    color_space: config.colorSpace,
                    norm_method: config.normMethod,
                    augmentation: config.augmentation,
                    brightness: config.brightness,
                    contrast: config.contrast,
                    saturation: config.saturation,
                },
            })
        } catch (e) { console.error('Failed to save normalization config:', e) }
        setSaving(false)
    }

    const handleRunNormalization = async () => {
        setRunning(true)
        try {
            await api.dataEng.runNormalization({
                job_id: job?.id || '',
                robot_id: robot.id,
                config: {
                    target_size: config.targetSize,
                    color_space: config.colorSpace,
                    norm_method: config.normMethod,
                    augmentation: config.augmentation,
                },
            })
        } catch (e) { console.error('Normalization failed:', e) }
        setRunning(false)
    }

    return (
        <div className="space-y-4">
            <h2 className="text-xl font-bold text-white">이미지 정규화</h2>

            {/* 정규화 프리셋 */}
            <div className="bg-gray-800 rounded-xl p-5 border border-gray-700/50">
                <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                    <span className="w-1.5 h-4 rounded-full bg-indigo-400"></span>
                    정규화 프리셋
                </h3>
                <div className="grid grid-cols-3 gap-3">
                    {presets.map(p => (
                        <button key={p.id}
                            onClick={() => setConfig(prev => ({ ...prev, normMethod: p.id }))}
                            className={`p-3 rounded-lg border text-left transition-all ${config.normMethod === p.id
                                    ? 'border-indigo-500/50 bg-indigo-500/10'
                                    : 'border-gray-700/50 hover:border-gray-600'
                                }`}>
                            <p className={`text-sm font-medium ${config.normMethod === p.id ? 'text-indigo-400' : 'text-white'}`}>{p.label}</p>
                            <p className="text-gray-500 text-xs mt-1">{p.desc}</p>
                        </button>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                {/* 기본 설정 */}
                <div className="bg-gray-800 rounded-xl p-5 border border-gray-700/50">
                    <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                        <span className="w-1.5 h-4 rounded-full bg-cyan-400"></span>
                        기본 설정
                    </h3>
                    <div className="space-y-3">
                        <div>
                            <label className="text-sm text-gray-400 mb-1 block">타겟 해상도</label>
                            <select value={config.targetSize} onChange={e => setConfig(prev => ({ ...prev, targetSize: e.target.value }))}
                                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-indigo-400">
                                <option value="224x224">224 × 224 (VLA 표준)</option>
                                <option value="256x256">256 × 256</option>
                                <option value="320x240">320 × 240</option>
                                <option value="640x480">640 × 480 (원본 유지)</option>
                            </select>
                        </div>
                        <div>
                            <label className="text-sm text-gray-400 mb-1 block">색상 공간</label>
                            <select value={config.colorSpace} onChange={e => setConfig(prev => ({ ...prev, colorSpace: e.target.value }))}
                                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-indigo-400">
                                <option value="RGB">RGB</option>
                                <option value="BGR">BGR</option>
                                <option value="GRAY">Grayscale</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* 데이터 증강 */}
                <div className="bg-gray-800 rounded-xl p-5 border border-indigo-500/20">
                    <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                        <span className="w-1.5 h-4 rounded-full bg-violet-400"></span>
                        데이터 증강 (Augmentation)
                    </h3>
                    <div className="space-y-3">
                        {[
                            { key: 'randomCrop', label: 'Random Crop' },
                            { key: 'colorJitter', label: 'Color Jitter' },
                            { key: 'gaussianBlur', label: 'Gaussian Blur' },
                            { key: 'randomRotation', label: 'Random Rotation' },
                        ].map(opt => (
                            <label key={opt.key} className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-700/30 cursor-pointer">
                                <span className="text-gray-300 text-sm">{opt.label}</span>
                                <input type="checkbox" checked={config.augmentation[opt.key]}
                                    onChange={e => setConfig(prev => ({ ...prev, augmentation: { ...prev.augmentation, [opt.key]: e.target.checked } }))}
                                    className="w-4 h-4 rounded border-gray-600 bg-gray-700 text-indigo-500 focus:ring-indigo-500 focus:ring-offset-0" />
                            </label>
                        ))}
                        {config.augmentation.colorJitter && (
                            <div className="pt-2 border-t border-gray-700 space-y-2">
                                {[
                                    { key: 'brightness', label: 'Brightness' },
                                    { key: 'contrast', label: 'Contrast' },
                                    { key: 'saturation', label: 'Saturation' },
                                ].map(slider => (
                                    <div key={slider.key} className="flex items-center gap-2">
                                        <span className="text-gray-500 text-xs w-16">{slider.label}</span>
                                        <input type="range" min="0" max="1" step="0.05" value={config[slider.key]}
                                            onChange={e => setConfig(prev => ({ ...prev, [slider.key]: Number(e.target.value) }))}
                                            className="flex-1" />
                                        <span className="text-gray-400 text-xs w-8 text-right">{config[slider.key]}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* 미리보기 + 적용 */}
            <div className="bg-gray-800 rounded-xl p-5 border border-gray-700/50">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-gray-400 text-sm">설정이 적용되면 학습 시 자동으로 전처리가 수행됩니다.</p>
                        <p className="text-gray-500 text-xs mt-1">현재 대상: <span className="text-indigo-400">{job?.name || '미선택'}</span> Job의 모든 데이터셋</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <button onClick={handleRunNormalization} disabled={running}
                            className="px-4 py-2.5 bg-violet-500 text-white rounded-lg font-medium hover:bg-violet-600 transition-all text-sm disabled:opacity-50 flex items-center gap-2">
                            {running && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>}
                            {running ? '실행 중...' : '▶ 정규화 실행'}
                        </button>
                        <button onClick={handleApply} disabled={saving || !job?.id}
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
