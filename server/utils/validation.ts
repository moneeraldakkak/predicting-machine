import { createError } from 'h3'
import type { Parameters, Reading } from '../../shared/simulation'

const parameterRanges = { speed: [300, 4000], load: [0, 100], ambient: [10, 50], cooling: [0, 100] } as const
const readingRanges = { torque: [0, 100], wear: [0, 100], rpm: [0, 4000], air: [10, 50], process: [0, 200], elapsed: [0, 1e9] } as const

export function requireObject(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw createError({ statusCode: 400, statusMessage: 'Expected a JSON object' })
  }
  return value as Record<string, unknown>
}

function parseNumbers<T extends Record<string, readonly [number, number]>>(value: unknown, ranges: T): { [K in keyof T]: number } {
  const input = requireObject(value)
  const result: Record<string, number> = {}
  for (const [key, [min, max]] of Object.entries(ranges)) {
    const number = input[key]
    if (typeof number !== 'number' || !Number.isFinite(number) || number < min || number > max) {
      throw createError({ statusCode: 400, statusMessage: `Invalid ${key}: expected a number from ${min} to ${max}` })
    }
    result[key] = number
  }
  return result as { [K in keyof T]: number }
}

export const parseParameters = (input: unknown): Parameters => parseNumbers(input, parameterRanges)
export const parseReading = (input: unknown): Reading => parseNumbers(input, readingRanges)
