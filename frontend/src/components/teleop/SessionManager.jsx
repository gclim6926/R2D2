import { useState, useEffect } from 'react'
import api from '../../utils/api'

const deviceTypes = {
  leader_follower: { label: 'Leader-Follower Arm', icon: '🦾', desc: 'Leader Arm과 Follower Arm을 Teleoperation으로 연동하여 데이터를 수집합니다.' },
  hmd: { label: 'HMD', icon: '🥽', desc: 'Head-Mounted Display로 로봇 시점을 확인하며 원격 조작합니다.' },
  vision_pro: { label: 'Vision Pro', icon: '👓', desc: 'Apple Vision Pro의 Hand Tracking으로 정밀한 손동작을 캡처합니다.' },
  motion_glove: { label: 'Motion Glove', icon: '🧤', desc: 'Motion Glove 센서로 손가락 관절 데이터를 수집합니다.' },
}

export default function SessionManager({ robot, job }) {
  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [taskName, setTaskName] = useState('')
  const [deviceType, setDeviceType] = useState('leader_follower')
  const [description, setDescription] = useState('')

  useEffect(() => {
    loadSessions()
  }, [robot.id, job?.id])

  useEffect(() => {
    if (job) setTaskName(job.name)
  }, [job?.id])

  const loadSessions = async () => {
    setLoading(true)
    try { setSessions(await api.teleop.sessions.list(robot.id, job?.id)) } catch (e) { console.error(e) }
    setLoading(false)
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    try {
      await api.teleop.sessions.create({
        robot_id: robot.id,
        job_id: job?.id || '',
        device_type: deviceType,
        task_name: taskName,
        description,
      })
      setShowForm(false); setTaskName(job?.name || ''); setDescription('')
      loadSessions()
    } catch (e) { console.error(e) }
  }

  const handleDelete = async (id) => {
    if (!confirm('이 세션을 삭제하시겠습니까?')) return
    await api.teleop.sessions.delete(id)
    loadSessions()
  }

  const statusColors = { recording: 'text-cyan-400 bg-cyan-500/20', completed: 'text-emerald-400 bg-emerald-500/20', failed: 'text-rose-400 bg-rose-500/20' }

  return (
    <div className="space-y-4">
      {/* 디바이스 안내 배너 */}
      <div className="bg-cyan-500/5 border border-cyan-500/20 rounded-xl p-4">
        <div className="flex items-center gap-2 mb-2">
          <svg className="w-4 h-4 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="text-cyan-400 text-sm font-medium">Teleoperation 안내</span>
        </div>
        <p className="text-gray-400 text-xs leading-relaxed">
          {robot.type === 'arm'
            ? 'Leader Arm과 Follower Arm을 Teleoperation으로 연동하여 데이터를 수집합니다. 디바이스(HMD/Vision Pro/Motion Glove)를 연결한 후 세션을 시작하세요.'
            : robot.type === 'humanoid'
            ? 'HMD 또는 Motion Glove를 사용하여 휴머노이드 로봇의 전신 동작 데이터를 수집합니다.'
            : 'Teleoperation 디바이스를 연결하여 로봇 동작 데이터를 수집합니다. 세션을 생성하고 녹화를 시작하세요.'}
        </p>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">세션 관리</h2>
          {job && <p className="text-gray-500 text-xs mt-0.5">Job: <span className="text-orange-400">{job.name}</span></p>}
        </div>
        <button onClick={() => setShowForm(!showForm)} className="px-4 py-2 bg-cyan-500/20 text-cyan-400 rounded-lg hover:bg-cyan-500/30 transition-all text-sm font-medium border border-cyan-500/30">
          + 새 세션
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="bg-gray-800 rounded-xl p-5 space-y-4 border border-cyan-500/20">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Task 이름</label>
              <input type="text" value={taskName} onChange={e => setTaskName(e.target.value)} required placeholder={job ? job.name : 'Task 이름 입력'} className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-cyan-400" />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">디바이스</label>
              <select value={deviceType} onChange={e => setDeviceType(e.target.value)} className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-cyan-400">
                {Object.entries(deviceTypes).map(([key, dt]) => (
                  <option key={key} value={key}>{dt.icon} {dt.label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* 선택된 디바이스 설명 */}
          <div className="px-3 py-2 bg-gray-700/50 rounded-lg border border-gray-600/50">
            <p className="text-gray-400 text-xs">
              <span className="text-gray-300 font-medium">{deviceTypes[deviceType]?.label}</span> — {deviceTypes[deviceType]?.desc}
            </p>
          </div>

          <input type="text" value={description} onChange={e => setDescription(e.target.value)} placeholder="설명 (선택)" className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-cyan-400" />
          <div className="flex gap-2">
            <button type="submit" className="px-4 py-2 bg-cyan-500 text-white rounded-lg text-sm hover:bg-cyan-600">생성</button>
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 bg-gray-700 text-gray-300 rounded-lg text-sm hover:bg-gray-600">취소</button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="text-center py-8"><div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto"></div></div>
      ) : sessions.length === 0 ? (
        <div className="bg-gray-800 rounded-xl p-8 text-center"><p className="text-gray-400">등록된 세션이 없습니다</p></div>
      ) : (
        <div className="space-y-2">
          {sessions.map(s => (
            <div key={s.id} className="bg-gray-800 rounded-xl p-4 border border-gray-700/50 hover:border-cyan-500/30 transition-all">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-white font-medium">{s.task_name}</h3>
                  <p className="text-gray-500 text-xs mt-1">{s.device_type.toUpperCase()} | {s.frame_count} frames | {s.duration_sec.toFixed(1)}s</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[s.status] || 'text-gray-400 bg-gray-700'}`}>{s.status}</span>
                  <button onClick={() => handleDelete(s.id)} className="p-1.5 text-gray-500 hover:text-rose-400 rounded-lg hover:bg-rose-500/10 transition-all">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
