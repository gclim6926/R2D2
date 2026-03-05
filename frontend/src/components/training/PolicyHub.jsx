import { useState } from 'react'
import api from '../../utils/api'

const policyModels = [
    {
        id: 'act', name: 'ACT', fullName: 'Action Chunking Transformer',
        desc: 'CVAE + Transformer 기반. 동작 묶음(Action Chunk) 예측으로 temporal consistency 확보.',
        bestFor: '정밀 조작, 접촉 기반 태스크',
        dataReq: '50~200 에피소드',
        features: ['Action Chunking', 'Temporal Ensemble', 'CVAE 잠재 공간'],
    },
    {
        id: 'diffusion_policy', name: 'Diffusion Policy', fullName: 'Diffusion Policy',
        desc: '확산 모델 기반 정책. 다중 모드(multimodal) 동작 분포를 자연스럽게 모델링.',
        bestFor: '복잡한 동작 분포, 비정형 태스크',
        dataReq: '100~500 에피소드',
        features: ['Multimodal 분포', 'DDPM/DDIM', '1D/2D Diffusion'],
    },
    {
        id: 'dp3', name: 'DP3', fullName: '3D Diffusion Policy',
        desc: 'Point Cloud 기반 3D Diffusion Policy. 3D 공간에서 동작을 생성.',
        bestFor: '3D 인식이 중요한 태스크',
        dataReq: '100~300 에피소드',
        features: ['Point Cloud 입력', '3D 공간 추론', 'Depth 활용'],
    },
]

