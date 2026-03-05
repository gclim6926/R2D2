import { useState, useEffect } from 'react'
import api from '../../utils/api'

export default function PipelineList({ robot }) {
  const [pipelines, setPipelines] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { loadPipelines() }, [])

  const loadPipelines = async () => {
    setLoading(true)
    try { setPipelines(await api.pipeline.list()) } catch (e) { console.error(e) }
    setLoading(false)
  }

  const handleRun = async (id) => {
    try { await api.pipeline.run(id); alert('파이프라인 실행이 시작되었습니다.') } catch (e) { alert(e.message) }
  }

  const handleDelete = async (id) => {
    if (!confirm('이 파이프라인을 삭제하시겠습니까?')) return
    await api.pipeline.delete(id); loadPipelines()
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-white">파이프라인 목록</h2>
      {loading ? (
        <div className="text-center py-8"><div className="w-8 h-8 border-2 border-blue-400 border-t-transparent rounded-full animate-spin mx-auto"></div></div>
      ) : pipelines.length === 0 ? (
        <div className="bg-gray-800 rounded-xl p-8 text-center border border-gray-700/50"><p className="text-gray-400">파이프라인이 없습니다. '파이프라인 구성' 탭에서 생성하세요.</p></div>
      ) : (
        <div className="space-y-3">
          {pipelines.map(p => (
            <div key={p.id} className="bg-gray-800 rounded-xl p-4 border border-gray-700/50 hover:border-blue-500/30 transition-all">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h3 className="text-white font-medium">{p.name}</h3>
                  <p className="text-gray-500 text-xs mt-0.5">{p.steps.length} steps | Status: {p.status}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleRun(p.id)} className="px-3 py-1.5 bg-blue-500/20 text-blue-400 rounded-lg text-xs hover:bg-blue-500/30 border border-blue-500/30">Run</button>
                  <button onClick={() => handleDelete(p.id)} className="px-3 py-1.5 text-gray-500 hover:text-rose-400 text-xs">삭제</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
