import type { SimulateRequest, SimulateResponse } from '../../shared/api'
import { step } from '../../shared/simulation'
import { predictFailure } from '../utils/prediction'
import { parseParameters, parseReading, requireObject } from '../utils/validation'

export default defineEventHandler(async (event): Promise<SimulateResponse> => {
  const body = requireObject(await readBody<unknown>(event))
  const request: SimulateRequest = {
    parameters: parseParameters(body.parameters),
    previous: parseReading(body.previous),
  }
  const reading = step(request.parameters, request.previous)
  const prediction = await predictFailure({ parameters: request.parameters, reading })
  return { reading, prediction }
})
