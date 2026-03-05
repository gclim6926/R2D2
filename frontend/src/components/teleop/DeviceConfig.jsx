import { useState } from 'react'

export default function DeviceConfig({ robot }) {
  const [selectedDevice, setSelectedDevice] = useState('hmd')

  const devices = [
    { id: 'hmd', name: 'HMD', desc: 'Head-Mounted Display', status: 'disconnected' },
    { id: 'vision_pro', name: 'Vision Pro', desc: 'Apple Vision Pro', status: 'disconnected' },
    { id: 'motion_glove', name: 'Motion Glove', desc: 'Hand Tracking Glove', status: 'disconnected' },
  ]

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-white">디바이스 설정</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {devices.map(d => (
          <div key={d.id} onClick={() => setSelectedDevice(d.id)}
            className={`bg-gray-800 rounded-xl p-5 border cursor-pointer transition-all ${
              selectedDevice === d.id ? 'border-cyan-500/50 bg-cyan-500/5' : 'border-gray-700/50 hover:border-gray-600'
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-white font-medium">{d.name}</h3>
              <span className={`w-2.5 h-2.5 rounded-full ${d.status === 'connected' ? 'bg-emerald-400' : 'bg-gray-500'}`}></span>
            </div>
            <p className="text-gray-500 text-sm">{d.desc}</p>
            <p className="text-xs mt-2 text-gray-600">Status: {d.status}</p>
          </div>
        ))}
      </div>
      <div className="bg-gray-800 rounded-xl p-5 border border-gray-700/50">
        <h3 className="text-white font-medium mb-3">연결 설정</h3>
        <p className="text-gray-400 text-sm">Robot: {robot.name} | Device: {selectedDevice.replace('_', ' ').toUpperCase()}</p>
        <p className="text-gray-600 text-xs mt-2">디바이스를 연결하면 Teleoperation 세션을 시작할 수 있습니다.</p>
      </div>
    </div>
  )
}
