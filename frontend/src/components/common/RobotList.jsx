import { useState } from 'react'
import { getRobotTypeIcon } from '../../utils/robotIcons'

export default function RobotList({ robots, selectedRobot, onSelectRobot, onEdit, onDelete }) {
  const [hoveredId, setHoveredId] = useState(null)

  if (robots.length === 0) {
    return (
      <div className="text-center py-6">
        <p className="text-gray-500 text-sm">등록된 로봇이 없습니다</p>
        <p className="text-gray-600 text-xs mt-1">+ 버튼으로 로봇을 추가하세요</p>
      </div>
    )
  }

  return (
    <div className="space-y-1">
      {robots.map(robot => (
        <div key={robot.id}
          className={`group px-2 py-2.5 rounded-lg cursor-pointer transition-all relative ${
            selectedRobot?.id === robot.id
              ? 'bg-amber-500/15 border border-amber-500/40'
              : 'hover:bg-slate-600/30 border border-transparent'
          }`}
          onClick={() => onSelectRobot(robot)}
          onMouseEnter={() => setHoveredId(robot.id)}
          onMouseLeave={() => setHoveredId(null)}
        >
          <div className="flex items-center gap-2.5">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
              selectedRobot?.id === robot.id ? 'bg-amber-500/25 text-amber-300' : 'bg-slate-700/50 text-slate-400'
            }`}>
              {getRobotTypeIcon(robot.type, "w-5 h-5")}
            </div>
            <div className="flex-1 min-w-0">
              <p className={`text-sm font-medium truncate ${selectedRobot?.id === robot.id ? 'text-amber-200' : 'text-white'}`}>{robot.name}</p>
              <p className="text-[10px] text-slate-500 truncate">{robot.type} {robot.manufacturer && `| ${robot.manufacturer}`}</p>
            </div>
            <div className={`w-2 h-2 rounded-full ${
              robot.status === 'online' ? 'bg-emerald-400' :
              robot.status === 'maintenance' ? 'bg-amber-400' :
              robot.status === 'error' ? 'bg-rose-400' :
              robot.status === 'busy' ? 'bg-amber-400' : 'bg-gray-500'
            }`}></div>
          </div>

          {hoveredId === robot.id && (
            <div className="absolute right-1 top-1 flex items-center gap-0.5">
              <button onClick={e => { e.stopPropagation(); onEdit(robot) }}
                className="p-1 text-slate-500 hover:text-orange-400 hover:bg-orange-500/10 rounded transition-all">
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
              </button>
              <button onClick={e => { e.stopPropagation(); if (confirm('이 로봇을 삭제하시겠습니까?')) onDelete(robot.id) }}
                className="p-1 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded transition-all">
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
