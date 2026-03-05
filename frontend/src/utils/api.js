// CalZero 패턴 기반 - 배포/로컬 환경 자동 분기
const API_BASE = import.meta.env.PROD
  ? '/api'
  : 'http://localhost:8001/api'

async function fetchAPI(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`
  const token = localStorage.getItem('r2d2_token')
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
    ...options,
  }

  const response = await fetch(url, config)

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    throw new Error(errorData.detail || `HTTP ${response.status}`)
  }

  return response.json()
}

export default {
  // Auth API
  auth: {
    login: (email, password) => fetchAPI('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
    register: (email, password, name) => fetchAPI('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, name }),
    }),
    me: () => fetchAPI('/auth/me'),
  },

  // Jobs API
  jobs: {
    list: (robotId) => fetchAPI(`/jobs?robot_id=${robotId}`),
    get: (id) => fetchAPI(`/jobs/${id}`),
    create: (data) => fetchAPI('/jobs', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    update: (id, data) => fetchAPI(`/jobs/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
    delete: (id) => fetchAPI(`/jobs/${id}`, { method: 'DELETE' }),
    duplicate: (id) => fetchAPI(`/jobs/${id}/duplicate`, { method: 'POST' }),
    templates: (robotId) => fetchAPI(`/jobs/templates${robotId ? `?robot_id=${robotId}` : ''}`),
  },

  // Robot API (CalZero의 devices 대응)
  robots: {
    list: () => fetchAPI('/robots'),
    get: (id) => fetchAPI(`/robots/${id}`),
    create: (data) => fetchAPI('/robots', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    update: (id, data) => fetchAPI(`/robots/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
    delete: (id) => fetchAPI(`/robots/${id}`, { method: 'DELETE' }),
    // Hardware config
    getHWConfig: (id) => fetchAPI(`/robots/${id}/hardware-config`),
    saveHWConfig: (id, data) => fetchAPI(`/robots/${id}/hardware-config`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
    startCalibration: (id) => fetchAPI(`/robots/${id}/calibration/start`, { method: 'POST' }),
    calibrationStatus: (id) => fetchAPI(`/robots/${id}/calibration/status`),
  },

  // Jobs - Obs/Action Schema
  jobSchema: {
    get: (jobId) => fetchAPI(`/jobs/${jobId}/obs-action-schema`),
    save: (jobId, data) => fetchAPI(`/jobs/${jobId}/obs-action-schema`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  },

  // Teleoperation API
  teleop: {
    sessions: {
      list: (robotId, jobId) => fetchAPI(`/teleop/sessions?robot_id=${robotId}${jobId ? `&job_id=${jobId}` : ''}`),
      create: (data) => fetchAPI('/teleop/sessions', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
      get: (id) => fetchAPI(`/teleop/sessions/${id}`),
      delete: (id) => fetchAPI(`/teleop/sessions/${id}`, { method: 'DELETE' }),
    },
    datasets: {
      list: (robotId) => fetchAPI(`/teleop/datasets?robot_id=${robotId}`),
      create: (data) => fetchAPI('/teleop/datasets', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
      get: (id) => fetchAPI(`/teleop/datasets/${id}`),
      delete: (id) => fetchAPI(`/teleop/datasets/${id}`, { method: 'DELETE' }),
    },
  },

  // SDG API
  sdg: {
    convert: (data) => fetchAPI('/sdg/convert', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    convertStatus: (id) => fetchAPI(`/sdg/convert/${id}/status`),
    assets: (robotId) => fetchAPI(`/sdg/assets?robot_id=${robotId}`),
    retarget: (data) => fetchAPI('/sdg/retarget', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    generate: (data) => fetchAPI('/sdg/generate', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    generateStatus: (id) => fetchAPI(`/sdg/generate/${id}/status`),
    datasets: (robotId) => fetchAPI(`/sdg/datasets?robot_id=${robotId}`),
  },

  // Training API
  training: {
    experiments: {
      list: (robotId) => fetchAPI(`/training/experiments?robot_id=${robotId}`),
      create: (data) => fetchAPI('/training/experiments', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
      get: (id) => fetchAPI(`/training/experiments/${id}`),
      update: (id, data) => fetchAPI(`/training/experiments/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
      delete: (id) => fetchAPI(`/training/experiments/${id}`, { method: 'DELETE' }),
      start: (id) => fetchAPI(`/training/experiments/${id}/start`, { method: 'POST' }),
      stop: (id) => fetchAPI(`/training/experiments/${id}/stop`, { method: 'POST' }),
    },
    models: {
      list: (robotId) => fetchAPI(`/training/models?robot_id=${robotId}`),
      get: (id) => fetchAPI(`/training/models/${id}`),
    },
  },

  // Validation API
  validation: {
    run: (data) => fetchAPI('/validation/run', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    results: (modelId) => fetchAPI(`/validation/results?model_id=${modelId}`),
    resultDetail: (id) => fetchAPI(`/validation/results/${id}`),
  },

  // Deploy API
  deploy: {
    packages: {
      create: (data) => fetchAPI('/deploy/packages', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
      list: (robotId) => fetchAPI(`/deploy/packages?robot_id=${robotId}`),
      get: (id) => fetchAPI(`/deploy/packages/${id}`),
      download: (id) => fetchAPI(`/deploy/packages/${id}/download`),
    },
    history: (robotId) => fetchAPI(`/deploy/history?robot_id=${robotId}`),
  },

  // Pipeline API
  pipeline: {
    list: () => fetchAPI('/pipelines'),
    create: (data) => fetchAPI('/pipelines', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    get: (id) => fetchAPI(`/pipelines/${id}`),
    update: (id, data) => fetchAPI(`/pipelines/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
    delete: (id) => fetchAPI(`/pipelines/${id}`, { method: 'DELETE' }),
    run: (id) => fetchAPI(`/pipelines/${id}/run`, { method: 'POST' }),
    runs: (id) => fetchAPI(`/pipelines/${id}/runs`),
    runDetail: (pipelineId, runId) => fetchAPI(`/pipelines/${pipelineId}/runs/${runId}`),
  },

  // Gap Analyzer API
  gap: {
    analyze: (data) => fetchAPI('/gap/analyze', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    reports: (robotId) => fetchAPI(`/gap/reports?robot_id=${robotId}`),
    reportDetail: (id) => fetchAPI(`/gap/reports/${id}`),
    transferScore: (modelId) => fetchAPI(`/gap/transfer-score/${modelId}`),
  },

  // Data Engineering API
  dataEng: {
    // Cleaning
    runCleaning: (data) => fetchAPI('/data-eng/cleaning', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    cleaningResults: (jobId, robotId) => fetchAPI(`/data-eng/cleaning?job_id=${jobId}&robot_id=${robotId}`),
    deleteCleaning: (id) => fetchAPI(`/data-eng/cleaning/${id}`, { method: 'DELETE' }),
    // Normalization
    runNormalization: (data) => fetchAPI('/data-eng/normalization', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    normalizationResults: (jobId, robotId) => fetchAPI(`/data-eng/normalization?job_id=${jobId}&robot_id=${robotId}`),
    deleteNormalization: (id) => fetchAPI(`/data-eng/normalization/${id}`, { method: 'DELETE' }),
    // Chunking
    runChunking: (data) => fetchAPI('/data-eng/chunking', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    chunkingResults: (jobId, robotId) => fetchAPI(`/data-eng/chunking?job_id=${jobId}&robot_id=${robotId}`),
    deleteChunking: (id) => fetchAPI(`/data-eng/chunking/${id}`, { method: 'DELETE' }),
    // Configs
    getConfigs: (jobId) => fetchAPI(`/data-eng/configs/${jobId}`),
    saveConfigs: (jobId, data) => fetchAPI(`/data-eng/configs/${jobId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  },

  // Fleet & Continuous Learning API
  fleet: {
    status: () => fetchAPI('/fleet/status'),
    deploy: (data) => fetchAPI('/fleet/deploy', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    deployments: () => fetchAPI('/fleet/deployments'),
    // Retrain
    retrainPolicies: (jobId, robotId) => fetchAPI(`/fleet/retrain-policy?job_id=${jobId}&robot_id=${robotId}`),
    saveRetrainPolicy: (data) => fetchAPI('/fleet/retrain-policy', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    retrainTriggers: (jobId, robotId) => fetchAPI(`/fleet/retrain-triggers?job_id=${jobId}&robot_id=${robotId}`),
    triggerRetrain: (jobId, robotId, reason) => fetchAPI(`/fleet/retrain-trigger?job_id=${jobId}&robot_id=${robotId}&reason=${reason}`, { method: 'POST' }),
    // Feedback
    feedbackConfig: (jobId, robotId) => fetchAPI(`/fleet/feedback/config?job_id=${jobId}&robot_id=${robotId}`),
    saveFeedbackConfig: (data) => fetchAPI('/fleet/feedback/config', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    feedbackEntries: (jobId, robotId) => fetchAPI(`/fleet/feedback/entries?job_id=${jobId}&robot_id=${robotId}`),
    createFeedback: (data) => fetchAPI('/fleet/feedback/entries', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    sendToTraining: (id) => fetchAPI(`/fleet/feedback/entries/${id}/send-to-training`, { method: 'PUT' }),
    deleteFeedback: (id) => fetchAPI(`/fleet/feedback/entries/${id}`, { method: 'DELETE' }),
  },

  // VLA Hub API
  vlaHub: {
    catalog: () => fetchAPI('/vla-hub/catalog'),
    models: () => fetchAPI('/vla-hub/models'),
    download: (data) => fetchAPI('/vla-hub/models/download', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    downloadStatus: (id) => fetchAPI(`/vla-hub/models/${id}/status`),
    deleteModel: (id) => fetchAPI(`/vla-hub/models/${id}`, { method: 'DELETE' }),
    benchmarks: () => fetchAPI('/vla-hub/benchmarks'),
  },

  // System API
  system: {
    health: () => fetchAPI('/health'),
    backup: () => fetchAPI('/backup'),
    restore: (data) => fetchAPI('/restore', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    reset: () => fetchAPI('/reset', { method: 'DELETE' }),
  },
}
