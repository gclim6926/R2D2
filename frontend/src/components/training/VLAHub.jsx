import { useState } from 'react'
import api from '../../utils/api'
import VLAModelDetail from './VLAModelDetail'

const baseModels = [
    {
        id: 'pi0', name: 'π₀ (Pi-Zero)', provider: 'Physical Intelligence',
        desc: '범용 로봇 Foundation Model. 언어 명령 기반 조작에 최적화된 VLA 모델.',
        params: '3B', license: 'Research',
        features: ['언어 명령 이해', '멀티태스크 제로샷', 'LoRA 파인튜닝 지원'],
        backbone: 'PaliGemma VLM (2.3B)', actionType: 'Flow Matching',
        controlHz: '50Hz', inferenceLatency: '~30ms',
        gpuInference: '16GB+', gpuTraining: '48GB+',
        repoId: 'physical-intelligence/pi0', paperUrl: 'https://arxiv.org/abs/2410.24164',
        dataFormat: 'LeRobot RLDS', actionDim: 7,
        benchmarks: { simplerEnv: 82, vlaBench: 78, oxeEval: 85 },
    },
    {
        id: 'pi05', name: 'π₀.5', provider: 'Physical Intelligence',
        desc: '개방형 환경 일반화에 특화된 차세대 VLA. 이종 태스크 동시 학습 지원.',
        params: '3.3B', license: 'Research (Open-source)',
        features: ['오픈소스 공개', 'Open-world 일반화', '이종 태스크 공동 학습', 'Mobile Manipulator'],
        backbone: 'PaliGemma + Action Expert (300M)', actionType: 'Flow Matching',
        controlHz: '50Hz', inferenceLatency: '~30ms',
        gpuInference: '16GB+', gpuTraining: '48GB+',
        repoId: 'physical-intelligence/pi0.5', paperUrl: 'https://arxiv.org/abs/2504.16054',
        dataFormat: 'LeRobot RLDS', actionDim: 7,
        benchmarks: { simplerEnv: 87, vlaBench: 83, oxeEval: 89 },
    },
    {
        id: 'openvla', name: 'OpenVLA', provider: 'Stanford / TRI',
        desc: 'Vision-Language-Action 오픈소스 모델. 970K 실세계 데이터로 학습.',
        params: '7B', license: 'MIT',
        features: ['오픈소스', '다중 카메라 입력', 'LoRA 파인튜닝 지원', 'FAST 토크나이저'],
        backbone: 'Llama 2 + SigLIP + DINOv2', actionType: 'Token Classification (Discrete)',
        controlHz: '5Hz', inferenceLatency: '~200ms',
        gpuInference: '16GB+', gpuTraining: '48GB (LoRA batch 12)',
        repoId: 'openvla/openvla-7b', paperUrl: 'https://openvla.github.io/',
        dataFormat: 'Open X-Embodiment', actionDim: 7,
        benchmarks: { simplerEnv: 75, vlaBench: 72, oxeEval: 78 },
    },
    {
        id: 'octo', name: 'Octo', provider: 'UC Berkeley',
        desc: '범용 조작 정책. 800K 에피소드로 사전학습된 경량 모델.',
        params: '93M', license: 'MIT',
        features: ['경량 모델', '교차 로봇 전이', '빠른 파인튜닝', 'Consumer GPU'],
        backbone: 'Transformer Encoder-Decoder', actionType: 'Diffusion Policy',
        controlHz: '10Hz', inferenceLatency: '~100ms',
        gpuInference: '8GB', gpuTraining: '16GB',
        repoId: 'octo-models/octo-base', paperUrl: 'https://octo-models.github.io/',
        dataFormat: 'Open X-Embodiment', actionDim: 7,
        benchmarks: { simplerEnv: 68, vlaBench: 65, oxeEval: 70 },
    },
    {
        id: 'smolvla', name: 'SmolVLA', provider: 'HuggingFace',
        desc: '초경량 VLA. 450M 파라미터로 대형 모델에 근접한 성능 달성.',
        params: '450M', license: 'Apache 2.0',
        features: ['초경량', 'Edge 배포 가능', '4GB GPU 추론', '빠른 학습'],
        backbone: 'Compact VLM', actionType: 'Flow Matching',
        controlHz: '15Hz+', inferenceLatency: '~60ms',
        gpuInference: '4GB', gpuTraining: '8GB',
        repoId: 'HuggingFaceTB/SmolVLA-base', paperUrl: 'https://huggingface.co/HuggingFaceTB/SmolVLA-base',
        dataFormat: 'LeRobot RLDS', actionDim: 7,
        benchmarks: { simplerEnv: 62, vlaBench: 58, oxeEval: 64 },
    },
    {
        id: 'groot-n1', name: 'GR00T N1', provider: 'NVIDIA',
        desc: '휴머노이드 전용 VLA. 상체 전체(팔·손·몸통) 실시간 제어.',
        params: 'N/A', license: 'NVIDIA License',
        features: ['휴머노이드 전용', '전신 제어', 'Jetson Thor 최적화', 'Isaac Sim 연동'],
        backbone: 'Custom Multi-modal Transformer', actionType: 'Humanoid Whole-body Control',
        controlHz: 'Real-time', inferenceLatency: 'Low-latency',
        gpuInference: 'Jetson Thor / A100', gpuTraining: 'Multi-GPU',
        repoId: 'nvidia/gr00t-n1', paperUrl: 'https://developer.nvidia.com/gr00t',
        dataFormat: 'NVIDIA Isaac', actionDim: '30+',
        benchmarks: { simplerEnv: null, vlaBench: null, oxeEval: null },
    },
]

