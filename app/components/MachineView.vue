<script setup lang="ts">
defineProps<{ running: boolean; internal: boolean; speed: number; load: number; hot: boolean }>()
</script>

<template>
  <svg class="machine-svg" viewBox="0 0 760 470" role="img" :aria-label="internal ? 'Internal CNC mechanism with belt, spindle and moving work table' : 'CNC vertical milling machine'" :class="{ running, internal, hot }" :style="{ '--spin-time': `${1200 / speed}s`, '--travel-time': `${6 - load / 25}s` }">
    <defs>
      <linearGradient id="body" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#f3f5ef"/><stop offset="1" stop-color="#a9b5b2"/></linearGradient>
      <linearGradient id="side" x1="0" x2="1"><stop stop-color="#849593"/><stop offset="1" stop-color="#536866"/></linearGradient>
      <linearGradient id="metal"><stop stop-color="#536b6a"/><stop offset=".45" stop-color="#e1e9e5"/><stop offset=".65" stop-color="#a8b9b2"/><stop offset="1" stop-color="#4c6460"/></linearGradient>
      <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#27463e" stop-opacity=".4"/><stop offset="1" stop-color="#b9d1c0" stop-opacity=".06"/></linearGradient>
      <filter id="shadow"><feGaussianBlur stdDeviation="13"/></filter>
      <pattern id="grid" width="40" height="22" patternUnits="userSpaceOnUse"><path d="M40 0H0V22" fill="none" stroke="#bdcbc3" stroke-width=".6"/></pattern>
    </defs>
    <ellipse cx="384" cy="415" rx="235" ry="25" fill="#183a2d" opacity=".14" filter="url(#shadow)"/>
    <path d="M60 382 394 265 712 380 382 465Z" fill="url(#grid)" opacity=".65"/>
    <g class="housing">
      <path d="M205 102 475 102 549 65 282 65Z" fill="#e6ece5" stroke="#9eafa5"/>
      <path d="M475 102 549 65 549 347 475 391Z" fill="url(#side)" stroke="#718680"/>
      <path d="M205 102H475V391H205Z" fill="url(#body)" stroke="#91a49c"/>
      <path d="M225 153H452V329H225Z" fill="#243f38" stroke="#7f928a" stroke-width="6"/>
      <path d="M235 163H442V318H235Z" fill="#456056"/>
      <path d="M235 163 280 187H442V163Z" fill="#63776d"/>
      <path d="M235 163 280 187V318H235Z" fill="#344e46"/>
    </g>
    <g class="mechanism">
      <path d="M300 155V288M409 155V288" stroke="#8ea39a" stroke-width="10"/>
      <path d="M300 157V287M409 157V287" stroke="#c5d0c8" stroke-width="3" stroke-dasharray="3 4"/>
      <g class="inside-parts">
        <rect x="306" y="106" width="93" height="55" rx="7" fill="#60796e" stroke="#d0dad2"/>
        <path d="M317 115V149M326 115V149M335 115V149M344 115V149" stroke="#273f36" stroke-width="4"/>
        <path d="M358 125H421V182H358Z" fill="none" stroke="#263c33" stroke-width="8"/>
        <g class="gear" style="transform-origin: 359px 126px"><circle cx="359" cy="126" r="18" fill="#9cae9e" stroke="#d1dbcc" stroke-width="5" stroke-dasharray="5 4"/><path d="m347 126h24m-12-12v24" stroke="#405c49" stroke-width="4"/></g>
        <g class="gear" style="transform-origin: 420px 177px"><circle cx="420" cy="177" r="17" fill="#9cae9e" stroke="#d1dbcc" stroke-width="5" stroke-dasharray="5 4"/><path d="m408 177h24m-12-12v24" stroke="#405c49" stroke-width="4"/></g>
      </g>
      <path d="M317 178H390V218L376 235H331L317 218Z" fill="url(#metal)" stroke="#759085"/>
      <rect x="339" y="231" width="28" height="26" rx="3" fill="#40554c"/>
      <g class="cutter"><rect x="348" y="250" width="10" height="35" fill="#cbd8c9"/><path d="m348 252 10 8-10 8 10 8-10 8" fill="none" stroke="#456350" stroke-width="3"/></g>
      <g class="work-table">
        <path d="M261 297 383 276 435 299 314 322Z" fill="#b2bfb1" stroke="#d3dacc"/>
        <path d="M261 297 314 322V338L261 314Z" fill="#5b7467"/>
        <path d="M314 322 435 299V315L314 338Z" fill="#8ba18e"/>
        <path d="m280 297 50 21m-29-24 50 20m-28-24 50 20m-28-24 50 20m-28-24 50 20" stroke="#4b6355" stroke-width="3"/>
        <path d="m316 283 47-8 29 12-47 10Z" fill="#d5b887"/><path d="m316 283 29 14v14l-29-14Z" fill="#9a8058"/><path d="m345 297 47-10v14l-47 10Z" fill="#b59a6b"/>
      </g>
      <g class="chips" fill="#d4f8a5"><circle cx="341" cy="282" r="2"/><circle cx="366" cy="277" r="2.5"/><circle cx="372" cy="287" r="2"/><circle cx="335" cy="290" r="1.5"/></g>
    </g>
    <g class="cover">
      <rect x="226" y="153" width="225" height="175" fill="url(#glass)" stroke="#a8b9ab" stroke-width="5"/>
      <path d="M338 155V327" stroke="#a8b9ab" stroke-width="8"/>
      <path d="M329 223v38m19-38v38" stroke="#e1e7dc" stroke-width="5" stroke-linecap="round"/>
      <path d="m236 170 73 0-73 77m111-77h42l-42 45" fill="#e9f4e3" opacity=".06"/>
    </g>
    <g class="housing">
      <path d="M205 345H475V391H205Z" fill="#b9c5b9"/>
      <path d="M205 345H475V352H205Z" fill="#779082"/>
      <rect x="226" y="368" width="100" height="5" rx="2" fill="#809889"/>
      <path d="M224 391v18h33v-18m175 0v18h28v-18" fill="#465f51"/>
      <rect x="223" y="116" width="37" height="20" rx="3" fill="#294d3a"/><text x="269" y="131" font-size="13" font-weight="700" fill="#3b5646" letter-spacing="2">FORESEE</text>
      <text x="402" y="132" font-size="10" fill="#526b5a">VMC–850</text>
    </g>
    <g>
      <path d="M478 176 521 161 521 264 478 278Z" fill="#344b41" stroke="#9bac9c" stroke-width="3"/>
      <path d="M485 185 514 175V215L485 225Z" fill="#adcbb3"/>
      <path d="m490 194 19-6m-19 13 14-4m-14 12 19-6" stroke="#3a7151" stroke-width="2"/>
      <g fill="#aebfb0"><circle cx="489" cy="238" r="3"/><circle cx="500" cy="234" r="3"/><circle cx="511" cy="230" r="3"/><circle cx="489" cy="249" r="3"/><circle cx="500" cy="245" r="3"/></g><circle cx="510" cy="249" r="5" fill="#e18567"/>
      <path d="M499 81V46" stroke="#597364" stroke-width="5"/><rect x="492" y="32" width="14" height="19" rx="4" :fill="running ? hot ? '#ed9564' : '#9ee385' : '#7b9484'"/>
    </g>
    <g v-if="internal" class="diagram-label" fill="#54715d" font-size="11"><path d="M355 123 280 60H173M420 177 566 137H625M356 262 552 296H626" stroke="#7d9a83" fill="none" stroke-dasharray="3 3"/><text x="173" y="51">01 / DRIVE MOTOR</text><text x="568" y="128">02 / BELT DRIVE</text><text x="552" y="314">03 / CUTTING TOOL</text></g>
  </svg>
</template>

<style scoped>
.machine-svg{width:100%;height:100%;overflow:visible}.housing,.cover{transition:opacity .5s}.internal .housing{opacity:.17}.internal .cover{opacity:0}.inside-parts{opacity:0;transition:opacity .5s}.internal .inside-parts{opacity:1}.gear,.cutter,.work-table,.chips{animation-play-state:paused!important}.gear{animation:rotate var(--spin-time) linear infinite}.cutter{animation:cut var(--spin-time) linear infinite;transform-origin:353px 265px}.work-table{animation:travel var(--travel-time) ease-in-out infinite alternate}.chips{opacity:0;animation:chips .25s ease-in-out infinite alternate}.running .gear,.running .cutter,.running .work-table,.running .chips{animation-play-state:running!important}.running .chips{opacity:1}.hot .chips{fill:#f4a16c}@keyframes rotate{to{transform:rotate(360deg)}}@keyframes cut{50%{transform:scaleX(.4)}}@keyframes travel{to{transform:translateX(12px)}}@keyframes chips{to{transform:translate(5px,-6px);opacity:.2}}@media(prefers-reduced-motion:reduce){.gear,.cutter,.work-table,.chips{animation:none!important}}
</style>
