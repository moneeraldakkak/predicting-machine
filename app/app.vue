<script setup lang="ts">
import { Activity, ArrowDownToLine, ArrowUpRight, Box, ChevronDown, CircleHelp, Cpu, Gauge, Layers3, LayoutDashboard, Play, RotateCcw, Settings2, ShieldCheck, Square, Thermometer, Timer, Wrench, Zap } from 'lucide-vue-next'
const { parameters, reading, running, error, history, events, prediction: backendPrediction, toggle, reset, scenario } = useSimulator()
const prediction = computed(() => backendPrediction.value ?? { risk: 0, seconds: null, status: 'Pending', cause: 'Awaiting backend prediction' })
const internal = ref(false)
const tab = ref('Simulator')
const help = ref(false)
const selectedScenario = ref('normal')
const sensors = [
  { key: 'torque', label: 'Torque', arabic: 'العزم', unit: 'Nm', max: 100, icon: Gauge, color: '#427a59' },
  { key: 'wear', label: 'Tool wear', arabic: 'تآكل الأداة', unit: '%', max: 100, icon: Wrench, color: '#a18c52' },
  { key: 'rpm', label: 'Rotational speed', arabic: 'السرعة الدورانية', unit: 'rpm', max: 4000, icon: Activity, color: '#648a85' },
  { key: 'air', label: 'Air temperature', arabic: 'درجة حرارة الهواء', unit: '°C', max: 60, icon: Thermometer, color: '#84905b' },
  { key: 'process', label: 'Process temperature', arabic: 'درجة حرارة المعالجة', unit: '°C', max: 150, icon: Thermometer, color: '#b67b50' },
] as const
const controls = [
  { key: 'speed', label: 'Spindle speed', min: 300, max: 4000, step: 100, unit: 'rpm', ends: ['300', '4,000'] },
  { key: 'load', label: 'Mechanical load', min: 0, max: 100, step: 1, unit: '%', ends: ['Light', 'Heavy'] },
  { key: 'ambient', label: 'Ambient temperature', min: 10, max: 50, step: 1, unit: '°C', ends: ['10°C', '50°C'] },
  { key: 'cooling', label: 'Cooling efficiency', min: 0, max: 100, step: 1, unit: '%', ends: ['Off', 'Maximum'] },
] as const
const clock = (seconds: number) => `${Math.floor(seconds / 60).toString().padStart(2, '0')}:${(seconds % 60).toString().padStart(2, '0')}`
const estimate = computed(() => prediction.value.seconds === null ? '—' : prediction.value.seconds < 60 ? `${prediction.value.seconds} sec` : `${Math.round(prediction.value.seconds / 60)} min`)
function exportData() {
  const rows = ['elapsed_seconds,torque_nm,tool_wear_percent,rpm,air_c,process_c', ...history.value.map(r => [r.elapsed, r.torque, r.wear.toFixed(2), r.rpm, r.air, r.process.toFixed(2)].join(','))]
  const url = URL.createObjectURL(new Blob([rows.join('\n')], { type: 'text/csv' }))
  const a = document.createElement('a'); a.href = url; a.download = 'foresee-sensor-readings.csv'; a.click(); URL.revokeObjectURL(url)
}
</script>

