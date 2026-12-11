export interface Parameters {
  speed: number // Target spindle speed, rpm (300–4000).
  load: number // Mechanical load, percent (0–100).
  ambient: number // Ambient temperature, °C (10–50).
  cooling: number // Cooling efficiency, percent (0–100).
}
export interface Reading {
  torque: number // Torque, Nm (0–100).
  wear: number // Tool wear, percent (0–100), not tool age in minutes.
  rpm: number // Measured rotational speed, rpm (0–4000).
  air: number // Air temperature, °C (10–50).
  process: number // Process temperature, °C (0–200).
  elapsed: number // Elapsed simulated time, seconds (0–1e9).
}
export const defaults: Parameters = { speed: 1500, load: 40, ambient: 25, cooling: 80 }
export const initialReading = (): Reading => ({ torque: 0, wear: 0, rpm: 0, air: 25, process: 25, elapsed: 0 })
export function step(p: Parameters, previous: Reading, dt = 1): Reading {
  const torque = p.load * 0.72 + p.speed * 0.003
  const target = p.ambient + p.load * 0.72 + p.speed * 0.008 - p.cooling * 0.32
  return {
    torque: Math.round(torque * 10) / 10,
    wear: Math.min(100, previous.wear + dt * (0.008 + p.load * 0.0007 + p.speed * 0.000008) * (1 + (100 - p.cooling) / 100)),
    rpm: Math.round(p.speed * (1 - Math.max(0, p.load - 65) * 0.0015)),
    air: p.ambient,
    process: previous.process + (Math.max(p.ambient, target) - previous.process) * (1 - Math.exp(-dt / 12)),
    elapsed: previous.elapsed + dt,
  }
}
