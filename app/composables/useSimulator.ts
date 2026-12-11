import type { FailurePrediction, PredictionRequest, PredictionResponse, SimulateRequest, SimulateResponse } from '../../shared/api'
import { defaults, initialReading, type Reading } from '../../shared/simulation'

export function useSimulator() {
  const parameters = reactive({ ...defaults })
  const reading = ref(initialReading())
  const running = ref(false)
  const busy = ref(false)
  const error = ref('')
  const history = ref<Reading[]>([])
  const events = ref<{ time: number; message: string }[]>([])
  const prediction = ref<FailurePrediction | null>(null)
  let generation = 0
  let predictionTimer: ReturnType<typeof setTimeout> | undefined
  function refreshPrediction() {
    generation++
    prediction.value = null
    clearTimeout(predictionTimer)
    if (running.value) return
    const current = generation
    predictionTimer = setTimeout(async () => {
      try {
        const body: PredictionRequest = { parameters: { ...parameters }, reading: { ...reading.value } }
        const result = await $fetch<PredictionResponse>('/api/predict', { method: 'POST', body })
        if (current !== generation) return
        prediction.value = result.prediction
        error.value = ''
      } catch {
        if (current === generation) error.value = 'Prediction unavailable. Adjust a condition or start the machine to retry.'
      }
    }, 250)
  }
  watch(parameters, refreshPrediction, { flush: 'sync' })
  let timer: ReturnType<typeof setInterval> | undefined
  const log = (message: string) => { events.value.unshift({ time: reading.value.elapsed, message }); events.value = events.value.slice(0, 30) }
  function toggle() {
    running.value = !running.value
    generation++
    log(running.value ? 'Machine started · spindle engaged' : 'Machine stopped · spindle disengaged')
  }
  function reset() {
    running.value = false
    generation++
    Object.assign(parameters, defaults)
    reading.value = initialReading()
    history.value = []
    events.value = []
    error.value = ''
    clearTimeout(predictionTimer)
    prediction.value = null
    generation++
  }
  function scenario(name: string) {
    const presets = {
      normal: { ...defaults },
      overload: { speed: 3200, load: 100, ambient: 30, cooling: 60 },
      cooling: { speed: 2800, load: 85, ambient: 40, cooling: 0 },
      worn: { ...defaults, load: 65 },
    }
    Object.assign(parameters, presets[name as keyof typeof presets] ?? defaults)
    if (name === 'worn') reading.value = { ...reading.value, wear: 85 }
    generation++
    log(`Scenario applied: ${name}`)
    refreshPrediction()
  }
  async function tick() {
    if (!running.value || busy.value) return
    busy.value = true
    const current = generation
    try {
      const body: SimulateRequest = { parameters: { ...parameters }, previous: { ...reading.value } }
      const result = await $fetch<SimulateResponse>('/api/simulate', { method: 'POST', body })
      if (current !== generation) return
      const previousStatus = prediction.value?.status
      prediction.value = result.prediction
      reading.value = result.reading
      history.value = [...history.value.slice(-59), result.reading]
      error.value = ''
      if (result.prediction.status !== previousStatus) log(`${result.prediction.status}: ${result.prediction.cause}`)
      if (result.prediction.seconds === 0) { running.value = false; log('Protective stop · simulated failure threshold reached') }
    } catch { if (current === generation) { prediction.value = null; error.value = 'Connection interrupted. Stop and start the machine to retry.'; running.value = false; log('Simulation paused · API unavailable') } }
    finally { busy.value = false }
  }
  onMounted(() => { timer = setInterval(tick, 1000) })
  onUnmounted(() => { clearInterval(timer); clearTimeout(predictionTimer); generation++ })
  return { parameters, reading, running, error, history, events, prediction, toggle, reset, scenario }
}
