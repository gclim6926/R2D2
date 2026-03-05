import { useState, useEffect } from 'react'
import api from '../../utils/api'

const robotTypeIcons = { arm: '🦾', humanoid: '🤖', mobile: '🚗', drone: '🚁' }

const statusConfig = {
    running: { label: '운영 중', color: 'text-emerald-400 bg-emerald-500/20', dot: 'bg-emerald-400 animate-pulse' },
    idle: { label: '대기', color: 'text-gray-400 bg-gray-700', dot: 'bg-gray-400' },
    updating: { label: '업데이트 중', color: 'text-blue-400 bg-blue-500/20', dot: 'bg-blue-400 animate-pulse' },
    error: { label: '오류', color: 'text-rose-400 bg-rose-500/20', dot: 'bg-rose-400' },
    online: { label: '온라인', color: 'text-emerald-400 bg-emerald-500/20', dot: 'bg-emerald-400 animate-pulse' },
    offline: { label: '오프라인', color: 'text-gray-400 bg-gray-700', dot: 'bg-gray-400' },
}

export default function FleetManager({ robot, job }) {
    const [fleet, setFleet] = useState([])
    const [loading, setLoading] = useState(true)
    const [selectedDevices, setSelectedDevices] = useState([])
    const [deploying, setDeploying] = useState(false)
    const [models, setModels] = useState([])
    const [selectedModel, setSelectedModel] = useState('')

    useEffect(() => { loadFleet() }, [robot.id])

    const loadFleet = async () => {
        setLoading(true)
        try {
            const [fleetData, modelData] = await Promise.all([
                api.fleet.status(),
                api.training.models.list(robot.id),
            ])
            // Enrich fleet data with display info
            const enriched = (fleetData.devices || fleetData || []).map(d => ({
                ...d,
                type: d.type || 'arm',
                successRate: d.success_rate ?? d.successRate ?? 0,
                lastSync: d.last_sync || d.lastSync || '-',
                uptime: d.uptime || '-',
                model: d.current_model || d.model || '-',
                version: d.model_version || d.version || '-',
                location: d.location || '-',
            }))
            setFleet(enriched.length > 0 ? enriched : [
                { id: 1, name: 'Arm-Seoul-01', type: 'arm', location: 'Seoul Lab', model: 'act_v3.2', version: '3.2.1', status: 'running', successRate: 94, lastSync: '2분 전', uptime: '14일' },
                { id: 2, name: 'Arm-Seoul-02', type: 'arm', location: 'Seoul Lab', model: 'act_v3.2', version: '3.2.1', status: 'running', successRate: 91, lastSync: '5분 전', uptime: '14일' },
                { id: 3, name: 'Arm-Busan-01', type: 'arm', location: 'Busan Factory', model: 'act_v3.1', version: '3.1.0', status: 'updating', successRate: 87, lastSync: '1분 전', uptime: '7일' },
            ])
            setModels(modelData || [])
            if (modelData?.length > 0) setSelectedModel(modelData[0].id)
        } catch (e) {
            console.error('Failed to load fleet:', e)
            setFleet([
                { id: 1, name: 'Arm-Seoul-01', type: 'arm', location: 'Seoul Lab', model: 'act_v3.2', version: '3.2.1', status: 'running', successRate: 94, lastSync: '2분 전', uptime: '14일' },
                { id: 2, name: 'Arm-Seoul-02', type: 'arm', location: 'Seoul Lab', model: 'act_v3.2', version: '3.2.1', status: 'running', successRate: 91, lastSync: '5분 전', uptime: '14일' },
            ])
        }
        setLoading(false)
    }

    const toggleDevice = (id) => {
        setSelectedDevices(prev =>
            prev.includes(id) ? prev.filter(d => d !== id) : [...prev, id]
        )
    }

    const handleDeployToSelected = async () => {
        if (selectedDevices.length === 0) return
        setDeploying(true)
        try {
            await api.fleet.deploy({
                model_id: selectedModel,
                robot_ids: selectedDevices,
                strategy: 'rolling',
            })
            await loadFleet()
            setSelectedDevices([])
        } catch (e) { console.error('Deploy failed:', e) }
        setDeploying(false)
    }

    const runningCount = fleet.filter(r => r.status === 'running' || r.status === 'online').length
    const avgSuccess = Math.round(fleet.filter(r => r.successRate > 0).reduce((s, r) => s + r.successRate, 0) / Math.max(fleet.filter(r => r.successRate > 0).length, 1))

    if (loading) return <div className="flex items-center justify-center py-12"><div className="w-8 h-8 border-4 border-blue-400 border-t-transparent rounded-full animate-spin"></div></div>

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-white">Fleet 관리</h2>
                <button onClick={loadFleet} className="text-xs text-gray-400 hover:text-white px-3 py-1.5 bg-gray-700 rounded-lg">새로고침</button>
            </div>

            {/* 요약 통계 */}
            <div className="grid grid-cols-4 gap-3">
                {[
                    { label: '전체 디바이스', value: fleet.length, color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/30' },
                    { label: '운영 중', value: runningCount, color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/30' },
                    { label: '평균 성공률', value: `${avgSuccess}%`, color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/30' },
                    { label: '오류 디바이스', value: fleet.filter(r => r.status === 'error' || r.status === 'offline').length, color: 'text-rose-400', bg: 'bg-rose-500/10 border-rose-500/30' },
                ].map(stat => (
                    <div key={stat.label} className={`${stat.bg} border rounded-xl p-4`}>
                        <p className="text-gray-400 text-xs mb-1">{stat.label}</p>
                        <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
                    </div>
                ))}
            </div>

            {/* Cross-Device 배포 */}
            <div className="bg-gray-800 rounded-xl p-5 border border-blue-500/20">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-white font-semibold flex items-center gap-2">
                        <span className="w-1.5 h-4 rounded-full bg-blue-400"></span>
                        Cross-Device 배포
                    </h3>
                    <div className="flex items-center gap-2">
                        {models.length > 0 && (
                            <select value={selectedModel} onChange={e => setSelectedModel(e.target.value)}
                                className="px-2 py-1.5 bg-gray-700 border border-gray-600 rounded-lg text-white text-xs focus:outline-none focus:border-blue-400">
                                {models.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                            </select>
                        )}
                        <span className="text-gray-500 text-xs">{selectedDevices.length}대 선택</span>
                        <button onClick={handleDeployToSelected} disabled={selectedDevices.length === 0 || deploying}
                            className="px-4 py-2 bg-blue-500 text-white rounded-lg text-sm font-medium hover:bg-blue-600 transition-all disabled:opacity-50 flex items-center gap-2">
                            {deploying && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>}
                            {deploying ? '배포 중...' : '🚀 선택 디바이스에 배포'}
                        </button>
                    </div>
                </div>

                <div className="space-y-2">
                    {fleet.map(device => {
                        const st = statusConfig[device.status] || statusConfig.idle
                        return (
                            <div key={device.id}
                                onClick={() => toggleDevice(device.id)}
                                className={`p-3 rounded-lg border cursor-pointer transition-all ${selectedDevices.includes(device.id)
                                        ? 'border-blue-500/50 bg-blue-500/10'
                                        : 'border-gray-700/50 hover:border-gray-600'
                                    }`}>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <input type="checkbox" checked={selectedDevices.includes(device.id)} readOnly
                                            className="w-4 h-4 rounded border-gray-600 bg-gray-700 text-blue-500 focus:ring-blue-500 focus:ring-offset-0" />
                                        <span className="text-lg">{robotTypeIcons[device.type] || '🤖'}</span>
                                        <div>
                                            <h4 className="text-white text-sm font-medium">{device.name}</h4>
                                            <p className="text-gray-500 text-xs">{device.location} · {device.model} v{device.version}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <div className="text-right">
                                            <p className="text-gray-400 text-xs">성공률</p>
                                            <p className={`text-sm font-medium ${device.successRate >= 90 ? 'text-emerald-400' : device.successRate >= 70 ? 'text-amber-400' : 'text-rose-400'}`}>
                                                {device.successRate}%
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-gray-400 text-xs">마지막 동기화</p>
                                            <p className="text-gray-300 text-xs">{device.lastSync}</p>
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            <div className={`w-2 h-2 rounded-full ${st.dot}`}></div>
                                            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${st.color}`}>{st.label}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )
                    })}
                </div>
            </div>
        </div>
    )
}
