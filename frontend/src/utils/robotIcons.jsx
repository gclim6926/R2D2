// 로봇 타입별 SVG 아이콘 (RobotModal + RobotList 공용)

export const robotTypeIcons = {
  // Robot Arm - 로봇 팔 아이콘
  arm: (className = "w-5 h-5") => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 11.5V14m0-2.5v-6a1.5 1.5 0 113 0m-3 6a1.5 1.5 0 00-3 0v2a7.5 7.5 0 0015 0v-5a1.5 1.5 0 00-3 0m-6-3V11m0-5.5v-1a1.5 1.5 0 013 0v1m0 0V11m0-5.5a1.5 1.5 0 013 0v3m0 0V11" />
    </svg>
  ),

  // Humanoid - 사람 형태 로봇
  humanoid: (className = "w-5 h-5") => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
  ),

  // Mobile Robot - 이동형 로봇
  mobile: (className = "w-5 h-5") => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
    </svg>
  ),

  // Dual Arm - 양팔 로봇
  dual_arm: (className = "w-5 h-5") => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
    </svg>
  ),

  // Dexterous Hand - 정밀 핸드
  hand: (className = "w-5 h-5") => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    </svg>
  ),
}

// 타입별 라벨
export const robotTypeLabels = {
  arm: 'Robot Arm',
  humanoid: 'Humanoid',
  mobile: 'Mobile Robot',
  dual_arm: 'Dual Arm',
  hand: 'Dexterous Hand',
}

// 기본 타입 목록 (RobotModal의 선택 카드용)
export const defaultRobotTypes = [
  { value: 'arm', label: 'Robot Arm' },
  { value: 'humanoid', label: 'Humanoid' },
  { value: 'mobile', label: 'Mobile Robot' },
  { value: 'dual_arm', label: 'Dual Arm' },
  { value: 'hand', label: 'Dexterous Hand' },
]

// 사용자 정의 타입 포함 전체 목록
export const getRobotTypes = () => {
  try {
    const customTypes = JSON.parse(localStorage.getItem('r2d2_robot_types') || '[]')
    return [...defaultRobotTypes, ...customTypes]
  } catch {
    return defaultRobotTypes
  }
}

// 사용자 정의 타입 저장
export const saveCustomRobotType = (newType) => {
  try {
    const customTypes = JSON.parse(localStorage.getItem('r2d2_robot_types') || '[]')
    customTypes.push(newType)
    localStorage.setItem('r2d2_robot_types', JSON.stringify(customTypes))
  } catch (e) {
    console.error('Failed to save custom type:', e)
  }
}

// 타입에 해당하는 아이콘 렌더링 (기본 + 사용자 정의)
export const getRobotTypeIcon = (type, className = "w-5 h-5") => {
  if (robotTypeIcons[type]) return robotTypeIcons[type](className)

  // 사용자 정의 타입: 기본 아이콘 사용 (기어 SVG)
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  )
}