export default function PolicyHub({ robot, job }) {
    const [selectedModel, setSelectedModel] = useState('act')
    const [config, setConfig] = useState({
        epochs: 2000,
        batchSize: 64,
        learningRate: 1e-4,
        weightDecay: 1e-4,
        gpuType: 'A100',
        distributedTraining: false,
        numGpus: 1,
        // ACT specific
        chunkSize: 100,
        kl_weight: 10,
        hidden_dim: 512,
        dim_feedforward: 3200,
        // Diffusion specific
        diffusion_steps: 100,
        noise_scheduler: 'ddpm',
        prediction_type: 'epsilon',
    })
    const [creating, setCreating] = useState(false)

    const currentModel = policyModels.find(m => m.id === selectedModel)

    const handleCreateExperiment = async () => {
        setCreating(true)
        try {
            await api.training.experiments.create({
                robot_id: robot.id,
                name: `policy_${selectedModel}_${Date.now()}`,
                model_type: selectedModel,
                training_tier: 'skill',
                dataset_ids: [],
                gpu_type: config.gpuType,
                hyperparameters: {
                    method: 'full_training',
                    epochs: config.epochs,
                    batch_size: config.batchSize,
                    learning_rate: config.learningRate,
                    weight_decay: config.weightDecay,
                    distributed: config.distributedTraining,
                    num_gpus: config.numGpus,
                    ...(selectedModel === 'act' ? {
                        chunk_size: config.chunkSize,
                        kl_weight: config.kl_weight,
                        hidden_dim: config.hidden_dim,
                        dim_feedforward: config.dim_feedforward,
                    } : {}),
                    ...(selectedModel === 'diffusion_policy' || selectedModel === 'dp3' ? {
                        diffusion_steps: config.diffusion_steps,
                        noise_scheduler: config.noise_scheduler,
                        prediction_type: config.prediction_type,
                    } : {}),
                },
            })
            alert('Policy 학습 실험이 생성되었습니다.')
        } catch (e) {
            console.error(e)
            alert('실험 생성에 실패했습니다.')
        }
        setCreating(false)
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center gap-3">
                <h2 className="text-xl font-bold text-white">Policy Hub</h2>
                <span className="text-xs font-medium px-2 py-1 rounded-full bg-emerald-500/15 text-emerald-400">Skill Tier</span>
            </div>

            {/* 설명 배너 */}
            <div className="bg-emerald-500/5 border-l-4 border-l-emerald-400 rounded-r-lg px-4 py-3">
                <p className="text-gray-400 text-sm leading-relaxed">
                    <span className="text-emerald-400 font-medium">Skill Tier</span>는 정교한 텔레오퍼레이션 데이터를 사용하여
                    <span className="text-emerald-300"> 처음부터(scratch) 학습</span>하는 방식입니다.
                    데이터가 많을수록 고품질의 정밀 동작 정책을 학습할 수 있습니다.
                </p>
            </div>

            {/* Policy Model 선택 */}
            <div className="bg-gray-800 rounded-xl p-5 border border-gray-700/50">
                <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                    <span className="w-1.5 h-4 rounded-full bg-emerald-400"></span>
                    Policy Model 선택
                </h3>
                <div className="grid grid-cols-3 gap-3">
                    {policyModels.map(model => (
                        <button key={model.id}
                            onClick={() => setSelectedModel(model.id)}
                            className={`p-4 rounded-xl border text-left transition-all ${selectedModel === model.id
                                    ? 'border-emerald-500/50 bg-emerald-500/10 ring-1 ring-emerald-500/30'
                                    : 'border-gray-700/50 hover:border-gray-600'
                                }`}>
                            <div className="flex items-center justify-between mb-2">
                                <h4 className={`text-sm font-semibold ${selectedModel === model.id ? 'text-emerald-400' : 'text-white'}`}>{model.name}</h4>
                            </div>
                            <p className="text-gray-500 text-xs mb-2">{model.desc}</p>
                            <div className="space-y-1 text-xs">
                                <p className="text-gray-600">🎯 <span className="text-gray-400">{model.bestFor}</span></p>
                                <p className="text-gray-600">📊 <span className="text-gray-400">{model.dataReq}</span></p>
                            </div>
                            <div className="flex flex-wrap gap-1 mt-2">
                                {model.features.map(f => (
                                    <span key={f} className="text-[10px] px-1.5 py-0.5 rounded bg-gray-700/50 text-gray-400">{f}</span>
                                ))}
                            </div>
                        </button>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                {/* 기본 학습 설정 */}
                <div className="bg-gray-800 rounded-xl p-5 border border-emerald-500/20">
                    <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                        <span className="w-1.5 h-4 rounded-full bg-emerald-400"></span>
                        학습 설정 (Full Training)
                    </h3>
                    <div className="space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="text-sm text-gray-400 mb-1 block">Epochs</label>
                                <input type="number" value={config.epochs}
                                    onChange={e => setConfig(prev => ({ ...prev, epochs: Number(e.target.value) }))}
                                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-emerald-400" />
                            </div>
                            <div>
                                <label className="text-sm text-gray-400 mb-1 block">Batch Size</label>
                                <input type="number" value={config.batchSize}
                                    onChange={e => setConfig(prev => ({ ...prev, batchSize: Number(e.target.value) }))}
                                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-emerald-400" />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="text-sm text-gray-400 mb-1 block">Learning Rate</label>
                                <input type="number" step="0.00001" value={config.learningRate}
                                    onChange={e => setConfig(prev => ({ ...prev, learningRate: Number(e.target.value) }))}
                                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-emerald-400" />
                            </div>
                            <div>
                                <label className="text-sm text-gray-400 mb-1 block">Weight Decay</label>
                                <input type="number" step="0.00001" value={config.weightDecay}
                                    onChange={e => setConfig(prev => ({ ...prev, weightDecay: Number(e.target.value) }))}
                                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-emerald-400" />
                            </div>
                        </div>
                        <div>
                            <label className="text-sm text-gray-400 mb-1 block">GPU</label>
                            <select value={config.gpuType} onChange={e => setConfig(prev => ({ ...prev, gpuType: e.target.value }))}
                                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-emerald-400">
                                <option value="A100">A100 (80GB)</option>
                                <option value="H100">H100 (80GB)</option>
                                <option value="V100">V100 (32GB)</option>
                                <option value="RTX4090">RTX 4090 (24GB)</option>
                            </select>
                        </div>
                        <label className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-700/30 cursor-pointer">
                            <span className="text-gray-300 text-sm">분산 학습 (Multi-GPU)</span>
                            <input type="checkbox" checked={config.distributedTraining}
                                onChange={e => setConfig(prev => ({ ...prev, distributedTraining: e.target.checked }))}
                                className="w-4 h-4 rounded border-gray-600 bg-gray-700 text-emerald-500 focus:ring-emerald-500 focus:ring-offset-0" />
                        </label>
                    </div>
                </div>

                {/* 모델별 상세 설정 */}
                <div className="bg-gray-800 rounded-xl p-5 border border-gray-700/50">
                    <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                        <span className="w-1.5 h-4 rounded-full bg-violet-400"></span>
                        {currentModel?.name} 전용 설정
                    </h3>
                    {selectedModel === 'act' ? (
                        <div className="space-y-3">
                            <div>
                                <label className="text-sm text-gray-400 mb-1 block">Chunk Size (동작 묶음)</label>
                                <input type="number" value={config.chunkSize}
                                    onChange={e => setConfig(prev => ({ ...prev, chunkSize: Number(e.target.value) }))}
                                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-violet-400" />
                            </div>
                            <div>
                                <label className="text-sm text-gray-400 mb-1 block">KL Weight (β)</label>
                                <input type="number" step="1" value={config.kl_weight}
                                    onChange={e => setConfig(prev => ({ ...prev, kl_weight: Number(e.target.value) }))}
                                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-violet-400" />
                            </div>
                            <div>
                                <label className="text-sm text-gray-400 mb-1 block">Hidden Dim</label>
                                <input type="number" value={config.hidden_dim}
                                    onChange={e => setConfig(prev => ({ ...prev, hidden_dim: Number(e.target.value) }))}
                                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-violet-400" />
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            <div>
                                <label className="text-sm text-gray-400 mb-1 block">Diffusion Steps</label>
                                <input type="number" value={config.diffusion_steps}
                                    onChange={e => setConfig(prev => ({ ...prev, diffusion_steps: Number(e.target.value) }))}
                                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-violet-400" />
                            </div>
                            <div>
                                <label className="text-sm text-gray-400 mb-1 block">Noise Scheduler</label>
                                <select value={config.noise_scheduler}
                                    onChange={e => setConfig(prev => ({ ...prev, noise_scheduler: e.target.value }))}
                                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-violet-400">
                                    <option value="ddpm">DDPM</option>
                                    <option value="ddim">DDIM (Fast)</option>
                                </select>
                            </div>
                            <div>
                                <label className="text-sm text-gray-400 mb-1 block">Prediction Type</label>
                                <select value={config.prediction_type}
                                    onChange={e => setConfig(prev => ({ ...prev, prediction_type: e.target.value }))}
                                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-violet-400">
                                    <option value="epsilon">Epsilon (노이즈 예측)</option>
                                    <option value="sample">Sample (직접 예측)</option>
                                </select>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* 실험 생성 */}
            <div className="bg-gray-800 rounded-xl p-5 border border-gray-700/50 flex items-center justify-between">
                <div>
                    <p className="text-white text-sm font-medium">{currentModel?.name} — Full Training (Scratch)</p>
                    <p className="text-gray-500 text-xs mt-0.5">대상 Job: <span className="text-emerald-400">{job?.name || '미선택'}</span> | GPU: {config.gpuType}{config.distributedTraining ? ` × ${config.numGpus}` : ''}</p>
                </div>
                <button onClick={handleCreateExperiment} disabled={creating}
                    className="px-6 py-2.5 bg-emerald-500 text-white rounded-lg font-medium hover:bg-emerald-600 transition-all text-sm disabled:opacity-50">
                    {creating ? '생성 중...' : '🎯 Policy 학습 실험 생성'}
                </button>
            </div>
        </div>
    )
}
