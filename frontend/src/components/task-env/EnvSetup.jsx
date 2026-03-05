import { useState } from 'react'

const envPresets = [
    { id: 'tabletop', name: '탁상 (Tabletop)', desc: '평면 테이블 위 Pick & Place, 정리 등', objects: ['cup', 'bottle', 'box'], workspace: { x: 0.6, y: 0.4, z: 0.3 } },
    { id: 'drawer', name: '서랍/캐비닛', desc: '서랍 열기/닫기, 물건 넣기/빼기', objects: ['drawer', 'knob', 'bottle'], workspace: { x: 0.5, y: 0.5, z: 0.6 } },
    { id: 'kitchen', name: '주방', desc: '조리 도구 사용, 재료 옮기기', objects: ['pan', 'spatula', 'vegetable'], workspace: { x: 0.8, y: 0.6, z: 0.5 } },
    { id: 'assembly', name: '조립', desc: '나사 조이기, 부품 끼우기', objects: ['screw', 'screwdriver', 'bracket'], workspace: { x: 0.4, y: 0.3, z: 0.2 } },
    { id: 'custom', name: '사용자 정의', desc: '직접 환경을 설정합니다', objects: [], workspace: { x: 0.5, y: 0.5, z: 0.3 } },
]

export default function EnvSetup({ robot, job }) {
    const [selectedPreset, setSelectedPreset] = useState('tabletop')
    const [workspace, setWorkspace] = useState({ x: 0.6, y: 0.4, z: 0.3 })
    const [objects, setObjects] = useState(['cup', 'bottle', 'box'])
    const [newObject, setNewObject] = useState('')
    const [successCriteria, setSuccessCriteria] = useState({
        type: 'position_threshold',
        threshold: 0.02,
        timeLimit: 30,
        minSuccessRate: 0.9,
        criteria: [
            { id: 1, desc: '대상 물체를 목표 위치로 이동', metric: 'position_error', threshold: 0.02, unit: 'm', enabled: true },
            { id: 2, desc: '그리퍼가 물체를 안정적으로 파지', metric: 'grasp_stability', threshold: 0.5, unit: 's', enabled: true },
            { id: 3, desc: '충돌 없이 동작 완료', metric: 'collision_count', threshold: 0, unit: '회', enabled: true },
        ],
    })
    const [resetPolicy, setResetPolicy] = useState({
        type: 'manual',
        autoResetEnabled: false,
        resetDelay: 3,
    })

    const handlePresetChange = (presetId) => {
        const preset = envPresets.find(p => p.id === presetId)
        setSelectedPreset(presetId)
        if (preset) {
            setWorkspace(preset.workspace)
            setObjects(preset.objects)
        }
    }

    const addObject = () => {
        if (newObject.trim() && !objects.includes(newObject.trim())) {
            setObjects(prev => [...prev, newObject.trim()])
            setNewObject('')
        }
    }

    return (
        <div className="space-y-4">
            <h2 className="text-xl font-bold text-white">환경 설정</h2>

            <div className="bg-orange-500/5 border-l-4 border-l-orange-400 rounded-r-lg px-4 py-3">
                <p className="text-gray-400 text-sm leading-relaxed">
                    <span className="text-orange-400 font-medium">작업 환경(Scene)</span>을 구성합니다.
                    워크스페이스 크기, 대상 물체, 성공 조건, 에피소드 리셋 정책을 정의합니다.
                </p>
            </div>

            {/* 환경 프리셋 */}
            <div className="bg-gray-800 rounded-xl p-5 border border-gray-700/50">
                <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                    <span className="w-1.5 h-4 rounded-full bg-orange-400"></span>
                    환경 프리셋
                </h3>
                <div className="grid grid-cols-5 gap-2">
                    {envPresets.map(preset => (
                        <button key={preset.id} onClick={() => handlePresetChange(preset.id)}
                            className={`p-3 rounded-xl border text-left transition-all ${selectedPreset === preset.id
                                    ? 'border-orange-500/50 bg-orange-500/10 ring-1 ring-orange-500/30'
                                    : 'border-gray-700/50 hover:border-gray-600'
                                }`}>
                            <h4 className={`text-sm font-semibold ${selectedPreset === preset.id ? 'text-orange-400' : 'text-white'}`}>{preset.name}</h4>
                            <p className="text-gray-500 text-xs mt-1">{preset.desc}</p>
                        </button>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                {/* 워크스페이스 & 물체 */}
                <div className="space-y-4">
                    <div className="bg-gray-800 rounded-xl p-5 border border-orange-500/20">
                        <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                            <span className="w-1.5 h-4 rounded-full bg-orange-400"></span>
                            워크스페이스 (m)
                        </h3>
                        <div className="grid grid-cols-3 gap-3">
                            {['x', 'y', 'z'].map(axis => (
                                <div key={axis}>
                                    <label className="text-sm text-gray-400 mb-1 block">{axis.toUpperCase()} ({axis === 'x' ? '전후' : axis === 'y' ? '좌우' : '상하'})</label>
                                    <input type="number" step="0.1" value={workspace[axis]}
                                        onChange={e => setWorkspace(prev => ({ ...prev, [axis]: Number(e.target.value) }))}
                                        className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-orange-400" />
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="bg-gray-800 rounded-xl p-5 border border-gray-700/50">
                        <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                            <span className="w-1.5 h-4 rounded-full bg-cyan-400"></span>
                            대상 물체
                        </h3>
                        <div className="flex flex-wrap gap-2 mb-3">
                            {objects.map(obj => (
                                <span key={obj} className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-gray-700 text-gray-300 text-sm">
                                    {obj}
                                    <button onClick={() => setObjects(prev => prev.filter(o => o !== obj))}
                                        className="text-gray-500 hover:text-rose-400"><svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg></button>
                                </span>
                            ))}
                        </div>
                        <div className="flex gap-2">
                            <input type="text" value={newObject} onChange={e => setNewObject(e.target.value)}
                                onKeyDown={e => { if (e.key === 'Enter') addObject() }}
                                placeholder="물체 이름 추가..."
                                className="flex-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-cyan-400" />
                            <button onClick={addObject}
                                className="px-3 py-2 bg-cyan-500/20 text-cyan-400 rounded-lg text-sm hover:bg-cyan-500/30 border border-cyan-500/30">추가</button>
                        </div>
                    </div>

                    <div className="bg-gray-800 rounded-xl p-5 border border-gray-700/50">
                        <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                            <span className="w-1.5 h-4 rounded-full bg-violet-400"></span>
                            에피소드 리셋 정책
                        </h3>
                        <div className="space-y-3">
                            <div>
                                <label className="text-sm text-gray-400 mb-1 block">리셋 방식</label>
                                <select value={resetPolicy.type}
                                    onChange={e => setResetPolicy(prev => ({ ...prev, type: e.target.value }))}
                                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-violet-400">
                                    <option value="manual">수동 (사용자가 물체 재배치)</option>
                                    <option value="semi_auto">반자동 (로봇이 홈 복귀 → 사용자 재배치)</option>
                                    <option value="auto">자동 (로봇이 전체 리셋 수행)</option>
                                </select>
                            </div>
                            <div>
                                <label className="text-sm text-gray-400 mb-1 block">에피소드 간 대기 시간 (초)</label>
                                <input type="number" value={resetPolicy.resetDelay}
                                    onChange={e => setResetPolicy(prev => ({ ...prev, resetDelay: Number(e.target.value) }))}
                                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-violet-400" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* 성공 조건 */}
                <div className="bg-gray-800 rounded-xl p-5 border border-emerald-500/20">
                    <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                        <span className="w-1.5 h-4 rounded-full bg-emerald-400"></span>
                        성공 조건 (Success Criteria)
                    </h3>
                    <div className="space-y-3">
                        <div>
                            <label className="text-sm text-gray-400 mb-1 block">에피소드 제한 시간 (초)</label>
                            <input type="number" value={successCriteria.timeLimit}
                                onChange={e => setSuccessCriteria(prev => ({ ...prev, timeLimit: Number(e.target.value) }))}
                                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-emerald-400" />
                        </div>

                        <div className="space-y-2">
                            <p className="text-sm text-gray-400">성공 판정 기준</p>
                            {successCriteria.criteria.map((c, idx) => (
                                <div key={c.id} className={`p-3 rounded-lg border transition-all ${c.enabled ? 'border-emerald-500/20 bg-emerald-500/5' : 'border-gray-700/30 opacity-60'
                                    }`}>
                                    <div className="flex items-center justify-between mb-1">
                                        <div className="flex items-center gap-2">
                                            <input type="checkbox" checked={c.enabled}
                                                onChange={() => setSuccessCriteria(prev => ({
                                                    ...prev,
                                                    criteria: prev.criteria.map((cr, i) => i === idx ? { ...cr, enabled: !cr.enabled } : cr)
                                                }))}
                                                className="w-4 h-4 rounded border-gray-600 bg-gray-700 text-emerald-500" />
                                            <span className="text-white text-sm">{c.desc}</span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 mt-2 pl-6">
                                        <span className="text-gray-500 text-xs font-mono">{c.metric}</span>
                                        <span className="text-gray-600 text-xs">≤</span>
                                        <input type="number" step="0.01" value={c.threshold}
                                            onChange={e => setSuccessCriteria(prev => ({
                                                ...prev,
                                                criteria: prev.criteria.map((cr, i) => i === idx ? { ...cr, threshold: Number(e.target.value) } : cr)
                                            }))}
                                            className="w-20 px-2 py-1 bg-gray-700 border border-gray-600 rounded text-white text-xs focus:outline-none focus:border-emerald-400" />
                                        <span className="text-gray-500 text-xs">{c.unit}</span>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="pt-3 border-t border-gray-700">
                            <label className="text-sm text-gray-400 mb-1 block">최소 성공률 목표</label>
                            <div className="flex items-center gap-3">
                                <input type="range" min="0.5" max="1" step="0.05" value={successCriteria.minSuccessRate}
                                    onChange={e => setSuccessCriteria(prev => ({ ...prev, minSuccessRate: Number(e.target.value) }))}
                                    className="flex-1" />
                                <span className="text-emerald-400 text-sm font-medium w-12 text-right">{(successCriteria.minSuccessRate * 100).toFixed(0)}%</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* 저장 */}
            <div className="bg-gray-800 rounded-xl p-5 border border-gray-700/50 flex items-center justify-between">
                <div>
                    <p className="text-white text-sm font-medium">{envPresets.find(p => p.id === selectedPreset)?.name} 환경</p>
                    <p className="text-gray-500 text-xs mt-0.5">
                        WS: {workspace.x}×{workspace.y}×{workspace.z}m | 물체 {objects.length}개 | 제한 {successCriteria.timeLimit}s | 리셋: {resetPolicy.type}
                    </p>
                </div>
                <button className="px-6 py-2.5 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600 transition-all text-sm">
                    💾 환경 설정 저장
                </button>
            </div>
        </div>
    )
}
