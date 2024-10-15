<template>
  <div
    ref="container"
    class="tree"
    :class="{ 'is-dragging': dragStart }"
    :style="{ '--accent': accent, '--motion': dragStart || !isPainted ? '0ms' : motion }"
  >
    <svg
      width="100%"
      height="100%"
      role="group"
      aria-label="Search tree"
      @wheel.prevent="zoomAt($event.deltaY < 0 ? 1.12 : 1 / 1.12, $event.offsetX, $event.offsetY)"
      @pointerdown="startDrag"
      @pointermove="drag"
      @pointerup="stopDrag"
      @pointercancel="stopDrag"
      @click.capture="ignoreClickAfterDrag"
    >
      <g class="tree__camera" :style="{ transform: `translate(${camera.x}px, ${camera.y}px) scale(${camera.scale})` }">
        <path
          v-for="link in links"
          :key="link.to"
          class="tree__link"
          :class="{ 'is-on-path': link.onPath }"
          :style="{ strokeWidth: link.width }"
          :d="link.d"
        />

        <g v-if="ghost">
          <path class="tree__playout-link" :d="ghost.d"/>
          <g :transform="`translate(${ghost.x - NODE_WIDTH / 2} ${ghost.y})`">
            <rect class="tree__playout" :width="NODE_WIDTH" :height="PLAYOUT_HEIGHT" rx="8"/>
            <MiniBoard :board="ghost.playout.board" :order="ghost.playout.moves" x="9" y="8" width="54" height="54"/>
            <text :x="NODE_WIDTH / 2" y="78">{{ outcomeLabel(ghost.playout.outcome) }}</text>
          </g>
        </g>

        <TreeNode
          v-for="placed in layout.nodes"
          :key="placed.id"
          :node="trace.nodes[placed.id]"
          :placed="placed"
          :visits="frame.stats.visits[placed.id]"
          :node-score="frame.stats.scores[placed.id]"
          :active="placed.id === activeId"
          :credit="creditOf(placed)"
          @inspect="emit('inspect', placed.id)"
        />
      </g>
    </svg>

    <div class="tree__zoom">
      <button v-if="manualCamera" @click="manualCamera = null">Recenter</button>
      <button aria-label="Zoom in" @click="zoomAt(1.25)">+</button>
      <button aria-label="Zoom out" @click="zoomAt(0.8)">−</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, shallowRef, useTemplateRef, watch } from 'vue'
import MiniBoard from '@/Components/MiniBoard.vue'
import TreeNode from '@/Components/TreeNode.vue'
import { fitCamera, layoutPath, NODE_HEIGHT, NODE_WIDTH, PLAYOUT_HEIGHT, rowTop } from '@/engine/layout'
import type { Camera, PlacedNode, Point } from '@/engine/layout'
import { creditFor, iterationPath, rankChildren } from '@/engine/mcts'
import type { SearchTrace } from '@/engine/mcts'
import { pathTo } from '@/engine/timeline'
import type { Frame } from '@/engine/timeline'
import { outcomeLabel } from '@/format'

const { trace, frame, inspectedId } = defineProps<{
  trace: SearchTrace
  frame: Frame
  inspectedId: number | null
  /** Duration of the animations, as a CSS time. */
  motion: string
}>()
const emit = defineEmits<{ inspect: [id: number] }>()

const accent = computed(() => (inspectedId === null ? `var(--${frame.phase})` : 'var(--ink)'))

/** Levels to unfold: the inspected node, else the current iteration, else the best move. */
const path = computed(() => {
  if (inspectedId !== null) return pathTo(trace, inspectedId)
  if (frame.iteration) return iterationPath(frame.iteration)
  return [0, rankChildren(trace.nodes[0], frame.stats.visits, frame.stats.scores)[0]]
})
const layout = computed(() => layoutPath(trace, frame.nodeCount, path.value))
const activeId = computed(() => path.value.filter(id => id < frame.nodeCount).at(-1))

const curve = (start: Point, end: Point) => {
  const middle = (start.y + end.y) / 2
  return `M${start.x} ${start.y}C${start.x} ${middle} ${end.x} ${middle} ${end.x} ${end.y}`
}

/** The more a branch is visited, the thicker its link. */
const links = computed(() => layout.value.links.map(link => {
  const share = frame.stats.visits[link.to] / Math.max(frame.stats.visits[link.from], 1)
  return { ...link, d: curve(link.start, link.end), width: link.onPath ? 3 + 4 * share : 1 + 6 * share }
}))

