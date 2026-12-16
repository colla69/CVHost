<template>
  <svg class="cover" :class="kind" aria-hidden="true" focusable="false"
       :viewBox="`0 0 ${WIDTH} ${HEIGHT}`" preserveAspectRatio="xMidYMid slice">
    <g v-if="drawing" class="drawing" v-html="drawing" />
    <template v-else-if="kind !== 'project'">
      <line v-for="(l, i) in art.lines" :key="'l' + i" :x1="l.x1" :y1="l.y1" :x2="l.x2" :y2="l.y2"
            :stroke-opacity="l.o" />
      <circle v-for="(p, i) in art.points" :key="'p' + i" :cx="p.x" :cy="p.y" :r="p.hot ? 2.6 : 1.4"
              :class="{ hot: p.hot }" />
    </template>
    <template v-else>
      <line v-for="y in art.rules" :key="'r' + y" class="rule" x1="0" :x2="WIDTH" :y1="y" :y2="y" />
      <line v-for="x in art.columns" :key="'c' + x" class="rule" :x1="x" :x2="x" y1="0" :y2="HEIGHT" />
      <rect v-for="(b, i) in art.bars" :key="'b' + i" class="bar" :x="b.x" :y="b.y" :width="b.w" :height="b.h" />
      <polyline class="trend" :points="art.trend" />
      <circle class="hot" :cx="art.last.x" :cy="art.last.y" r="3" />
    </template>
  </svg>
</template>

<script>
import { ILLUSTRATIONS } from '@/components/projectInfos/illustrations'
import { NOTE_ILLUSTRATIONS } from '@/components/news/illustrations'
import { BLOG_ILLUSTRATIONS } from '@/blog/illustrations'

// Covers for the Notes and Work cards, in the look of the Home hero's dot network (HeroNet.vue). They
// replaced the Wikimedia stock photos on 2026-12-15 (#113). Seeded by the item's id, so the same item
// always gets the same picture and a reload changes nothing. The owner found the generated Work covers
// meaningless, so on 2026-12-15 each project got a hand-drawn picture of its text (illustrations.js);
// the ledger graph is only the fallback for a project still without one.
const WIDTH = 320
const HEIGHT = 180
const DOTS = 26
const REACH = 70
const LEDGER_STEP = 20
const COLUMNS = 8

// Notes and projects are keyed by a numeric id, blog posts by their slug (#124).
const DRAWINGS = { note: NOTE_ILLUSTRATIONS, project: ILLUSTRATIONS, post: BLOG_ILLUSTRATIONS }

// Park–Miller, as in HeroNet.vue. A small seed gives a run of small first values, so a few are dropped.
function seeded (seed) {
  let state = (seed * 7919 + 104729) % 2147483647
  const random = () => (state = (state * 16807) % 2147483647) / 2147483647
  for (let i = 0; i < 4; i++) random()
  return random
}

// A slug as a positive number for seeded(), so a post without a drawing still keeps its picture.
function hashSlug (slug) {
  let hash = 0
  for (const char of slug) hash = (hash * 31 + char.charCodeAt(0)) % 2147483647
  return hash + 1
}

function network (random) {
  const points = []
  for (let i = 0; i < DOTS; i++) {
    points.push({ x: random() * WIDTH, y: random() * HEIGHT, hot: i % 7 === 0 })
  }
  const lines = []
  for (const a of points) {
    for (const b of points) {
      const d = Math.hypot(a.x - b.x, a.y - b.y)
      if (a.x < b.x && d < REACH) lines.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y, o: (0.5 * (1 - d / REACH)).toFixed(3) })
    }
  }
  return { points, lines }
}

function ledger (random) {
  const rules = []
  for (let y = LEDGER_STEP; y < HEIGHT; y += LEDGER_STEP) rules.push(y)
  const width = WIDTH / COLUMNS
  const columns = []
  const bars = []
  const trend = []
  let level = 0.3 + random() * 0.4
  for (let i = 0; i < COLUMNS; i++) {
    if (i > 0) columns.push(i * width)
    level = Math.min(0.9, Math.max(0.15, level + (random() - 0.4) * 0.3))
    const top = HEIGHT * (1 - level)
    bars.push({ x: i * width + width * 0.25, y: top, w: width * 0.5, h: HEIGHT - top })
    // Kept 4 units below the top edge, so a tall bar's point and the orange end dot are never clipped.
    trend.push({ x: i * width + width / 2, y: Math.max(4, top - 10 - random() * 14) })
  }
  return {
    rules,
    columns,
    bars,
    trend: trend.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' '),
    last: trend[trend.length - 1]
  }
}

export default {
  name: 'CoverArt',
  props: {
    seed: { type: [Number, String], required: true },
    kind: { type: String, required: true, validator: value => value in DRAWINGS }
  },
  data () {
    return { WIDTH, HEIGHT }
  },
  computed: {
    drawing () {
      return DRAWINGS[this.kind][this.seed]
    },
    art () {
      if (this.kind === 'project') return ledger(seeded(this.seed + 1000))
      return network(seeded(typeof this.seed === 'string' ? hashSlug(this.seed) : this.seed))
    }
  }
}
</script>

<style scoped>
.cover {
  display: block;
  width: 100%;
  background: var(--lg-sunk);
}

.note line,
.post line {
  stroke: var(--lg-accent);
}

.note circle,
.post circle {
  fill: var(--lg-accent);
  fill-opacity: 0.6;
}

.cover circle.hot {
  fill: var(--lg-accent-2);
  fill-opacity: 0.95;
}

.project .rule {
  stroke: var(--lg-rule);
  stroke-width: 1;
}

.project .bar {
  fill: var(--lg-accent);
  fill-opacity: 0.22;
}

.project .trend {
  fill: none;
  stroke: var(--lg-accent);
  stroke-width: 1.5;
  stroke-linejoin: round;
}
.drawing :deep(*) {
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.drawing :deep(.paper) {
  fill: var(--lg-surface);
  stroke: var(--lg-ink);
}

.drawing :deep(.soft) {
  fill: var(--lg-accent-soft);
  stroke: var(--lg-accent);
}

.drawing :deep(.accent) {
  fill: var(--lg-accent);
  stroke: none;
}

.drawing :deep(.hot) {
  fill: var(--lg-accent-2);
  stroke: none;
}

.drawing :deep(.ink-line) {
  fill: none;
  stroke: var(--lg-ink);
}

.drawing :deep(.paper-line) {
  fill: none;
  stroke: var(--lg-surface);
}

.drawing :deep(.muted-line) {
  fill: none;
  stroke: var(--lg-faint);
}

.drawing :deep(.accent-line) {
  fill: none;
  stroke: var(--lg-accent);
}

.drawing :deep(.hot-line) {
  fill: none;
  stroke: var(--lg-accent-2);
  stroke-width: 3;
}

.drawing :deep(.dashed) {
  stroke-dasharray: 4 5;
  opacity: 0.6;
}

.drawing :deep(.bot) {
  fill: var(--lg-accent-soft);
  stroke: var(--lg-accent);
}

.drawing :deep(.eyes) {
  fill: var(--lg-accent);
  stroke: none;
}
</style>
