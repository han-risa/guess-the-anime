import { LazyMotion, domAnimation } from 'framer-motion'
import GameBoard from './components/GameBoard'

export default function App() {
  return (
    <LazyMotion features={domAnimation} strict>
      <GameBoard />
    </LazyMotion>
  )
}
