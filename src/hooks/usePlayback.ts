import { useEffect, useMemo, useState } from 'react'

interface UsePlaybackOptions {
  totalSteps: number
  initialSpeed?: number
}

export function usePlayback({ totalSteps, initialSpeed = 1 }: UsePlaybackOptions) {
  const [currentStep, setCurrentStep] = useState(0)
  const [isRunning, setIsRunning] = useState(false)
  const [speed, setSpeed] = useState(initialSpeed)

  const boundedStep = Math.min(currentStep, Math.max(totalSteps - 1, 0))

  useEffect(() => {
    if (!isRunning || totalSteps <= 1) {
      return
    }

    const interval = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev >= totalSteps - 1) {
          setIsRunning(false)
          return prev
        }
        return prev + 1
      })
    }, 900 / speed)

    return () => clearInterval(interval)
  }, [isRunning, speed, totalSteps])

  const canStep = useMemo(() => currentStep < totalSteps - 1, [currentStep, totalSteps])

  return {
    currentStep: boundedStep,
    setCurrentStep,
    isRunning,
    speed,
    setSpeed,
    run: () => setIsRunning(true),
    pause: () => setIsRunning(false),
    reset: () => {
      setCurrentStep(0)
      setIsRunning(false)
    },
    stepForward: () => {
      setIsRunning(false)
      setCurrentStep((prev) => Math.min(prev + 1, Math.max(totalSteps - 1, 0)))
    },
    canStep,
  }
}
