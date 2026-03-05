import { useState } from 'react'
import api from '../../utils/api'

export default function SettingsGeneral() {
  const [backupData, setBackupData] = useState(null)

  const handleBackup = async () => {
    try {
      const data = await api.system.backup()
      setBackupData(data)
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `r2d2_backup_${new Date().toISOString().split('T')[0]}.json`
      a.click()
      URL.revokeObjectURL(url)
    } catch (e) { console.error(e) }
  }

  const handleRestore = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    const text = await file.text()
    const data = JSON.parse(text)
    if (confirm('데이터를 복원하시겠습니까? 기존 데이터가 덮어쓰여집니다.')) {
      await api.system.restore(data)
      alert('데이터가 복원되었습니다.')
      window.location.reload()
    }
  }

  const handleReset = async () => {
    if (!confirm('모든 데이터를 초기화하시겠습니까? 이 작업은 되돌릴 수 없습니다.')) return
    if (!confirm('정말 초기화하시겠습니까?')) return
    await api.system.reset()
    alert('데이터가 초기화되었습니다.')
    window.location.reload()
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <h2 className="text-xl font-bold text-white">일반 설정</h2>

      <div className="bg-gray-800 rounded-xl p-5 border border-gray-700/50 space-y-4">
        <h3 className="text-white font-medium">데이터 관리</h3>
        <div className="flex gap-3">
          <button onClick={handleBackup}
            className="px-4 py-2 bg-cyan-500/20 text-cyan-400 rounded-lg hover:bg-cyan-500/30 transition-all text-sm border border-cyan-500/30">
            백업 다운로드
          </button>
          <label className="px-4 py-2 bg-violet-500/20 text-violet-400 rounded-lg hover:bg-violet-500/30 transition-all text-sm border border-violet-500/30 cursor-pointer">
            복원 업로드
            <input type="file" accept=".json" onChange={handleRestore} className="hidden" />
          </label>
        </div>
      </div>

      <div className="bg-gray-800 rounded-xl p-5 border border-rose-500/20 space-y-3">
        <h3 className="text-rose-400 font-medium">위험 영역</h3>
        <p className="text-gray-500 text-sm">모든 데이터를 초기화합니다. 이 작업은 되돌릴 수 없습니다.</p>
        <button onClick={handleReset}
          className="px-4 py-2 bg-rose-500/20 text-rose-400 rounded-lg hover:bg-rose-500/30 transition-all text-sm border border-rose-500/30">
          데이터 초기화
        </button>
      </div>
    </div>
  )
}
