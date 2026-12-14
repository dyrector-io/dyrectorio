import { useEffect, useEffectEvent, useRef } from 'react'

function useInterval(onTick: VoidFunction, interval: number | null) {
  const callback = useEffectEvent(onTick)
  const timer = useRef<NodeJS.Timeout>(null)

  useEffect(() => {
    if (typeof interval !== 'number') {
      return undefined
    }

    timer.current = setInterval(() => callback(), interval)

    return () => clearInterval(timer.current)
  }, [interval])
}

export default useInterval
