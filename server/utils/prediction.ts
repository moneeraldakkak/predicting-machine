import type { FailurePrediction, PredictionRequest } from '../../shared/api'
import type { Parameters, Reading } from '../../shared/simulation'

export async function predictFailure(input: PredictionRequest): Promise<FailurePrediction> {
  const base = process.env.MODEL_URL || 'http://127.0.0.1:8000'
  return await $fetch<FailurePrediction>(base + '/predict', {
    method: 'POST', body: input, timeout: 8000, retry: 0,
  })
}

export function predict(r: Reading, p: Parameters): FailurePrediction {
  const heat = Math.max(0, (r.process - 55) / 45)
  const strain = Math.max(0, (r.torque - 45) / 40)
  const wear = r.wear / 100
  const risk = Math.min(100, Math.round(Math.max(heat, strain, wear) * 100))
  const cause = heat >= strain && heat >= wear ? 'Thermal overload' : strain >= wear ? 'Excessive torque' : 'Tool wear'
  const wearRate = (0.008 + p.load * 0.0007 + p.speed * 0.000008) * (1 + (100 - p.cooling) / 100)
  const thermalTarget = Math.max(p.ambient, p.ambient + p.load * 0.72 + p.speed * 0.008 - p.cooling * 0.32)
  const heatSeconds = r.process >= 100 ? 0 : thermalTarget > 100 ? -12 * Math.log((thermalTarget - 100) / (thermalTarget - r.process)) : Infinity
  const seconds = r.torque >= 85 ? 0 : Math.min((100 - r.wear) / wearRate, heatSeconds)
  return {
    risk, cause, seconds: Math.max(0, Math.round(seconds)),
    status: risk >= 80 ? 'Critical' : risk >= 40 ? 'Attention' : 'Healthy',
    source: 'simulation', modelVersion: 'threshold-v1',
  }
}
