# Failure prediction API handoff

The frontend displays predictions returned by the Nuxt backend. It does not compute risk, status, failure cause, or remaining time. Both endpoints call `predictFailure()` in `server/utils/prediction.ts`. Replace that function's implementation with model inference or a call to your inference service; keep the response contract unchanged.

The current implementation is a deterministic placeholder, identified by `source: "simulation"` and `modelVersion: "threshold-v1"`. No trained model is included.

## Endpoints

| Endpoint | Request type | Response type | Behavior |
| --- | --- | --- | --- |
| `POST /api/predict` | `PredictionRequest` | `PredictionResponse` | Predict from the supplied sensor reading without advancing time. |
| `POST /api/simulate` | `SimulateRequest` | `SimulateResponse` | Advance the simulator by one second, then predict from the new reading. |

Types live in `shared/api.ts` and `shared/simulation.ts`. Each endpoint explicitly types its validated request and `Promise` response. Runtime input validation lives in `server/utils/validation.ts`. Invalid JSON or invalid fields return HTTP 400. Inference failures must return an error, not a fabricated healthy prediction; the UI clears the unavailable prediction and pauses a running simulation.

## Predict request

Send `Content-Type: application/json` with this body:

```json
{
  "parameters": { "speed": 1500, "load": 40, "ambient": 25, "cooling": 80 },
  "reading": { "torque": 33.3, "wear": 12, "rpm": 1500, "air": 25, "process": 40, "elapsed": 120 }
}
```

For `/api/simulate`, rename `reading` to `previous`. Its response also includes the newly simulated `reading`.

| Sensor field | Meaning | Unit | Accepted range |
| --- | --- | --- | --- |
| `torque` | العزم | Nm | 0–100 |
| `wear` | تآكل الأداة | percent | 0–100 |
| `rpm` | السرعة الدورانية | rpm | 0–4000 |
| `air` | درجة حرارة الهواء | °C | 10–50 |
| `process` | درجة حرارة المعالجة | °C | 0–200 |
| `elapsed` | Simulation runtime | seconds | 0–1,000,000,000 |

Parameters are target `speed` (300–4000 rpm), `load` (0–100%), `ambient` (10–50°C), and `cooling` (0–100%). All fields are required finite JSON numbers. Map fields explicitly to the model's input order. Convert Celsius to Kelvin if the model expects Kelvin. Tool wear is a percentage, not tool-use minutes; a model trained on minutes needs a defined conversion or a revised contract.

## Predict response

```json
{
  "prediction": {
    "risk": 12,
    "cause": "Tool wear",
    "seconds": 1528,
    "status": "Healthy",
    "source": "simulation",
    "modelVersion": "threshold-v1"
  }
}
```

| Field | Contract |
| --- | --- |
| `risk` | Finite number from 0 to 100. Currently a normalized threshold score, not a calibrated probability. |
| `cause` | `Thermal overload`, `Excessive torque`, or `Tool wear`; dominant risk driver even when healthy. |
| `seconds` | Nonnegative integer seconds until threshold/failure, or `null` if unknown. Never send Infinity or NaN. Zero triggers the frontend's protective stop. |
| `status` | `Healthy`, `Attention`, or `Critical`. Assigned by the backend. |
| `source` | `simulation` for the placeholder; `ai-model` for actual inference. |
| `modelVersion` | Nonempty model/version identifier supplied by the backend. |

The placeholder uses status cutoffs of 40 and 80. The model developer owns inference, calibration, status mapping, and time estimation. If the model provides failure probability, define its prediction horizon and update the contract/UI wording before interpreting `risk` as probability. If remaining useful life is unavailable, return `seconds: null`.

## Integration boundary

```ts
export async function predictFailure(
  input: PredictionRequest,
): Promise<FailurePrediction>
```

This function runs only on the server. Keep model credentials and inference URLs in server configuration. Validate any external model response before returning it. Use a bounded timeout for remote inference and propagate unavailable-model errors; do not silently fall back to the placeholder while claiming `source: "ai-model"`.

The browser calls `/api/simulate` while running. When paused, changes to inputs or a scenario call `/api/predict` after a short debounce. Predictions are cleared when inputs change, and responses from superseded requests are discarded. Reset returns the UI to an unpredicted state.

Run `npm test`, `npm run typecheck`, `npm run build`, and `npx playwright test` after replacing the adapter. Browser tests include a mocked backend prediction to verify the interface uses server results verbatim.
