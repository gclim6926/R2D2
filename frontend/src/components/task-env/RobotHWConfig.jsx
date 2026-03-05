import { useState, useEffect } from 'react'
import api from '../../utils/api'

const CALZERO_URL = import.meta.env.VITE_CALZERO_URL || 'https://calzero.koyeb.app/'

export default function RobotHWConfig({ robot, job }) {
    const [armConfig, setArmConfig] = useState({
        leaderPort: '/dev/tty.usbmodem575E0031751',
        followerPort: '/dev/tty.usbmodem575E0032081',
        baudRate: 1000000,
        motorIds: { leader: [1, 2, 3, 4, 5, 6], follower: [1, 2, 3, 4, 5, 6] },
    })
    const [cameras, setCameras] = useState([
        { id: 0, name: 'wrist_cam', type: 'USB', deviceId: 0, width: 640, height: 480, fps: 30, enabled: true },
        { id: 1, name: 'front_cam', type: 'USB', deviceId: 2, width: 640, height: 480, fps: 30, enabled: false },
    ])

    // Load saved hardware config from backend
    useEffect(() => {
        const loadHWConfig = async () => {
            try {
                const config = await api.robots.getHWConfig(robot.id)
                if (config.leader_port) {
                    setArmConfig(prev => ({
                        ...prev,
                        leaderPort: config.leader_port || prev.leaderPort,
                        followerPort: config.follower_port || prev.followerPort,
                        motorIds: config.motor_ids || prev.motorIds,
                    }))
                }
                if (config.cameras && config.cameras.length > 0) {
                    setCameras(config.cameras)
                }
            } catch (e) { console.error('Failed to load HW config:', e) }
        }
        loadHWConfig()
    }, [robot.id])
    const [calibration, setCalibration] = useState({
        leader: { status: 'calibrated', file: '.cache/calibration/so100_leader.json', lastCalibrated: '2026-02-10 14:30' },
        follower: { status: 'calibrated', file: '.cache/calibration/so100_follower.json', lastCalibrated: '2026-02-10 14:32' },
    })
    const [saving, setSaving] = useState(false)
    const [calibrating, setCalibrating] = useState(null)

    const toggleCamera = (camId) => {
        setCameras(prev => prev.map(c => c.id === camId ? { ...c, enabled: !c.enabled } : c))
    }

    const addCamera = () => {
        const newId = Math.max(...cameras.map(c => c.id)) + 1
        setCameras(prev => [...prev, { id: newId, name: `cam_${newId}`, type: 'USB', deviceId: newId * 2, width: 640, height: 480, fps: 30, enabled: true }])
    }

    const handleSaveConfig = async () => {
        setSaving(true)
        try {
            await api.robots.saveHWConfig(robot.id, {
                leader_port: armConfig.leaderPort,
                follower_port: armConfig.followerPort,
                baud_rate: armConfig.baudRate,
                motor_ids: armConfig.motorIds,
                cameras,
            })
        } catch (e) { console.error('Failed to save HW config:', e) }
        setSaving(false)
    }

    const handleCalibrate = async (role) => {
        setCalibrating(role)
        try {
            await api.robots.startCalibration(robot.id, role)
            const poll = setInterval(async () => {
                try {
                    const st = await api.robots.calibrationStatus(robot.id, role)
                    if (st.status === 'calibrated' || st.status === 'failed') {
                        clearInterval(poll)
                        setCalibration(prev => ({ ...prev, [role]: { ...prev[role], status: st.status, lastCalibrated: new Date().toISOString().slice(0, 16).replace('T', ' ') } }))
                        setCalibrating(null)
                    }
                } catch { clearInterval(poll); setCalibrating(null) }
            }, 2000)
        } catch (e) { console.error('Calibration failed:', e); setCalibrating(null) }
    }

    return (
        <div className="space-y-4">
            {/* 페이지 헤더 */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-xl font-bold text-white">로봇 설정 변경</h2>
                    <p className="text-gray-500 text-sm mt-0.5">
                        {robot?.name || '로봇'} 하드웨어 구성을 관리합니다
                    </p>
                </div>
            </div>

            {/* CalZero 안내 배너 */}
            <a href={CALZERO_URL} target="_blank" rel="noopener noreferrer"
                className="block rounded-xl border border-cyan-500/20 bg-gradient-to-r from-cyan-500/5 via-blue-500/5 to-violet-500/5 hover:border-cyan-500/40 transition-all group">
                <div className="px-5 py-4 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-400 via-blue-500 to-violet-600 flex items-center justify-center shrink-0 shadow-lg shadow-cyan-500/20">
                        <span className="text-white text-sm font-black tracking-tight">C0</span>
                    </div>
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                            <h3 className="text-white font-semibold text-sm group-hover:text-cyan-300 transition-colors">CalZero</h3>
                            <span className="text-[9px] px-1.5 py-0.5 bg-cyan-500/15 text-cyan-400 rounded-full font-medium">외부 서비스</span>
                        </div>
                        <p className="text-gray-400 text-xs leading-relaxed">
                            상세한 <span className="text-cyan-400 font-medium">Calibration 관리</span>를 위해서는 CalZero를 이용하세요.
                            모터 오프셋 조정, 관절별 영점 보정, 캘리브레이션 이력 등 상세한 분석이 가능합니다.
                        </p>
                    </div>
                    <div className="shrink-0">
                        <div className="w-8 h-8 rounded-lg bg-gray-800/80 border border-gray-700/50 flex items-center justify-center group-hover:border-cyan-500/30 group-hover:bg-cyan-500/10 transition-all">
                            <svg className="w-4 h-4 text-gray-500 group-hover:text-cyan-400 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                            </svg>
                        </div>
                    </div>
                </div>
            </a>

            {/* ─── 섹션 1: 기본 설정 ─── */}
            <div className="bg-gray-800 rounded-xl border border-gray-700/50 overflow-hidden">
                <div className="px-5 pt-4 pb-3 border-b border-gray-700/30">
                    <div className="flex items-center gap-2">
                        <div className="w-1 h-5 rounded-full bg-orange-400"></div>
                        <h3 className="text-white font-semibold">기본 설정</h3>
                    </div>
                    <p className="text-gray-500 text-xs mt-1 ml-3.5">모터 포트, Leader/Follower 구성 및 캘리브레이션 상태를 관리합니다</p>
                </div>

                <div className="p-5 space-y-5">
                    {/* Leader / Follower 구성 */}
                    <div>
                        <h4 className="text-gray-300 text-sm font-medium mb-3 flex items-center gap-2">
                            <span className="w-1 h-3.5 rounded-full bg-orange-400/60"></span>
                            Leader / Follower 구성
                        </h4>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-3">
                                <div>
                                    <label className="text-xs text-gray-400 mb-1 block font-medium">Leader 포트</label>
                                    <input type="text" value={armConfig.leaderPort}
                                        onChange={e => setArmConfig(prev => ({ ...prev, leaderPort: e.target.value }))}
                                        className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm font-mono focus:outline-none focus:border-orange-400" />
                                </div>
                                <div>
                                    <label className="text-xs text-gray-400 mb-1 block font-medium">Leader 모터 ID</label>
                                    <input type="text" value={armConfig.motorIds.leader.join(', ')} readOnly
                                        className="w-full px-3 py-2 bg-gray-900/50 border border-gray-700/50 rounded-lg text-gray-400 text-sm font-mono" />
                                </div>
                            </div>
                            <div className="space-y-3">
                                <div>
                                    <label className="text-xs text-gray-400 mb-1 block font-medium">Follower 포트</label>
                                    <input type="text" value={armConfig.followerPort}
                                        onChange={e => setArmConfig(prev => ({ ...prev, followerPort: e.target.value }))}
                                        className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm font-mono focus:outline-none focus:border-orange-400" />
                                </div>
                                <div>
                                    <label className="text-xs text-gray-400 mb-1 block font-medium">Follower 모터 ID</label>
                                    <input type="text" value={armConfig.motorIds.follower.join(', ')} readOnly
                                        className="w-full px-3 py-2 bg-gray-900/50 border border-gray-700/50 rounded-lg text-gray-400 text-sm font-mono" />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* 구분선 */}
                    <div className="border-t border-gray-700/30"></div>

                    {/* 캘리브레이션 상태 */}
                    <div>
                        <h4 className="text-gray-300 text-sm font-medium mb-3 flex items-center gap-2">
                            <span className="w-1 h-3.5 rounded-full bg-emerald-400/60"></span>
                            캘리브레이션 상태
                        </h4>
                        <div className="grid grid-cols-2 gap-3">
                            {Object.entries(calibration).map(([role, cal]) => (
                                <div key={role} className={`p-3.5 rounded-lg border ${cal.status === 'calibrated' ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-rose-500/30 bg-rose-500/5'
                                    }`}>
                                    <div className="flex items-center justify-between mb-1.5">
                                        <h5 className="text-white text-sm font-medium capitalize">{role} Arm</h5>
                                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${cal.status === 'calibrated' ? 'text-emerald-400 bg-emerald-500/20' : 'text-rose-400 bg-rose-500/20'
                                            }`}>
                                            {cal.status === 'calibrated' ? '✓ 완료' : '✗ 미완료'}
                                        </span>
                                    </div>
                                    <p className="text-gray-500 text-xs font-mono">{cal.file}</p>
                                    <p className="text-gray-600 text-[10px] mt-1">마지막 캘리브레이션: {cal.lastCalibrated}</p>
                                    <button onClick={() => handleCalibrate(role)} disabled={calibrating === role}
                                        className="mt-2.5 px-3 py-1.5 bg-gray-700/50 text-gray-300 rounded-lg text-xs hover:bg-gray-700 border border-gray-600/50 transition-all disabled:opacity-50">
                                        {calibrating === role ? '⏳ 캘리브레이션 중...' : '🔄 재캘리브레이션'}
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* ─── 섹션 2: 카메라 설정 ─── */}
            <div className="bg-gray-800 rounded-xl border border-gray-700/50 overflow-hidden">
                <div className="px-5 pt-4 pb-3 border-b border-gray-700/30 flex items-center justify-between">
                    <div>
                        <div className="flex items-center gap-2">
                            <div className="w-1 h-5 rounded-full bg-cyan-400"></div>
                            <h3 className="text-white font-semibold">카메라 설정</h3>
                        </div>
                        <p className="text-gray-500 text-xs mt-1 ml-3.5">데이터 수집에 사용할 카메라를 구성합니다</p>
                    </div>
                    <button onClick={addCamera}
                        className="px-3 py-1.5 bg-cyan-500/20 text-cyan-400 rounded-lg text-xs hover:bg-cyan-500/30 border border-cyan-500/30 transition-all">
                        + 카메라 추가
                    </button>
                </div>

                <div className="p-5 space-y-2">
                    {cameras.map(cam => (
                        <div key={cam.id} className={`p-3.5 rounded-lg border transition-all ${cam.enabled ? 'border-cyan-500/30 bg-cyan-500/5' : 'border-gray-700/30 bg-gray-900/30 opacity-60'
                            }`}>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <input type="checkbox" checked={cam.enabled} onChange={() => toggleCamera(cam.id)}
                                        className="w-4 h-4 rounded border-gray-600 bg-gray-700 text-cyan-500 focus:ring-cyan-500 focus:ring-offset-0" />
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-white text-sm font-medium font-mono">{cam.name}</span>
                                            <span className="text-[10px] text-gray-500 bg-gray-700 px-1.5 py-0.5 rounded">{cam.type}</span>
                                        </div>
                                        <p className="text-gray-500 text-xs">device: {cam.deviceId} | {cam.width}×{cam.height} @ {cam.fps}fps</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <select value={`${cam.width}x${cam.height}`}
                                        onChange={e => {
                                            const [w, h] = e.target.value.split('x').map(Number)
                                            setCameras(prev => prev.map(c => c.id === cam.id ? { ...c, width: w, height: h } : c))
                                        }}
                                        className="px-2 py-1 bg-gray-700 border border-gray-600 rounded text-gray-300 text-xs focus:outline-none focus:border-cyan-400">
                                        <option value="320x240">320×240</option>
                                        <option value="640x480">640×480</option>
                                        <option value="1280x720">1280×720</option>
                                    </select>
                                    <select value={cam.fps}
                                        onChange={e => setCameras(prev => prev.map(c => c.id === cam.id ? { ...c, fps: Number(e.target.value) } : c))}
                                        className="px-2 py-1 bg-gray-700 border border-gray-600 rounded text-gray-300 text-xs focus:outline-none focus:border-cyan-400">
                                        <option value={15}>15fps</option>
                                        <option value={30}>30fps</option>
                                        <option value={60}>60fps</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* ─── 로봇 설정 저장 ─── */}
            <div className="bg-gray-800 rounded-xl p-5 border border-gray-700/50 flex items-center justify-between">
                <div>
                    <p className="text-white text-sm font-medium">{robot?.name || '로봇'}</p>
                    <p className="text-gray-500 text-xs mt-0.5">카메라 {cameras.filter(c => c.enabled).length}대 활성 | 캘리브레이션 {Object.values(calibration).every(c => c.status === 'calibrated') ? '✓완료' : '⚠미완료'}</p>
                </div>
                <button onClick={handleSaveConfig} disabled={saving}
                    className="px-6 py-2.5 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600 transition-all text-sm disabled:opacity-50 flex items-center gap-2">
                    {saving && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>}
                    {saving ? '저장 중...' : '💾 로봇 설정 저장'}
                </button>
            </div>
        </div>
    )
}