<template>
  <div class="app-shell">
    <aside class="sidebar">
      <a class="brand" href="/" aria-label="Foresee home"><div class="brand-mark"><Activity :size="23" /></div>foresee<span>®</span></a>
      <div class="workspace-label">WORKSPACE</div>
      <nav aria-label="Main navigation"><button v-for="item in [{ name: 'Simulator', icon: Box }, { name: 'Sensor analytics', icon: Activity }, { name: 'Event log', icon: LayoutDashboard }]" :key="item.name" :class="{ active: tab === item.name }" @click="tab = item.name"><component :is="item.icon" :size="18"/>{{ item.name }}<span v-if="item.name === 'Simulator'" class="nav-dot"/></button></nav>
      <div class="sidebar-note"><div class="tiny-machine"><Cpu :size="23"/></div><b>A little insight.<br>A lot less downtime.</b><p>Explore how operating conditions shape machine health.</p><span>SIMULATION ENVIRONMENT</span></div>
      <button class="help-button" @click="help = true"><CircleHelp :size="17"/>How it works<ArrowUpRight :size="15"/></button>
      <div class="profile"><div class="avatar">ML</div><div><b>Machine Lab</b><small>Local workspace</small></div><ChevronDown :size="15"/></div>
    </aside>

    <div class="main-shell">
      <header class="topbar"><div>Workspace <span>/</span> <b>{{ tab }}</b></div><div class="environment"><span/>Sandbox environment</div></header>
      <main>
        <div class="page-heading"><div><div class="eyebrow">PREDICTIVE MAINTENANCE LAB</div><h1>{{ tab === 'Simulator' ? 'Understand your machine.' : tab === 'Sensor analytics' ? 'Every signal tells a story.' : 'Your machine’s timeline.' }}</h1><p>See the mechanics. Read the signals. Stay ahead of failure.</p></div><button class="secondary export" :disabled="!history.length" @click="exportData"><ArrowDownToLine :size="16"/>Export readings</button></div>

        <div v-if="error" class="error-banner" role="alert">{{ error }}</div>
        <template v-if="tab === 'Simulator'">
          <div class="simulation-grid">
            <section class="machine-panel panel"><div class="panel-heading"><div class="machine-title"><div class="icon-box"><Box :size="19"/></div><div><h2>CNC milling machine</h2><p>VMC–850 <span>·</span> 3-axis vertical machining center</p></div></div><span class="status-pill" :class="{ live: running }"><i/>{{ running ? 'Running' : 'Standby' }}</span></div>
              <div class="machine-stage"><div class="stage-top"><span><i/> DIGITAL TWIN / 01</span><button :class="{ selected: internal }" @click="internal = !internal"><Layers3 :size="15"/>{{ internal ? 'Exterior view' : 'See inside' }}</button></div><MachineView :running="running" :internal="internal" :speed="parameters.speed" :load="parameters.load" :hot="prediction.risk >= 40"/><div class="stage-bottom"><span><span class="axis-x">X</span> <span class="axis-y">Y</span> Z <span class="view-label">ISOMETRIC VIEW</span></span><span>{{ internal ? 'Internal mechanism' : 'Machine exterior' }} <span class="scale">1 : 24</span></span></div></div>
              <div class="machine-toolbar"><div class="run-controls"><button class="primary" :class="{ stop: running }" @click="toggle"><Square v-if="running" :size="14" fill="currentColor"/><Play v-else :size="14" fill="currentColor"/>{{ running ? 'Stop machine' : 'Start machine' }}</button><button class="icon-button" aria-label="Reset simulation" title="Reset simulation" @click="reset(); selectedScenario = 'normal'"><RotateCcw :size="17"/></button></div><div class="runtime"><Timer :size="15"/>Runtime <b>{{ clock(reading.elapsed) }}</b><span>1× speed</span></div></div>
            </section>

            <section class="controls-panel panel"><div class="panel-heading"><h2><Settings2 :size="18"/>Operating conditions</h2><span class="small-tag">LIVE</span></div><p class="panel-description">Adjust the inputs. Watch the machine respond.</p><div class="controls"><div v-for="control in controls" :key="control.key" class="slider-control"><label :for="control.key">{{ control.label }}<span>{{ parameters[control.key].toLocaleString('en-US') }} <small>{{ control.unit }}</small></span></label><input :id="control.key" v-model.number="parameters[control.key]" type="range" :min="control.min" :max="control.max" :step="control.step" :style="{ '--progress': `${(parameters[control.key] - control.min) / (control.max - control.min) * 100}%` }"/><div class="range-labels"><span>{{ control.ends[0] }}</span><span>{{ control.ends[1] }}</span></div></div></div><div class="scenario"><label for="scenario"><Zap :size="14"/>Try a scenario</label><div class="select-wrap"><select id="scenario" v-model="selectedScenario" @change="scenario(selectedScenario)"><option value="normal">Normal operation</option><option value="overload">High mechanical load</option><option value="cooling">Cooling system failure</option><option value="worn">Worn cutting tool</option></select><ChevronDown :size="15"/></div></div></section>
          </div>

          <div class="section-heading"><h2>Live sensor readings <span>5 sensors</span></h2><div><i :class="{ pulsing: running }"/>{{ running ? 'Updating every second' : 'Waiting for machine' }}</div></div>
          <div class="sensor-grid"><article v-for="sensor in sensors" :key="sensor.key" class="sensor-card panel"><div class="sensor-label"><component :is="sensor.icon" :size="16"/><h3>{{ sensor.label }}</h3><span class="sensor-dot"/></div><div class="arabic" lang="ar" dir="rtl">{{ sensor.arabic }}</div><div class="sensor-number">{{ sensor.key === 'rpm' ? reading[sensor.key].toLocaleString('en-US') : reading[sensor.key].toFixed(1) }} <span>{{ sensor.unit }}</span></div><SensorChart :values="history.map(r => r[sensor.key])" :color="sensor.color" :max="sensor.max"/><div class="sensor-footer"><span>{{ history.length ? 'Latest reading' : 'No samples yet' }}</span><span>{{ sensor.key === 'wear' ? 'Cumulative' : 'Real-time' }}</span></div></article></div>

          <section class="prediction-panel" :class="{ warning: prediction.risk >= 40 }"><div class="prediction-intro"><div class="shield-icon"><ShieldCheck :size="24"/></div><div><div class="eyebrow">MACHINE HEALTH</div><h2>{{ backendPrediction ? prediction.status === 'Healthy' ? 'Looking good. Keep it running.' : `${prediction.status}: ${prediction.cause}` : 'Awaiting backend prediction.' }}</h2><p>{{ backendPrediction ? 'Estimates respond to current conditions and accumulated wear.' : 'Start the machine to explore sensor behavior and failure predictions.' }}</p></div></div><div class="risk-stat"><span>Failure risk</span><strong>{{ backendPrediction ? prediction.risk : '—' }}<small v-if="backendPrediction">%</small></strong><div class="risk-track"><i :style="{ width: `${prediction.risk}%` }"/></div></div><div class="prediction-time"><span>Time to threshold</span><strong>{{ estimate }}</strong><small>At current conditions</small></div></section>
        </template>

        <section v-else-if="tab === 'Sensor analytics'" class="analytics-grid"><article v-for="sensor in sensors" :key="sensor.key" class="panel analytics-card"><h2>{{ sensor.label }} <small>{{ sensor.unit }}</small></h2><SensorChart :values="history.map(r => r[sensor.key])" :color="sensor.color" :max="sensor.max"/><p>{{ history.length ? `${history.length} samples · most recent 60 simulated seconds` : 'Start the machine in the Simulator to collect readings.' }}</p></article></section>
        <section v-else class="panel event-panel"><h2>Simulation events <span>{{ events.length }}</span></h2><p v-if="!events.length" class="empty">No events yet. Start the machine or apply a scenario to begin.</p><div v-for="(event, index) in events" :key="index" class="event-row"><span class="event-icon"><Activity :size="16"/></span><b>{{ event.message }}</b><time>{{ clock(event.time) }}</time></div></section>
        <footer><span><Cpu :size="14"/>Built to explore. Designed to anticipate.</span><span>Physics-inspired simulation <i/> {{ backendPrediction?.source === 'ai-model' ? 'AI model predictions' : 'Backend simulation estimates' }}</span></footer>
      </main>
    </div>
    <div v-if="help" class="modal-backdrop" @click.self="help = false"><section class="help-modal panel" role="dialog" aria-modal="true" aria-labelledby="help-title" @keydown.esc="help = false"><div class="eyebrow">WELCOME TO THE MACHINE LAB</div><h2 id="help-title">Small changes. Visible consequences.</h2><p>Start the CNC mill, then adjust its speed, load, air temperature, and cooling. Each second, a REST request computes five sensor readings.</p><p>Use <b>See inside</b> to reveal the motor, belt, and spindle. Try a cooling failure to watch heat build, or a worn tool to explore maintenance risk.</p><p>Failure risk is a normalized threshold score, not a probability. Time to threshold estimates when temperature reaches 100°C, torque reaches 85 Nm, or wear reaches 100%. The simulator stops automatically at a threshold. Reset clears the session.</p><button class="primary" autofocus @click="help = false">Got it, let’s explore</button></section></div>
  </div>
</template>
