<template>
  <svg ref="svg" class="net" aria-hidden="true" :viewBox="`0 0 ${width} ${height}`">
    <line v-for="(l, i) in lines" :key="'l' + i" :x1="l.x1" :y1="l.y1" :x2="l.x2" :y2="l.y2" :stroke-opacity="l.o" />
    <circle v-for="(p, i) in points" :key="'p' + i" :cx="p.x" :cy="p.y" :r="p.hot ? 2.4 : 1.2"
            :class="{ hot: p.hot }" :fill-opacity="p.hot ? 0.9 : 0.5" />
  </svg>
</template>

<script>
// The dot network of the LinkedIn banner (2026-12-14), drawn behind the Home hero. Seeded, so it looks
// the same on every visit; redrawn to the hero's size when the window resizes.
const SEED = 7
const REACH = 130
const AREA_PER_DOT = 9000

export default {
  name: 'HeroNet',
  data () {
    return { width: 0, height: 0, points: [], lines: [] }
  },
  mounted () {
    this.observer = new ResizeObserver(() => this.draw())
    this.observer.observe(this.$refs.svg)
  },
  beforeUnmount () {
    this.observer.disconnect()
  },
  methods: {
    draw () {
      const width = Math.round(this.$refs.svg.clientWidth)
      const height = Math.round(this.$refs.svg.clientHeight)
      if (width === this.width && height === this.height) return
      let seed = SEED
      const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
      const points = []
      for (let i = 0; i < Math.round(width * height / AREA_PER_DOT); i++) {
        points.push({ x: random() * width, y: random() * height, hot: i % 9 === 0 })
      }
      const lines = []
      for (const a of points) {
        for (const b of points) {
          const d = Math.hypot(a.x - b.x, a.y - b.y)
          if (a.x < b.x && d < REACH) lines.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y, o: (0.28 * (1 - d / REACH)).toFixed(3) })
        }
      }
      Object.assign(this, { width, height, points, lines })
    }
  }
}
</script>

<style scoped>
.net {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  -webkit-mask-image: linear-gradient(180deg, #000 55%, transparent);
  mask-image: linear-gradient(180deg, #000 55%, transparent);
}

.net line {
  stroke: var(--lg-accent);
}

.net circle {
  fill: var(--lg-accent);
}

.net circle.hot {
  fill: var(--lg-accent-2);
}
</style>