export default function VLAHub({ robot, job }) {
    const [selectedModel, setSelectedModel] = useState('pi0')
    const [detailModel, setDetailModel] = useState(null)
    const [loraConfig, setLoraConfig] = useState({
        rank: 16,
        alpha: 32,
        dropout: 0.05,
        targetModules: ['q_proj', 'v_proj', 'k_proj', 'o_proj'],
        learningRate: 2e-4,
        epochs: 20,
        batchSize: 8,
        warmupRatio: 0.03,
    })
    const [inferenceConfig, setInferenceConfig] = useState({
        fastTokenizer: false,
        quantization: 'none',
        actionChunkSize: 50,
    })
    const [languagePrompts, setLanguagePrompts] = useState([
        'pick up the red cup and place it on the tray',
        'open the drawer and take out the bottle',
    ])
    const [newPrompt, setNewPrompt] = useState('')
    const [creating, setCreating] = useState(false)
    const [downloadingModel, setDownloadingModel] = useState(null)

    const currentModel = baseModels.find(m => m.id === selectedModel)

    const handleCreateExperiment = async () => {
        setCreating(true)
        try {
            await api.training.experiments.create({
                robot_id: robot.id,
                name: `vla_${selectedModel}_lora_${Date.now()}`,
                model_type: selectedModel,
                training_tier: 'intelligence',
                dataset_ids: [],
                gpu_type: 'A100',
                hyperparameters: {
                    method: 'lora',
                    lora_rank: loraConfig.rank,
                    lora_alpha: loraConfig.alpha,
                    lora_dropout: loraConfig.dropout,
                    target_modules: loraConfig.targetModules,
                    learning_rate: loraConfig.learningRate,
                    epochs: loraConfig.epochs,
                    batch_size: loraConfig.batchSize,
                    warmup_ratio: loraConfig.warmupRatio,
                    language_prompts: languagePrompts,
                    inference_optimization: {
                        fast_tokenizer: inferenceConfig.fastTokenizer,
                        quantization: inferenceConfig.quantization,
                        action_chunk_size: inferenceConfig.actionChunkSize,
                    },
                },
            })
            alert('VLA \ud30c\uc778\ud29c\ub2dd \uc2e4\ud5d8\uc774 \uc0dd\uc131\ub418\uc5c8\uc2b5\ub2c8\ub2e4.')
        } catch (e) {
            console.error(e)
            alert('\uc2e4\ud5d8 \uc0dd\uc131\uc5d0 \uc2e4\ud328\ud588\uc2b5\ub2c8\ub2e4.')
        }
        setCreating(false)
    }

    const handleDownloadModel = async (modelId) => {
        setDownloadingModel(modelId)
        try {
            await api.vlaHub.download({ model_id: modelId, version: 'latest' })
            alert(`${modelId} \ubaa8\ub378 \ub2e4\uc6b4\ub85c\ub4dc\uac00 \uc2dc\uc791\ub418\uc5c8\uc2b5\ub2c8\ub2e4.`)
        } catch (e) {
            console.error(e)
        }
        setDownloadingModel(null)
    }

    const showFastTokenizer = selectedModel === 'openvla'
    const showActionChunk = ['pi0', 'pi05', 'smolvla'].includes(selectedModel)

    return (
        <div className="space-y-4">
            <div className="flex items-center gap-3">
                <h2 className="text-xl font-bold text-white">VLA Hub</h2>
                <span className="text-xs font-medium px-2 py-1 rounded-full bg-amber-500/15 text-amber-400">Intelligence Tier</span>
                <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-amber-500/10 text-amber-500/70 border border-amber-500/20">
                    {baseModels.length} Models
                </span>
            </div>

            {/* \uc124\uba85 \ubc30\ub108 */}
            <div className="bg-amber-500/5 border-l-4 border-l-amber-400 rounded-r-lg px-4 py-3">
                <p className="text-gray-400 text-sm leading-relaxed">
                    <span className="text-amber-400 font-medium">Intelligence Tier</span>\ub294 \uc0ac\uc804\ud559\uc2b5\ub41c \ub300\uaddc\ubaa8 VLA(Vision-Language-Action) \ubaa8\ub378\uc744
                    <span className="text-amber-300"> \uc18c\ub7c9\uc758 \ub370\uc774\ud130</span>\uc640 <span className="text-amber-300">\uc5b8\uc5b4 \uba85\ub839</span>\uc73c\ub85c \ud30c\uc778\ud29c\ub2dd\ud558\ub294 \ubc29\uc2dd\uc785\ub2c8\ub2e4.
                    LoRA\ub97c \uc0ac\uc6a9\ud558\uc5ec \ud6a8\uc728\uc801\uc73c\ub85c \ud2b9\uc815 \ud0dc\uc2a4\ud06c\uc5d0 \uc801\uc751\uc2dc\ud0b5\ub2c8\ub2e4.
                </p>
            </div>

            {/* Base Model \uc120\ud0dd */}
            <div className="bg-gray-800 rounded-xl p-5 border border-gray-700/50">
                <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                    <span className="w-1.5 h-4 rounded-full bg-amber-400"></span>
                    Base Model \uc120\ud0dd
                    <span className="text-gray-500 text-xs ml-auto">\uce74\ub4dc \ud074\ub9ad \uc2dc \uc0c1\uc138 \uc815\ubcf4 \ubcf4\uae30</span>
                </h3>
                <div className="grid grid-cols-3 gap-3">
                    {baseModels.map(model => (
                        <div key={model.id} className="relative">
                            <button
                                onClick={() => setSelectedModel(model.id)}
                                className={`w-full p-4 rounded-xl border text-left transition-all ${selectedModel === model.id
                                        ? 'border-amber-500/50 bg-amber-500/10 ring-1 ring-amber-500/30'
                                        : 'border-gray-700/50 hover:border-gray-600'
                                    }`}>
                                <div className="flex items-center justify-between mb-2">
                                    <h4 className={`text-sm font-semibold ${selectedModel === model.id ? 'text-amber-400' : 'text-white'}`}>{model.name}</h4>
                                    <span className="text-[10px] text-gray-500 bg-gray-700 px-1.5 py-0.5 rounded">{model.params}</span>
                                </div>
                                <p className="text-gray-500 text-xs mb-2 line-clamp-2">{model.desc}</p>

                                {/* \uc2a4\ud399 \ubc30\uc9c0 */}
                                <div className="flex items-center gap-2 mb-2 text-[10px]">
                                    <span className="text-cyan-400 bg-cyan-500/10 px-1.5 py-0.5 rounded">{model.controlHz}</span>
                                    <span className="text-violet-400 bg-violet-500/10 px-1.5 py-0.5 rounded">{model.actionType.split(' ')[0]}</span>
                                    <span className="text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded">{model.gpuInference}</span>
                                </div>

                                <div className="flex flex-wrap gap-1">
                                    {model.features.slice(0, 3).map(f => (
                                        <span key={f} className="text-[10px] px-1.5 py-0.5 rounded bg-gray-700/50 text-gray-400">{f}</span>
                                    ))}
                                </div>
                                <p className="text-gray-600 text-[10px] mt-2">{model.provider} · {model.license}</p>
                            </button>

                            {/* \uc0c1\uc138/\ub2e4\uc6b4\ub85c\ub4dc \ubc84\ud2bc */}
                            <div className="absolute top-2 right-2 flex gap-1">
                                <button
                                    onClick={(e) => { e.stopPropagation(); setDetailModel(model) }}
                                    className="p-1 rounded bg-gray-700/80 hover:bg-gray-600 text-gray-400 hover:text-white transition-colors"
                                    title="\uc0c1\uc138 \uc815\ubcf4">
                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </button>
                                <button
                                    onClick={(e) => { e.stopPropagation(); handleDownloadModel(model.id) }}
                                    disabled={downloadingModel === model.id}
                                    className="p-1 rounded bg-gray-700/80 hover:bg-amber-500/30 text-gray-400 hover:text-amber-400 transition-colors disabled:opacity-50"
                                    title="\ubaa8\ub378 \ub2e4\uc6b4\ub85c\ub4dc">
                                    {downloadingModel === model.id ? (
                                        <div className="w-3.5 h-3.5 border-2 border-amber-400 border-t-transparent rounded-full animate-spin"></div>
                                    ) : (
                                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                        </svg>
                                    )}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                {/* LoRA \uc124\uc815 */}
                <div className="bg-gray-800 rounded-xl p-5 border border-amber-500/20">
                    <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                        <span className="w-1.5 h-4 rounded-full bg-amber-400"></span>
                        LoRA \ud30c\uc778\ud29c\ub2dd \uc124\uc815
                    </h3>
                    <div className="space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="text-sm text-gray-400 mb-1 block">LoRA Rank</label>
                                <select value={loraConfig.rank} onChange={e => setLoraConfig(prev => ({ ...prev, rank: Number(e.target.value) }))}
                                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-amber-400">
                                    <option value={4}>4 (\ucd5c\uc18c)</option>
                                    <option value={8}>8</option>
                                    <option value={16}>16 (\uad8c\uc7a5)</option>
                                    <option value={32}>32</option>
                                    <option value={64}>64 (\uace0\uc815\ubc00)</option>
                                </select>
                            </div>
                            <div>
                                <label className="text-sm text-gray-400 mb-1 block">LoRA Alpha</label>
                                <input type="number" value={loraConfig.alpha}
                                    onChange={e => setLoraConfig(prev => ({ ...prev, alpha: Number(e.target.value) }))}
                                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-amber-400" />
                            </div>
                        </div>
                        <div className="grid grid-cols-3 gap-3">
                            <div>
                                <label className="text-sm text-gray-400 mb-1 block">Learning Rate</label>
                                <input type="number" step="0.0001" value={loraConfig.learningRate}
                                    onChange={e => setLoraConfig(prev => ({ ...prev, learningRate: Number(e.target.value) }))}
                                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-amber-400" />
                            </div>
                            <div>
                                <label className="text-sm text-gray-400 mb-1 block">Epochs</label>
                                <input type="number" value={loraConfig.epochs}
                                    onChange={e => setLoraConfig(prev => ({ ...prev, epochs: Number(e.target.value) }))}
                                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-amber-400" />
                            </div>
                            <div>
                                <label className="text-sm text-gray-400 mb-1 block">Batch Size</label>
                                <input type="number" value={loraConfig.batchSize}
                                    onChange={e => setLoraConfig(prev => ({ ...prev, batchSize: Number(e.target.value) }))}
                                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-amber-400" />
                            </div>
                        </div>
                        <div>
                            <label className="text-sm text-gray-400 mb-1 block">Dropout</label>
                            <div className="flex items-center gap-3">
                                <input type="range" min="0" max="0.5" step="0.01" value={loraConfig.dropout}
                                    onChange={e => setLoraConfig(prev => ({ ...prev, dropout: Number(e.target.value) }))}
                                    className="flex-1" />
                                <span className="text-amber-400 text-sm w-10 text-right">{loraConfig.dropout}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* \uc5b8\uc5b4 \uba85\ub839 */}
                <div className="bg-gray-800 rounded-xl p-5 border border-gray-700/50">
                    <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                        <span className="w-1.5 h-4 rounded-full bg-violet-400"></span>
                        \uc5b8\uc5b4 \uba85\ub839 (Language Instructions)
                    </h3>
                    <div className="space-y-2 mb-3">
                        {languagePrompts.map((prompt, idx) => (
                            <div key={idx} className="flex items-center gap-2 p-2 bg-gray-900/50 rounded-lg">
                                <span className="text-gray-600 text-xs">#{idx + 1}</span>
                                <span className="text-gray-300 text-sm flex-1">{prompt}</span>
                                <button onClick={() => setLanguagePrompts(prev => prev.filter((_, i) => i !== idx))}
                                    className="text-gray-600 hover:text-rose-400 transition-colors">
                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>
                        ))}
                    </div>
                    <div className="flex gap-2">
                        <input type="text" value={newPrompt} onChange={e => setNewPrompt(e.target.value)}
                            placeholder="\uc0c8 \uc5b8\uc5b4 \uba85\ub839 \uc785\ub825..."
                            onKeyDown={e => { if (e.key === 'Enter' && newPrompt.trim()) { setLanguagePrompts(prev => [...prev, newPrompt.trim()]); setNewPrompt('') } }}
                            className="flex-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-violet-400" />
                        <button onClick={() => { if (newPrompt.trim()) { setLanguagePrompts(prev => [...prev, newPrompt.trim()]); setNewPrompt('') } }}
                            className="px-3 py-2 bg-violet-500/20 text-violet-400 rounded-lg text-sm hover:bg-violet-500/30 border border-violet-500/30">\ucd94\uac00</button>
                    </div>
                    <p className="text-gray-600 text-xs mt-2">VLA \ubaa8\ub378\uc740 \uc790\uc5f0\uc5b4 \uba85\ub839\uc744 \ud1b5\ud574 \uc791\uc5c5\uc744 \uc774\ud574\ud569\ub2c8\ub2e4.</p>
                </div>
            </div>

            {/* \ucd94\ub860 \ucd5c\uc801\ud654 \uc124\uc815 */}
            <div className="bg-gray-800 rounded-xl p-5 border border-cyan-500/20">
                <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                    <span className="w-1.5 h-4 rounded-full bg-cyan-400"></span>
                    \ucd94\ub860 \ucd5c\uc801\ud654 (Inference Optimization)
                </h3>
                <div className="grid grid-cols-3 gap-4">
                    {/* FAST Tokenizer */}
                    <div className={`p-3 rounded-lg border ${showFastTokenizer ? 'border-cyan-500/30 bg-cyan-500/5' : 'border-gray-700/50 bg-gray-900/30'}`}>
                        <div className="flex items-center justify-between mb-2">
                            <label className="text-sm text-gray-300 font-medium">FAST Tokenizer</label>
                            <button
                                onClick={() => setInferenceConfig(prev => ({ ...prev, fastTokenizer: !prev.fastTokenizer }))}
                                disabled={!showFastTokenizer}
                                className={`w-10 h-5 rounded-full transition-all relative ${inferenceConfig.fastTokenizer && showFastTokenizer ? 'bg-cyan-500' : 'bg-gray-600'} ${!showFastTokenizer ? 'opacity-40' : ''}`}>
                                <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform ${inferenceConfig.fastTokenizer && showFastTokenizer ? 'translate-x-5' : 'translate-x-0.5'}`}></span>
                            </button>
                        </div>
                        <p className="text-[10px] text-gray-500">
                            {showFastTokenizer
                                ? 'OpenVLA\uc804\uc6a9 FAST \ud1a0\ud06c\ub098\uc774\uc800\ub85c 15x \ucd94\ub860 \uc18d\ub3c4 \ud5a5\uc0c1'
                                : `${currentModel?.name || ''}\uc5d0\uc11c\ub294 \uc0ac\uc6a9 \ubd88\uac00 (OpenVLA\uc804\uc6a9)`
                            }
                        </p>
                    </div>

                    {/* Quantization */}
                    <div className="p-3 rounded-lg border border-gray-700/50 bg-gray-900/30">
                        <label className="text-sm text-gray-300 font-medium mb-2 block">Quantization</label>
                        <select value={inferenceConfig.quantization}
                            onChange={e => setInferenceConfig(prev => ({ ...prev, quantization: e.target.value }))}
                            className="w-full px-2 py-1.5 bg-gray-700 border border-gray-600 rounded text-white text-xs focus:outline-none focus:border-cyan-400">
                            <option value="none">None (Full Precision)</option>
                            <option value="int8">INT8 (2x \uc18d\ub3c4)</option>
                            <option value="nvfp4">NVFP4 (4x \uc18d\ub3c4, Jetson)</option>
                        </select>
                        <p className="text-[10px] text-gray-500 mt-1">\ub0ae\uc740 \uc815\ubc00\ub3c4 = \ube60\ub978 \ucd94\ub860 + \ub0ae\uc740 GPU \uba54\ubaa8\ub9ac</p>
                    </div>

                    {/* Action Chunking */}
                    <div className={`p-3 rounded-lg border ${showActionChunk ? 'border-cyan-500/30 bg-cyan-500/5' : 'border-gray-700/50 bg-gray-900/30'}`}>
                        <label className="text-sm text-gray-300 font-medium mb-2 block">Action Chunk Size</label>
                        <input type="number" value={inferenceConfig.actionChunkSize}
                            onChange={e => setInferenceConfig(prev => ({ ...prev, actionChunkSize: Number(e.target.value) }))}
                            disabled={!showActionChunk}
                            min={1} max={100}
                            className="w-full px-2 py-1.5 bg-gray-700 border border-gray-600 rounded text-white text-xs focus:outline-none focus:border-cyan-400 disabled:opacity-40" />
                        <p className="text-[10px] text-gray-500 mt-1">
                            {showActionChunk
                                ? `Flow Matching \ubaa8\ub378: ${inferenceConfig.actionChunkSize} timestep \ub2e8\uc704 \uc608\uce21`
                                : '\uc774 \ubaa8\ub378\uc5d0\uc11c\ub294 \uc0ac\uc6a9 \ubd88\uac00'
                            }
                        </p>
                    </div>
                </div>
            </div>

            {/* \uc2e4\ud5d8 \uc0dd\uc131 */}
            <div className="bg-gray-800 rounded-xl p-5 border border-gray-700/50 flex items-center justify-between">
                <div>
                    <p className="text-white text-sm font-medium">{currentModel?.name} + LoRA(r={loraConfig.rank})</p>
                    <p className="text-gray-500 text-xs mt-0.5">
                        \ub300\uc0c1 Job: <span className="text-amber-400">{job?.name || '\ubbf8\uc120\ud0dd'}</span> | GPU: {currentModel?.gpuTraining}
                        {inferenceConfig.fastTokenizer && showFastTokenizer && ' | FAST \ud1a0\ud06c\ub098\uc774\uc800'}
                        {inferenceConfig.quantization !== 'none' && ` | ${inferenceConfig.quantization.toUpperCase()}`}
                    </p>
                </div>
                <button onClick={handleCreateExperiment} disabled={creating}
                    className="px-6 py-2.5 bg-amber-500 text-white rounded-lg font-medium hover:bg-amber-600 transition-all text-sm disabled:opacity-50">
                    {creating ? '\uc0dd\uc131 \uc911...' : '\ud83e\udde0 \ud30c\uc778\ud29c\ub2dd \uc2e4\ud5d8 \uc0dd\uc131'}
                </button>
            </div>

            {/* \ubaa8\ub378 \uc0c1\uc138 \ubaa8\ub2ec */}
            {detailModel && (
                <VLAModelDetail model={detailModel} onClose={() => setDetailModel(null)} />
            )}
        </div>
    )
}
