import { useState, useEffect } from 'react'
import api from '../../utils/api'

const typeConfig = {
    failure: { label: '실패', color: 'text-rose-400 bg-rose-500/20', icon: '❌' },
    edge_case: { label: '엣지케이스', color: 'text-amber-400 bg-amber-500/20', icon: '⚠️' },
    success: { label: '성공', color: 'text-emerald-400 bg-emerald-500/20', icon: '✅' },
}

export default function FeedbackLoop({ robot, job }) {
    const [feedbackData, setFeedbackData] = useState([])
    const [loading, setLoading] = useState(true)
    const [config, setConfig] = useState({
        autoCollect: true,
        collectFailures: true,
        collectEdgeCases: true,
        collectSuccesses: false,
        autoLabelEnabled: true,
        autoSendThreshold: 50,
        targetPipeline: 'data-acquisition',
    })
    const [saving, setSaving] = useState(false)
    const [sending, setSending] = useState(false)

    useEffect(() => { loadFeedback() }, [robot.id])

    const loadFeedback = async () => {
        setLoading(true)
        try {
            const [entries, feedbackConfig] = await Promise.all([
                api.fleet.feedbackEntries(),
                api.fleet.feedbackConfig(),
            ])
            const enriched = (entries || []).map(e => ({
                ...e,
                source: e.source || e.robot_name || '-',
                task: e.task || '-',
                type: e.type || 'failure',
                failureType: e.failure_type || e.failureType || null,
                timestamp: e.timestamp || e.created_at || '-',
                episodes: e.episodes || 1,
                autoLabeled: e.auto_labeled ?? e.autoLabeled ?? true,
                sentToTraining: e.sent_to_training ?? e.sentToTraining ?? false,
            }))
            setFeedbackData(enriched.length > 0 ? enriched : [
                { id: 1, source: 'Arm-Seoul-01', task: 'pick_place', type: 'failure', failureType: 'grasp_slip', timestamp: '2026-02-12 10:23', episodes: 3, autoLabeled: true, sentToTraining: false },
                { id: 2, source: 'Arm-Busan-01', task: 'drawer_open', type: 'edge_case', failureType: 'stuck_motion', timestamp: '2026-02-12 09:15', episodes: 1, autoLabeled: true, sentToTraining: false },
                { id: 3, source: 'Arm-Seoul-02', task: 'pick_place', type: 'success', failureType: null, timestamp: '2026-02-12 08:30', episodes: 12, autoLabeled: true, sentToTraining: true },
            ])

            if (feedbackConfig) {
                setConfig(prev => ({
                    ...prev,
                    autoCollect: feedbackConfig.auto_collect ?? prev.autoCollect,
                    collectFailures: feedbackConfig.collect_failures ?? prev.collectFailures,
                    collectEdgeCases: feedbackConfig.collect_edge_cases ?? prev.collectEdgeCases,
                    collectSuccesses: feedbackConfig.collect_successes ?? prev.collectSuccesses,
                    autoSendThreshold: feedbackConfig.auto_send_threshold ?? prev.autoSendThreshold,
                }))
            }
        } catch (e) {
            console.error('Failed to load feedback:', e)
            setFeedbackData([
                { id: 1, source: 'Arm-Seoul-01', task: 'pick_place', type: 'failure', failureType: 'grasp_slip', timestamp: '2026-02-12 10:23', episodes: 3, autoLabeled: true, sentToTraining: false },
                { id: 2, source: 'Arm-Seoul-02', task: 'pick_place', type: 'success', failureType: null, timestamp: '2026-02-12 08:30', episodes: 12, autoLabeled: true, sentToTraining: true },
            ])
        }
        setLoading(false)
    }

    const handleSaveConfig = async () => {
        setSaving(true)
        try {
            await api.fleet.saveFeedbackConfig({
                robot_id: robot.id,
                auto_collect: config.autoCollect,
                collect_failures: config.collectFailures,
                collect_edge_cases: config.collectEdgeCases,
                collect_successes: config.collectSuccesses,
                auto_send_threshold: config.autoSendThreshold,
                target_pipeline: config.targetPipeline,
            })
        } catch (e) { console.error('Failed to save feedback config:', e) }
        setSaving(false)
    }

    const handleSendToTraining = async () => {
        setSending(true)
        try {
            const pendingIds = feedbackData.filter(d => !d.sentToTraining).map(d => d.id)
            await api.fleet.sendToTraining(pendingIds)
            await loadFeedback()
        } catch (e) { console.error('Failed to send to training:', e) }
        setSending(false)
    }

    const failureCount = feedbackData.filter(d => d.type === 'failure').length
    const edgeCaseCount = feedbackData.filter(d => d.type === 'edge_case').length
    const totalEpisodes = feedbackData.reduce((s, d) => s + (d.episodes || 0), 0)
    const pendingCount = feedbackData.filter(d => !d.sentToTraining).length

    if (loading) return <div className="flex items-center justify-center py-12"><div className="w-8 h-8 border-4 border-blue-400 border-t-transparent rounded-full animate-spin"></div></div>

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-white">Feedback Loop</h2>
                <button onClick={loadFeedback} className="text-xs text-gray-400 hover:text-white px-3 py-1.5 bg-gray-700 rounded-lg">새로고침</button>
            </div>

            {/* 설명 배너 */}
            <div className="bg-blue-500/5 border-l-4 border-l-blue-400 rounded-r-lg px-4 py-3">
                <p className="text-gray-400 text-sm leading-relaxed">
                    <span className="text-blue-400 font-medium">Feedback Loop</span>은 배포된 로봇의 실행 데이터를 자동 수집하여
                    <span className="text-blue-300"> 2단계(Data Acquisition)</span>로 재순환시키는 메커니즘입니다.
                    실패/엣지케이스를 우선 수집하여 모델 성능을 지속적으로 개선합니다.
                </p>
            </div>

            {/* 요약 통계 */}
            <div className="grid grid-cols-4 gap-3">
                {[
                    { label: '수집된 에피소드', value: totalEpisodes, color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/30' },
                    { label: '실패 데이터', value: failureCount, color: 'text-rose-400', bg: 'bg-rose-500/10 border-rose-500/30' },
                    { label: '엣지케이스', value: edgeCaseCount, color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/30' },
                    { label: '전송 대기', value: pendingCount, color: 'text-violet-400', bg: 'bg-violet-500/10 border-violet-500/30' },
                ].map(stat => (
                    <div key={stat.label} className={`${stat.bg} border rounded-xl p-4`}>
                        <p className="text-gray-400 text-xs mb-1">{stat.label}</p>
                        <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-2 gap-4">
                {/* 수집 설정 */}
                <div className="bg-gray-800 rounded-xl p-5 border border-blue-500/20">
                    <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                        <span className="w-1.5 h-4 rounded-full bg-blue-400"></span>
                        자동 수집 설정
                    </h3>
                    <div className="space-y-3">
                        <label className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-700/30 cursor-pointer">
                            <span className="text-gray-300 text-sm font-medium">자동 수집 활성화</span>
                            <input type="checkbox" checked={config.autoCollect}
                                onChange={e => setConfig(prev => ({ ...prev, autoCollect: e.target.checked }))}
                                className="w-4 h-4 rounded border-gray-600 bg-gray-700 text-blue-500" />
                        </label>
                        <div className={`space-y-2 pl-2 ${!config.autoCollect ? 'opacity-50 pointer-events-none' : ''}`}>
                            <label className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-700/30 cursor-pointer">
                                <span className="text-gray-300 text-sm">❌ 실패 데이터 수집</span>
                                <input type="checkbox" checked={config.collectFailures}
                                    onChange={e => setConfig(prev => ({ ...prev, collectFailures: e.target.checked }))}
                                    className="w-4 h-4 rounded border-gray-600 bg-gray-700 text-blue-500" />
                            </label>
                            <label className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-700/30 cursor-pointer">
                                <span className="text-gray-300 text-sm">⚠️ 엣지케이스 수집</span>
                                <input type="checkbox" checked={config.collectEdgeCases}
                                    onChange={e => setConfig(prev => ({ ...prev, collectEdgeCases: e.target.checked }))}
                                    className="w-4 h-4 rounded border-gray-600 bg-gray-700 text-blue-500" />
                            </label>
                            <label className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-700/30 cursor-pointer">
                                <span className="text-gray-300 text-sm">✅ 성공 데이터 수집</span>
                                <input type="checkbox" checked={config.collectSuccesses}
                                    onChange={e => setConfig(prev => ({ ...prev, collectSuccesses: e.target.checked }))}
                                    className="w-4 h-4 rounded border-gray-600 bg-gray-700 text-blue-500" />
                            </label>
                        </div>
                        <div className="pt-2 border-t border-gray-700">
                            <label className="text-sm text-gray-400 mb-1 block">자동 전송 임계값 (에피소드 수)</label>
                            <div className="flex items-center gap-3">
                                <input type="range" min="10" max="200" value={config.autoSendThreshold}
                                    onChange={e => setConfig(prev => ({ ...prev, autoSendThreshold: Number(e.target.value) }))}
                                    className="flex-1" />
                                <span className="text-blue-400 text-sm font-medium w-12 text-right">{config.autoSendThreshold}</span>
                            </div>
                            <p className="text-gray-600 text-xs mt-1">이 수 이상 쌓이면 자동으로 Data Acquisition으로 전송</p>
                        </div>
                        <button onClick={handleSaveConfig} disabled={saving}
                            className="w-full px-4 py-2.5 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 transition-all text-sm disabled:opacity-50 flex items-center justify-center gap-2">
                            {saving && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>}
                            {saving ? '저장 중...' : '설정 저장'}
                        </button>
                    </div>
                </div>

                {/* 피드백 데이터 목록 */}
                <div className="bg-gray-800 rounded-xl p-5 border border-gray-700/50">
                    <div className="flex items-center justify-between mb-3">
                        <h3 className="text-white font-semibold flex items-center gap-2">
                            <span className="w-1.5 h-4 rounded-full bg-violet-400"></span>
                            수집된 피드백 데이터
                        </h3>
                        <button onClick={handleSendToTraining} disabled={pendingCount === 0 || sending}
                            className="px-3 py-1.5 bg-violet-500/20 text-violet-400 rounded-lg text-xs hover:bg-violet-500/30 border border-violet-500/30 disabled:opacity-50 flex items-center gap-1">
                            {sending && <div className="w-3 h-3 border-2 border-violet-400 border-t-transparent rounded-full animate-spin"></div>}
                            {sending ? '전송 중...' : `📤 ${pendingCount}건 전송`}
                        </button>
                    </div>
                    <div className="space-y-2 max-h-[300px] overflow-y-auto">
                        {feedbackData.map(data => {
                            const tc = typeConfig[data.type] || typeConfig.failure
                            return (
                                <div key={data.id} className="p-2.5 rounded-lg bg-gray-900/50 border border-gray-700/30">
                                    <div className="flex items-center justify-between mb-1">
                                        <div className="flex items-center gap-2">
                                            <span>{tc.icon}</span>
                                            <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${tc.color}`}>{tc.label}</span>
                                            <span className="text-gray-300 text-xs">{data.source}</span>
                                        </div>
                                        <span className="text-gray-500 text-xs">{data.timestamp}</span>
                                    </div>
                                    <div className="flex items-center justify-between mt-1">
                                        <span className="text-gray-500 text-xs">
                                            {data.task} · {data.episodes} ep
                                            {data.failureType && <span className="text-rose-400/70"> · {data.failureType}</span>}
                                        </span>
                                        <span className={`text-[10px] ${data.sentToTraining ? 'text-emerald-400' : 'text-gray-600'}`}>
                                            {data.sentToTraining ? '✓ 전송됨' : '대기 중'}
                                        </span>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                </div>
            </div>
        </div>
    )
}
