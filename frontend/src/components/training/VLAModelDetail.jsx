import { useState } from 'react'

const tabs = ['Overview', 'Architecture', 'Benchmark', 'Requirements']

export default function VLAModelDetail({ model, onClose }) {
    const [activeTab, setActiveTab] = useState('Overview')

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-gray-900 rounded-2xl border border-gray-700/50 w-full max-w-3xl max-h-[85vh] overflow-hidden shadow-2xl" onClick={e => e.stopPropagation()}>
                {/* Header */}
                <div className="flex items-center justify-between p-5 border-b border-gray-700/50">
                    <div>
                        <h2 className="text-lg font-bold text-white">{model.name}</h2>
                        <p className="text-gray-500 text-sm">{model.provider} · {model.params} · {model.license}</p>
                    </div>
                    <button onClick={onClose} className="p-2 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-white transition-colors">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex border-b border-gray-700/50">
                    {tabs.map(tab => (
                        <button key={tab} onClick={() => setActiveTab(tab)}
                            className={`px-5 py-3 text-sm font-medium transition-colors ${activeTab === tab ? 'text-amber-400 border-b-2 border-amber-400' : 'text-gray-500 hover:text-gray-300'}`}>
                            {tab}
                        </button>
                    ))}
                </div>

                {/* Content */}
                <div className="p-5 overflow-y-auto" style={{ maxHeight: 'calc(85vh - 140px)' }}>
                    {activeTab === 'Overview' && (
                        <div className="space-y-4">
                            <p className="text-gray-300 text-sm leading-relaxed">{model.desc}</p>
                            <div className="grid grid-cols-2 gap-3">
                                {[
                                    { label: 'Backbone', value: model.backbone, color: 'amber' },
                                    { label: 'Action Type', value: model.actionType, color: 'violet' },
                                    { label: 'Control Freq', value: model.controlHz, color: 'cyan' },
                                    { label: 'Latency', value: model.inferenceLatency, color: 'emerald' },
                                    { label: 'Data Format', value: model.dataFormat, color: 'indigo' },
                                    { label: 'Action Dim', value: model.actionDim, color: 'rose' },
                                ].map(item => (
                                    <div key={item.label} className="bg-gray-800 rounded-lg p-3 border border-gray-700/50">
                                        <p className="text-gray-500 text-xs mb-1">{item.label}</p>
                                        <p className={`text-${item.color}-400 text-sm font-medium`}>{item.value}</p>
                                    </div>
                                ))}
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {model.features.map(f => (
                                    <span key={f} className="text-xs px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">{f}</span>
                                ))}
                            </div>
                            <div className="flex gap-3 mt-4">
                                {model.paperUrl && (
                                    <a href={model.paperUrl} target="_blank" rel="noopener noreferrer"
                                        className="px-4 py-2 bg-gray-800 text-gray-300 rounded-lg text-sm hover:bg-gray-700 border border-gray-700 flex items-center gap-2">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
                                        Paper
                                    </a>
                                )}
                                {model.repoId && (
                                    <a href={`https://huggingface.co/${model.repoId}`} target="_blank" rel="noopener noreferrer"
                                        className="px-4 py-2 bg-gray-800 text-gray-300 rounded-lg text-sm hover:bg-gray-700 border border-gray-700 flex items-center gap-2">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" /></svg>
                                        HuggingFace
                                    </a>
                                )}
                            </div>
                        </div>
                    )}

                    {activeTab === 'Architecture' && (
                        <div className="space-y-4">
                            <div className="bg-gray-800 rounded-xl p-6 border border-gray-700/50">
                                <h4 className="text-white font-semibold mb-4 text-center">Model Pipeline</h4>
                                <div className="flex flex-col items-center gap-3">
                                    {/* Inputs */}
                                    <div className="flex gap-3 w-full justify-center">
                                        <div className="px-4 py-2 bg-cyan-500/10 border border-cyan-500/30 rounded-lg text-cyan-400 text-xs text-center">
                                            RGB Images<br /><span className="text-cyan-600">2-3 cameras</span>
                                        </div>
                                        <div className="px-4 py-2 bg-violet-500/10 border border-violet-500/30 rounded-lg text-violet-400 text-xs text-center">
                                            Language<br /><span className="text-violet-600">Text tokens</span>
                                        </div>
                                        <div className="px-4 py-2 bg-emerald-500/10 border border-emerald-500/30 rounded-lg text-emerald-400 text-xs text-center">
                                            Proprioception<br /><span className="text-emerald-600">Joint states</span>
                                        </div>
                                    </div>
                                    {/* Arrow */}
                                    <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" /></svg>
                                    {/* Backbone */}
                                    <div className="w-full max-w-md px-6 py-4 bg-amber-500/10 border border-amber-500/30 rounded-xl text-center">
                                        <p className="text-amber-400 font-semibold text-sm">Vision-Language Backbone</p>
                                        <p className="text-amber-600 text-xs mt-1">{model.backbone}</p>
                                        <p className="text-gray-500 text-[10px] mt-1">{model.params} parameters</p>
                                    </div>
                                    {/* Arrow */}
                                    <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" /></svg>
                                    {/* Action Head */}
                                    <div className="w-full max-w-md px-6 py-4 bg-rose-500/10 border border-rose-500/30 rounded-xl text-center">
                                        <p className="text-rose-400 font-semibold text-sm">Action Generation</p>
                                        <p className="text-rose-600 text-xs mt-1">{model.actionType}</p>
                                    </div>
                                    {/* Arrow */}
                                    <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" /></svg>
                                    {/* Output */}
                                    <div className="px-6 py-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-center">
                                        <p className="text-emerald-400 font-semibold text-sm">Robot Actions</p>
                                        <p className="text-emerald-600 text-xs mt-1">{model.actionDim}-DoF @ {model.controlHz}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'Benchmark' && (
                        <div className="space-y-4">
                            {model.benchmarks.simplerEnv !== null ? (
                                <>
                                    <div className="grid grid-cols-3 gap-3">
                                        {[
                                            { name: 'SimplerEnv', score: model.benchmarks.simplerEnv, desc: 'Visual Matching' },
                                            { name: 'VLABench', score: model.benchmarks.vlaBench, desc: 'Language-conditioned' },
                                            { name: 'OXE Eval', score: model.benchmarks.oxeEval, desc: 'Cross-embodiment' },
                                        ].map(b => (
                                            <div key={b.name} className="bg-gray-800 rounded-xl p-4 border border-gray-700/50 text-center">
                                                <p className="text-gray-500 text-xs mb-2">{b.name}</p>
                                                <p className={`text-2xl font-bold ${b.score >= 80 ? 'text-emerald-400' : b.score >= 60 ? 'text-amber-400' : 'text-rose-400'}`}>
                                                    {b.score}%
                                                </p>
                                                <p className="text-gray-600 text-[10px] mt-1">{b.desc}</p>
                                                {/* Progress bar */}
                                                <div className="w-full bg-gray-700 rounded-full h-1.5 mt-2">
                                                    <div className={`h-1.5 rounded-full ${b.score >= 80 ? 'bg-emerald-500' : b.score >= 60 ? 'bg-amber-500' : 'bg-rose-500'}`}
                                                        style={{ width: `${b.score}%` }}></div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="bg-gray-800 rounded-lg p-3 border border-gray-700/50">
                                        <p className="text-gray-500 text-xs">
                                            <span className="text-emerald-400">80%+</span> Excellent |
                                            <span className="text-amber-400 ml-2">60-79%</span> Good |
                                            <span className="text-rose-400 ml-2">&lt;60%</span> Needs improvement
                                        </p>
                                    </div>
                                </>
                            ) : (
                                <div className="bg-gray-800 rounded-xl p-8 text-center border border-gray-700/50">
                                    <p className="text-gray-500 text-sm">{model.name} benchmark data is not yet available.</p>
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'Requirements' && (
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-3">
                                <div className="bg-gray-800 rounded-xl p-4 border border-gray-700/50">
                                    <h4 className="text-gray-400 text-xs mb-2 uppercase tracking-wider">Inference</h4>
                                    <p className="text-white text-sm font-medium">{model.gpuInference}</p>
                                    <p className="text-gray-500 text-xs mt-1">Latency: {model.inferenceLatency}</p>
                                    <p className="text-gray-500 text-xs">Control: {model.controlHz}</p>
                                </div>
                                <div className="bg-gray-800 rounded-xl p-4 border border-gray-700/50">
                                    <h4 className="text-gray-400 text-xs mb-2 uppercase tracking-wider">Training (LoRA)</h4>
                                    <p className="text-white text-sm font-medium">{model.gpuTraining}</p>
                                    <p className="text-gray-500 text-xs mt-1">Data Format: {model.dataFormat}</p>
                                    <p className="text-gray-500 text-xs">Action Dim: {model.actionDim}-DoF</p>
                                </div>
                            </div>
                            <div className="bg-gray-800 rounded-xl p-4 border border-gray-700/50">
                                <h4 className="text-gray-400 text-xs mb-3 uppercase tracking-wider">Estimated Training Time (LoRA r=16)</h4>
                                <div className="grid grid-cols-3 gap-3 text-center">
                                    {[
                                        { gpu: 'A100 (80GB)', time: model.params === '7B' ? '10-15h' : model.params === '3B' || model.params === '3.3B' ? '5-8h' : '2-4h' },
                                        { gpu: 'RTX 4090 (24GB)', time: model.params === '7B' ? '20-30h' : model.params === '3B' || model.params === '3.3B' ? '10-15h' : '4-6h' },
                                        { gpu: 'RTX 3090 (24GB)', time: model.params === '7B' ? '30-40h' : model.params === '3B' || model.params === '3.3B' ? '15-20h' : '6-8h' },
                                    ].map(g => (
                                        <div key={g.gpu} className="p-2 bg-gray-900/50 rounded-lg">
                                            <p className="text-gray-400 text-xs">{g.gpu}</p>
                                            <p className="text-amber-400 text-sm font-medium mt-1">{g.time}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div className="bg-gray-800 rounded-xl p-4 border border-gray-700/50">
                                <h4 className="text-gray-400 text-xs mb-2 uppercase tracking-wider">HuggingFace Repository</h4>
                                <code className="text-cyan-400 text-sm bg-gray-900 px-3 py-1.5 rounded block">{model.repoId}</code>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
