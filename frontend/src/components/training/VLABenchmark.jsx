import { useState } from 'react'
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Legend, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts'

const models = [
    { id: 'pi05', name: 'π₀.5', params: '3.3B', provider: 'Physical Intelligence', simplerEnv: 87, vlaBench: 83, oxeEval: 89, speed: 50, efficiency: 45, edgeDeploy: 30 },
    { id: 'pi0', name: 'π₀', params: '3B', provider: 'Physical Intelligence', simplerEnv: 82, vlaBench: 78, oxeEval: 85, speed: 50, efficiency: 50, edgeDeploy: 35 },
    { id: 'openvla', name: 'OpenVLA', params: '7B', provider: 'Stanford / TRI', simplerEnv: 75, vlaBench: 72, oxeEval: 78, speed: 20, efficiency: 30, edgeDeploy: 20 },
    { id: 'octo', name: 'Octo', params: '93M', provider: 'UC Berkeley', simplerEnv: 68, vlaBench: 65, oxeEval: 70, speed: 60, efficiency: 85, edgeDeploy: 75 },
    { id: 'smolvla', name: 'SmolVLA', params: '450M', provider: 'HuggingFace', simplerEnv: 62, vlaBench: 58, oxeEval: 64, speed: 75, efficiency: 90, edgeDeploy: 95 },
]

const radarColors = ['#f59e0b', '#06b6d4', '#a78bfa', '#10b981', '#f43f5e']

