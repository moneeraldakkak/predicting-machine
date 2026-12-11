import type { Parameters, Reading } from './simulation'

export interface PredictionRequest {
  parameters: Parameters
  reading: Reading
}

export interface FailurePrediction {
  /** Threshold score from 0 to 100; not a calibrated probability. */
  risk: number
  cause: 'Thermal overload' | 'Excessive torque' | 'Tool wear'
  /** Estimated seconds to failure; null when the model cannot estimate it. */
  seconds: number | null
  status: 'Healthy' | 'Attention' | 'Critical'
  source: 'simulation' | 'ai-model'
  modelVersion: string
}

export interface PredictionResponse {
  prediction: FailurePrediction
}

export interface SimulateRequest {
  parameters: Parameters
  previous: Reading
}

export interface SimulateResponse extends PredictionResponse {
  reading: Reading
}