const ghost = computed(() => {
  const isShown = inspectedId === null && (frame.phase === 'simulation' || frame.phase === 'backpropagation')
  const playout = frame.iteration?.playout
  const leaf = layout.value.nodes.find(({ id }) => id === activeId.value)
  if (!isShown || !playout?.moves.length || !leaf) return null
  const y = rowTop(path.value.length)
  return { playout, x: leaf.x, y, d: curve({ x: leaf.x, y: leaf.y + NODE_HEIGHT }, { x: leaf.x, y }) }
})

function creditOf ({ id, onPath }: PlacedNode): number | null {
  if (inspectedId !== null || frame.phase !== 'backpropagation' || !onPath || id === 0) return null
  return creditFor(trace.nodes[id].mover, frame.iteration!.playout.outcome)
}

// Camera: follows the search until the user takes over.
const container = useTemplateRef('container')
const view = reactive({ width: 800, height: 600 })
const manualCamera = shallowRef<Camera | null>(null)
/** The tree must appear in place, so nothing is animated before the first frame. */
const isPainted = ref(false)

const automaticCamera = computed(() => {
  // Room for the whole iteration is kept from its first phase, so that the tree does not jump.
  const hasPlayout = inspectedId === null && frame.iteration?.playout.moves.length
  const height = hasPlayout ? rowTop(path.value.length) + PLAYOUT_HEIGHT : layout.value.height
  const target = layout.value.nodes.find(({ id }) => id === activeId.value)!
  return fitCamera({ width: layout.value.width, height }, view, { x: target.x, y: rowTop(path.value.length - 1) })
})
const camera = computed(() => manualCamera.value ?? automaticCamera.value)
watch(() => trace, () => { manualCamera.value = null })

function measure () {
  view.width = container.value!.clientWidth
  view.height = container.value!.clientHeight
}
const observer = new ResizeObserver(measure)
onMounted(() => {
  // The observer only reports after the first layout, which would show the tree off centre.
  measure()
  observer.observe(container.value!)
  requestAnimationFrame(() => { isPainted.value = true })
})
onBeforeUnmount(() => observer.disconnect())

function zoomAt (factor: number, x = view.width / 2, y = view.height / 2) {
  const { scale, ...origin } = camera.value
  const next = Math.min(Math.max(scale * factor, 0.25), 3)
  const ratio = next / scale
  manualCamera.value = { scale: next, x: x - (x - origin.x) * ratio, y: y - (y - origin.y) * ratio }
}

const DRAG_THRESHOLD = 4
const dragStart = ref<Point | null>(null)
let hasDragged = false

function startDrag (event: PointerEvent) {
  if (event.button !== 0) return
  hasDragged = false
  dragStart.value = { x: event.clientX - camera.value.x, y: event.clientY - camera.value.y }
}

function drag (event: PointerEvent) {
  if (!dragStart.value) return
  const x = event.clientX - dragStart.value.x
  const y = event.clientY - dragStart.value.y
  if (!hasDragged) {
    if (Math.hypot(x - camera.value.x, y - camera.value.y) < DRAG_THRESHOLD) return
    hasDragged = true
    // Capturing only once the drag is real keeps simple clicks on the nodes.
    ;(event.currentTarget as Element).setPointerCapture(event.pointerId)
  }
  manualCamera.value = { ...camera.value, x, y }
}

function stopDrag () {
  dragStart.value = null
}

function ignoreClickAfterDrag (event: MouseEvent) {
  if (hasDragged) event.stopPropagation()
  hasDragged = false
}
</script>

<style scoped lang="scss">
.tree {
  position: relative;
  min-height: 0;
  overflow: hidden;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 12px;

  svg {
    display: block;
    cursor: grab;
    touch-action: none;

    // On touch screens, vertical swipes keep scrolling the page.
    @media (pointer: coarse) {
      touch-action: pan-y;
    }
  }

  &.is-dragging svg {
    cursor: grabbing;
  }

  &__camera {
    transition: transform var(--motion) ease-out;
  }

  &__link {
    fill: none;
    stroke: var(--line);
    transition: stroke-width var(--motion) ease-out;

    &.is-on-path {
      stroke: var(--accent);
    }
  }

  &__playout,
  &__playout-link {
    fill: var(--surface);
    stroke: var(--accent);
    stroke-width: 1.5;
    stroke-dasharray: 4 4;
  }

  text {
    text-anchor: middle;
    font-size: 12px;
    font-weight: 600;
    fill: var(--ink);
  }

  &__zoom {
    position: absolute;
    top: 0.75rem;
    right: 0.75rem;
    display: flex;
    gap: 0.25rem;
    font-size: 0.875rem;
  }
}
</style>
