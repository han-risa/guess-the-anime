import { LazyMotion, domAnimation } from 'framer-motion'
import { Navigate, Route, Routes } from 'react-router-dom'
import { Analytics } from '@vercel/analytics/react'
import DevLog from './components/DevLog'
import GameBoard from './components/GameBoard'

export default function App() {
  return (
    <LazyMotion features={domAnimation} strict>
      <Routes>
        <Route path="/" element={<GameBoard />} />
        <Route path="/devlog" element={<DevLog />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Analytics />
    </LazyMotion>
  )
}
