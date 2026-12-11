import type { PredictionRequest, PredictionResponse } from '../../shared/api'
import { predictFailure } from '../utils/prediction'
import { parseParameters, parseReading, requireObject } from '../utils/validation'

export default defineEventHandler(async (event): Promise<PredictionResponse> => {
  const body = requireObject(await readBody<unknown>(event))
  const request: PredictionRequest = {
    parameters: parseParameters(body.parameters),
    reading: parseReading(body.reading),
  }
  const prediction = await predictFailure(request)
  return { prediction }
})
