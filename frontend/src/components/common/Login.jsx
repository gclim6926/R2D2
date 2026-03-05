import { useState } from 'react'
import api from '../../utils/api'

export default function Login({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [remember, setRemember] = useState(true)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      if (isRegister) {
        await api.auth.register(email, password, name)
        setIsRegister(false)
        setError('')
      } else {
        const result = await api.auth.login(email, password)
        onLogin(result.user, result.token, remember)
      }
    } catch (err) {
      setError(err.message)
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center">
      <div className="w-full max-w-sm px-8">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-400 via-amber-500 to-yellow-500 flex items-center justify-center shadow-xl shadow-orange-500/30 mx-auto mb-4">
            <span className="text-white font-black text-lg">R2</span>
          </div>
          <h1 className="text-2xl font-bold text-white">R2D2</h1>
          <p className="text-gray-400 text-sm">Robot to Digital Twin Platform</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-gray-800/80 rounded-xl p-6 space-y-4 border border-gray-700/50">
          <h2 className="text-lg font-semibold text-white">{isRegister ? '회원가입' : '로그인'}</h2>

          {isRegister && (
            <input type="text" placeholder="이름" value={name} onChange={e => setName(e.target.value)} required
              className="w-full px-3 py-2.5 bg-gray-700/80 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-orange-400 transition" />
          )}
          <input type="email" placeholder="이메일" value={email} onChange={e => setEmail(e.target.value)} required
            className="w-full px-3 py-2.5 bg-gray-700/80 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-orange-400 transition" />
          <input type="password" placeholder="비밀번호" value={password} onChange={e => setPassword(e.target.value)} required
            className="w-full px-3 py-2.5 bg-gray-700/80 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-orange-400 transition" />

          {!isRegister && (
            <label className="flex items-center gap-2 text-sm text-gray-400">
              <input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)} className="rounded border-gray-600" />
              로그인 상태 유지
            </label>
          )}

          {error && <p className="text-rose-400 text-sm">{error}</p>}

          <button type="submit" disabled={loading}
            className="w-full py-2.5 bg-gradient-to-r from-orange-500 to-amber-600 text-white rounded-lg font-medium hover:from-orange-600 hover:to-amber-700 transition-all disabled:opacity-50 shadow-lg shadow-orange-500/20">
            {loading ? '처리 중...' : isRegister ? '가입하기' : '로그인'}
          </button>

          <p className="text-center text-sm text-gray-400">
            {isRegister ? '이미 계정이 있나요? ' : '계정이 없나요? '}
            <button type="button" onClick={() => { setIsRegister(!isRegister); setError('') }} className="text-orange-400 hover:text-orange-300">
              {isRegister ? '로그인' : '가입하기'}
            </button>
          </p>
        </form>
      </div>
    </div>
  )
}
