# Foresee — Machine Lab

A Nuxt 4 simulator for a three-axis CNC milling machine. Start the machine, adjust its operating conditions, and inspect animated mechanical parts alongside five live sensor readings.

## Run locally

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Select **Start machine**, then **See inside** to reveal the motor and belt drive. The simulation advances one second per successful API response.

## Explore the simulation

- Change spindle speed, mechanical load, ambient temperature, and cooling efficiency.
- Read torque (العزم), tool wear (تآكل الأداة), rotational speed (السرعة الدورانية), air temperature (درجة حرارة الهواء), and process temperature (درجة حرارة المعالجة).
- Apply normal, high-load, cooling-failure, or worn-tool scenarios. Scenario changes preserve accumulated wear, temperature, and runtime; the worn-tool preset sets wear to 85%.
- Inspect the most recent 60 samples in **Sensor analytics** or export them as CSV.
- Review starts, stops, scenarios, and health transitions in **Event log**.
- **Reset** clears all readings and restores default inputs. Reloading also clears the session; there is no database.

## Prediction model

The backend predictor in `server/utils/prediction.ts` is deterministic and illustrative. It is not trained on sensor data or calibrated to a real machine. The frontend displays backend results without calculating predictions. See the [backend handoff](docs/backend-handoff.md) for typed endpoints, units, and the AI integration boundary. VMC–850 identifies the simulated machine; it does not claim to model a specific manufacturer's equipment.

Load and spindle speed determine torque. Processing temperature approaches a target based on load, speed, ambient temperature, and cooling. Tool wear accumulates while running. The risk percentage normalizes proximity to thresholds; it is not a statistical failure probability.

The time estimate projects constant operating conditions until the earliest of 100°C process temperature, 85 Nm torque, or 100% tool wear. Crossing a threshold triggers a protective stop. Stopping freezes the last sensor sample, including its recorded rotational speed; it does not simulate cooldown. Browser throttling or network delays slow simulated time.

## REST endpoint

`POST /api/simulate` advances the supplied state by one simulated second. The server is stateless; each browser holds its own session.

```json
{
  "parameters": { "speed": 1500, "load": 40, "ambient": 25, "cooling": 80 },
  "previous": { "torque": 0, "wear": 0, "rpm": 0, "air": 25, "process": 25, "elapsed": 0 }
}
```

The response contains `reading` and `prediction` objects. Parameters accept speed from 300–4000 rpm, load and cooling from 0–100%, and ambient temperature from 10–50°C. Missing, nonnumeric, or out-of-range values return HTTP 400.

## Verify and build

```sh
npm test
npm run typecheck
npm run build
npm run preview
```

Run the browser checks against the production build with `npx playwright test`. The test configuration uses an installed Microsoft Edge browser and starts the preview server if port 3000 is available.

The production output runs as a Node server and requires the REST endpoint. The interface uses Google Fonts with system fallbacks; all machine graphics are local SVG.

The initial dependency audit reports 9 moderate advisories in the Nuxt/Nitro dependency chain and 1 high advisory in `tar`. `npm audit fix` does not resolve them with the current dependency versions. Review upstream updates before public deployment.