export default function VLABenchmark({ robot, job }) {
    const [selectedModels, setSelectedModels] = useState(['pi05', 'openvla', 'smolvla'])
    const [chartType, setChartType] = useState('radar')

    const toggleModel = (id) => {
        setSelectedModels(prev =>
            prev.includes(id)
                ? prev.filter(m => m !== id)
                : prev.length < 4 ? [...prev, id] : prev
        )
    }

    const activeModels = models.filter(m => selectedModels.includes(m.id))

    const radarData = [
        { metric: 'SimplerEnv', fullMark: 100 },
        { metric: 'VLABench', fullMark: 100 },
        { metric: 'OXE Eval', fullMark: 100 },
        { metric: 'Speed', fullMark: 100 },
        { metric: 'Efficiency', fullMark: 100 },
        { metric: 'Edge Deploy', fullMark: 100 },
    ].map(d => {
        const entry = { ...d }
        activeModels.forEach(m => {
            const key = d.metric === 'SimplerEnv' ? 'simplerEnv' : d.metric === 'VLABench' ? 'vlaBench' : d.metric === 'OXE Eval' ? 'oxeEval' : d.metric === 'Speed' ? 'speed' : d.metric === 'Efficiency' ? 'efficiency' : 'edgeDeploy'
            entry[m.id] = m[key]
        })
        return entry
    })

    const barData = activeModels.map(m => ({
        name: m.name,
        SimplerEnv: m.simplerEnv,
        VLABench: m.vlaBench,
        OXEEval: m.oxeEval,
    }))

    return (
        <div className="space-y-4">
            <div className="flex items-center gap-3">
                <h2 className="text-xl font-bold text-white">VLA Benchmark</h2>
                <span className="text-xs font-medium px-2 py-1 rounded-full bg-amber-500/15 text-amber-400">Model Comparison</span>
            </div>

            <div className="bg-amber-500/5 border-l-4 border-l-amber-400 rounded-r-lg px-4 py-3">
                <p className="text-gray-400 text-sm leading-relaxed">
                    VLA Foundation Model\uc758 \uc131\ub2a5\uc744 <span className="text-amber-300">SimplerEnv, VLABench, Open X-Embodiment</span> \ubca4\uce58\ub9c8\ud06c \uae30\uc900\uc73c\ub85c \ube44\uad50\ud569\ub2c8\ub2e4.
                    \ucd5c\ub300 4\uac1c \ubaa8\ub378\uc744 \uc120\ud0dd\ud558\uc5ec \ube44\uad50\ud560 \uc218 \uc788\uc2b5\ub2c8\ub2e4.
                </p>
            </div>

            {/* \ubaa8\ub378 \uc120\ud0dd */}
            <div className="flex gap-2 flex-wrap">
                {models.map((m, idx) => (
                    <button key={m.id}
                        onClick={() => toggleModel(m.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${selectedModels.includes(m.id)
                            ? `bg-opacity-20 border-opacity-50 text-white`
                            : 'bg-gray-800 border-gray-700 text-gray-500 hover:text-gray-300'
                        }`}
                        style={selectedModels.includes(m.id) ? { backgroundColor: radarColors[idx] + '20', borderColor: radarColors[idx] + '80', color: radarColors[idx] } : {}}>
                        {m.name} ({m.params})
                    </button>
                ))}
                <div className="ml-auto flex gap-1">
                    <button onClick={() => setChartType('radar')}
                        className={`px-3 py-1.5 rounded text-xs ${chartType === 'radar' ? 'bg-amber-500/20 text-amber-400' : 'bg-gray-800 text-gray-500'}`}>
                        Radar
                    </button>
                    <button onClick={() => setChartType('bar')}
                        className={`px-3 py-1.5 rounded text-xs ${chartType === 'bar' ? 'bg-amber-500/20 text-amber-400' : 'bg-gray-800 text-gray-500'}`}>
                        Bar
                    </button>
                </div>
            </div>

            {/* \ucc28\ud2b8 */}
            <div className="bg-gray-800 rounded-xl p-5 border border-gray-700/50">
                <ResponsiveContainer width="100%" height={380}>
                    {chartType === 'radar' ? (
                        <RadarChart data={radarData}>
                            <PolarGrid stroke="#374151" />
                            <PolarAngleAxis dataKey="metric" tick={{ fill: '#9ca3af', fontSize: 11 }} />
                            <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#6b7280', fontSize: 10 }} />
                            {activeModels.map((m, idx) => (
                                <Radar key={m.id} name={m.name} dataKey={m.id}
                                    stroke={radarColors[models.findIndex(om => om.id === m.id)]}
                                    fill={radarColors[models.findIndex(om => om.id === m.id)]}
                                    fillOpacity={0.15} strokeWidth={2} />
                            ))}
                            <Legend wrapperStyle={{ color: '#9ca3af', fontSize: 12 }} />
                        </RadarChart>
                    ) : (
                        <BarChart data={barData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                            <XAxis dataKey="name" tick={{ fill: '#9ca3af', fontSize: 11 }} />
                            <YAxis domain={[0, 100]} tick={{ fill: '#6b7280', fontSize: 10 }} />
                            <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: 8 }} labelStyle={{ color: '#fff' }} />
                            <Bar dataKey="SimplerEnv" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                            <Bar dataKey="VLABench" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                            <Bar dataKey="OXEEval" fill="#a78bfa" radius={[4, 4, 0, 0]} />
                            <Legend wrapperStyle={{ color: '#9ca3af', fontSize: 12 }} />
                        </BarChart>
                    )}
                </ResponsiveContainer>
            </div>

            {/* \ube44\uad50 \ud14c\uc774\ube14 */}
            <div className="bg-gray-800 rounded-xl border border-gray-700/50 overflow-hidden">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="border-b border-gray-700/50">
                            <th className="text-left p-3 text-gray-400 font-medium">Model</th>
                            <th className="text-center p-3 text-gray-400 font-medium">Params</th>
                            <th className="text-center p-3 text-gray-400 font-medium">SimplerEnv</th>
                            <th className="text-center p-3 text-gray-400 font-medium">VLABench</th>
                            <th className="text-center p-3 text-gray-400 font-medium">OXE Eval</th>
                            <th className="text-center p-3 text-gray-400 font-medium">Control Hz</th>
                            <th className="text-center p-3 text-gray-400 font-medium">GPU (Inference)</th>
                            <th className="text-center p-3 text-gray-400 font-medium">\uac15\uc810</th>
                        </tr>
                    </thead>
                    <tbody>
                        {models.map(m => {
                            const avg = ((m.simplerEnv + m.vlaBench + m.oxeEval) / 3).toFixed(0)
                            const strength = m.edgeDeploy >= 75 ? 'Edge \ubc30\ud3ec' : avg >= 80 ? '\ucd5c\uace0 \uc131\ub2a5' : avg >= 70 ? '\uade0\ud615 \uc131\ub2a5' : '\uacbd\ub7c9/\ube60\ub978 \ud559\uc2b5'
                            return (
                                <tr key={m.id} className={`border-b border-gray-700/30 ${selectedModels.includes(m.id) ? 'bg-amber-500/5' : ''}`}>
                                    <td className="p-3 text-white font-medium">{m.name}</td>
                                    <td className="p-3 text-center text-gray-400">{m.params}</td>
                                    <td className="p-3 text-center"><span className={`font-medium ${m.simplerEnv >= 80 ? 'text-emerald-400' : m.simplerEnv >= 60 ? 'text-amber-400' : 'text-rose-400'}`}>{m.simplerEnv}%</span></td>
                                    <td className="p-3 text-center"><span className={`font-medium ${m.vlaBench >= 80 ? 'text-emerald-400' : m.vlaBench >= 60 ? 'text-amber-400' : 'text-rose-400'}`}>{m.vlaBench}%</span></td>
                                    <td className="p-3 text-center"><span className={`font-medium ${m.oxeEval >= 80 ? 'text-emerald-400' : m.oxeEval >= 60 ? 'text-amber-400' : 'text-rose-400'}`}>{m.oxeEval}%</span></td>
                                    <td className="p-3 text-center text-cyan-400">{m.id === 'pi0' || m.id === 'pi05' ? '50Hz' : m.id === 'openvla' ? '5Hz' : m.id === 'octo' ? '10Hz' : '15Hz+'}</td>
                                    <td className="p-3 text-center text-gray-400">{m.id === 'smolvla' ? '4GB' : m.id === 'octo' ? '8GB' : '16GB+'}</td>
                                    <td className="p-3 text-center"><span className="text-xs px-2 py-0.5 rounded-full bg-gray-700 text-gray-300">{strength}</span></td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
            </div>

            {/* \ucd94\ucc9c */}
            <div className="bg-gray-800 rounded-xl p-5 border border-amber-500/20">
                <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                    <span className="w-1.5 h-4 rounded-full bg-amber-400"></span>
                    \ubaa8\ub378 \uc120\ud0dd \uac00\uc774\ub4dc
                </h3>
                <div className="grid grid-cols-3 gap-3">
                    <div className="p-3 bg-emerald-500/5 border border-emerald-500/20 rounded-lg">
                        <p className="text-emerald-400 text-sm font-medium mb-1">\ucd5c\uace0 \uc131\ub2a5</p>
                        <p className="text-gray-400 text-xs">π₀.5 \u2014 \uc624\ud508\uc18c\uc2a4, \ucd5c\uc2e0 \ubca4\uce58\ub9c8\ud06c 1\uc704. \ucda9\ubd84\ud55c GPU \uc790\uc6d0\uc774 \uc788\uc744 \ub54c \ucd94\ucc9c.</p>
                    </div>
                    <div className="p-3 bg-amber-500/5 border border-amber-500/20 rounded-lg">
                        <p className="text-amber-400 text-sm font-medium mb-1">\uade0\ud615 \uc120\ud0dd</p>
                        <p className="text-gray-400 text-xs">OpenVLA \u2014 MIT \ub77c\uc774\uc120\uc2a4, FAST \ud1a0\ud06c\ub098\uc774\uc800\ub85c \uc18d\ub3c4 \uac1c\uc120 \uac00\ub2a5. \uc0c1\uc5c5\uc801 \uc0ac\uc6a9\uc5d0 \uc801\ud569.</p>
                    </div>
                    <div className="p-3 bg-cyan-500/5 border border-cyan-500/20 rounded-lg">
                        <p className="text-cyan-400 text-sm font-medium mb-1">Edge \ubc30\ud3ec</p>
                        <p className="text-gray-400 text-xs">SmolVLA \u2014 4GB GPU\uc5d0\uc11c \ucd94\ub860 \uac00\ub2a5. Jetson/Edge \ub514\ubc14\uc774\uc2a4\uc5d0 \ucd5c\uc801.</p>
                    </div>
                </div>
            </div>
        </div>
    )
}
