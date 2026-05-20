'use client'

import { useEffect, useId, useState, type ReactNode } from 'react'

export type ResearchStageKey =
  | 'genomicData'
  | 'algorithms'
  | 'systems'
  | 'accelerators'
  | 'impact'

export const RESEARCH_STAGES = [
  {
    key: 'genomicData' as ResearchStageKey,
    label: 'Data',
    description:
      'Nanopore signals, sequence reads, and genomic fragments arrive faster than general-purpose systems can analyze them.',
  },
  {
    key: 'algorithms' as ResearchStageKey,
    label: 'Algorithms',
    description:
      'Reads organize into alignments, graph paths, filters, and prioritization steps tuned to genomic structure.',
  },
  {
    key: 'systems' as ResearchStageKey,
    label: 'Systems',
    description:
      'Pipelines become parallel execution lanes with memory movement, queues, and distributed scheduling.',
  },
  {
    key: 'accelerators' as ResearchStageKey,
    label: 'Architecture',
    description:
      'The dataflow maps onto GPU kernels, FPGA fabrics, ASIC blocks, and microarchitectural traces.',
  },
  {
    key: 'impact' as ResearchStageKey,
    label: 'Impact',
    description:
      'Clinical and evolutionary genomics benefit from faster, more sensitive, and more energy-efficient analysis.',
  },
] as const

export function getResearchStageOpacities(
  activeStageIndex: number,
): Record<ResearchStageKey, number> {
  const clamped = Math.max(
    0,
    Math.min(RESEARCH_STAGES.length - 1, Math.floor(activeStageIndex)),
  )
  const opacities = {} as Record<ResearchStageKey, number>
  for (let i = 0; i < RESEARCH_STAGES.length; i++) {
    opacities[RESEARCH_STAGES[i].key] = i === clamped ? 1 : 0
  }
  return opacities
}

export interface ResearchAbstractionVisualProps {
  activeStageIndex: number
  reducedMotion?: boolean
  className?: string
}

const foreground = 'var(--color-foreground)'
const muted = 'var(--color-muted-foreground)'
const accent = 'var(--color-accent)'
const border = 'var(--color-border)'
const background = 'var(--color-background)'
const surface = 'var(--color-muted)'

export function ResearchAbstractionVisual({
  activeStageIndex,
  reducedMotion,
  className,
}: ResearchAbstractionVisualProps) {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)
  const safeId = useId().replace(/:/g, '')
  const arrowId = `research-arrow-${safeId}`
  const gridId = `research-grid-${safeId}`
  const glowId = `research-glow-${safeId}`

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const syncMotionPreference = () => {
      setPrefersReducedMotion(motionQuery.matches)
    }

    syncMotionPreference()
    motionQuery.addEventListener('change', syncMotionPreference)
    return () => {
      motionQuery.removeEventListener('change', syncMotionPreference)
    }
  }, [])

  const motionDisabled = Boolean(reducedMotion || prefersReducedMotion)
  const opacities = getResearchStageOpacities(activeStageIndex)

  return (
    <div
      className={className}
      style={{
        position: 'relative',
        width: '100%',
        aspectRatio: '4 / 3',
        maxWidth: 560,
        margin: '0 auto',
      }}
    >
      <svg
        viewBox="0 0 560 420"
        role="img"
        aria-label="Layered visual showing genomic data becoming algorithms, systems, accelerator architecture, and clinical or evolutionary impact"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          overflow: 'visible',
        }}
      >
        <defs>
          <pattern
            id={gridId}
            width="28"
            height="28"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M28 0H0V28"
              fill="none"
              stroke={border}
              strokeWidth="0.7"
              opacity="0.65"
            />
          </pattern>
          <radialGradient id={glowId} cx="50%" cy="50%" r="60%">
            <stop offset="0%" stopColor={accent} stopOpacity="0.16" />
            <stop offset="100%" stopColor={accent} stopOpacity="0" />
          </radialGradient>
          <marker
            id={arrowId}
            markerWidth="7"
            markerHeight="7"
            refX="6"
            refY="3.5"
            orient="auto"
            viewBox="0 0 7 7"
          >
            <path d="M0 0L7 3.5L0 7Z" fill={muted} opacity="0.75" />
          </marker>
        </defs>

        <rect
          x="1"
          y="1"
          width="558"
          height="418"
          rx="8"
          fill={surface}
          fillOpacity="0.54"
        />

        <ResearchVisualLayer
          stage="genomicData"
          opacity={opacities.genomicData}
          motionDisabled={motionDisabled}
        >
          <path
            d="M68 180C128 120 188 240 248 180S368 120 492 180"
            fill="none"
            stroke={foreground}
            strokeWidth="1.4"
            strokeLinecap="round"
            opacity="0.78"
          />
          <path
            d="M68 222C128 282 188 162 248 222S368 282 492 222"
            fill="none"
            stroke={foreground}
            strokeWidth="1.4"
            strokeLinecap="round"
            opacity="0.44"
          />
          {DNA_BRIDGES.map(([x1, y1, x2, y2], index) => (
            <line
              key={index}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={index % 3 === 0 ? accent : foreground}
              strokeWidth="1"
              strokeOpacity={index % 3 === 0 ? 0.82 : 0.38}
            />
          ))}
          {GENOMIC_READS.map((read, index) => (
            <g key={index}>
              <rect
                x={read.x}
                y={read.y}
                width={read.width}
                height="4"
                rx="2"
                fill={read.highlighted ? accent : foreground}
                opacity={read.highlighted ? 0.75 : 0.36}
              />
              <rect
                x={read.x + read.width + 8}
                y={read.y}
                width={Math.max(18, read.width * 0.34)}
                height="4"
                rx="2"
                fill={foreground}
                opacity="0.18"
              />
            </g>
          ))}
          <path
            d="M66 330C86 294 102 358 124 324S162 306 184 330 224 354 246 324 288 292 310 330 352 356 374 326 414 302 438 330 474 354 494 320"
            fill="none"
            stroke={foreground}
            strokeWidth="1.2"
            strokeLinecap="round"
            opacity="0.6"
          />
          {DATA_PARTICLES.map(([cx, cy, radius], index) => (
            <circle
              key={index}
              cx={cx}
              cy={cy}
              r={radius}
              fill={index % 4 === 0 ? accent : foreground}
              opacity={index % 4 === 0 ? 0.72 : 0.38}
            />
          ))}
          {NUCLEOTIDE_TOKENS.map(([x, y, token], index) => (
            <text
              key={index}
              x={x}
              y={y}
              fontSize="11"
              fontFamily="var(--font-mono), monospace"
              fill={index === 4 ? accent : muted}
              opacity="0.74"
            >
              {token}
            </text>
          ))}
        </ResearchVisualLayer>

        <ResearchVisualLayer
          stage="algorithms"
          opacity={opacities.algorithms}
          motionDisabled={motionDisabled}
        >
          <rect
            x="58"
            y="70"
            width="220"
            height="116"
            rx="7"
            fill={background}
            fillOpacity="0.58"
            stroke={border}
            strokeWidth="1"
          />
          {ALIGNMENT_ROWS.map((row, index) => (
            <g key={index}>
              <line
                x1={row.x}
                y1={row.y}
                x2={row.x + row.width}
                y2={row.y}
                stroke={foreground}
                strokeWidth={row.featured ? 1.6 : 1}
                strokeOpacity={row.featured ? 0.8 : 0.42}
                strokeLinecap="round"
              />
              <line
                x1={row.x + row.seedOffset}
                y1={row.y}
                x2={row.x + row.seedOffset + row.seedWidth}
                y2={row.y}
                stroke={accent}
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeOpacity="0.78"
              />
            </g>
          ))}
          <rect
            x="82"
            y="148"
            width="170"
            height="12"
            rx="6"
            fill={foreground}
            opacity="0.07"
          />
          {ALGORITHM_EDGES.map(([from, to], index) => {
            const [x1, y1] = ALGORITHM_NODES[from]
            const [x2, y2] = ALGORITHM_NODES[to]
            const highlighted = index === 1 || index === 4 || index === 7

            return (
              <line
                key={index}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={highlighted ? accent : foreground}
                strokeWidth={highlighted ? 1.5 : 1}
                strokeOpacity={highlighted ? 0.88 : 0.42}
              />
            )
          })}
          {ALGORITHM_NODES.map(([cx, cy], index) => (
            <circle
              key={index}
              cx={cx}
              cy={cy}
              r={index === 3 ? 4.6 : 3.7}
              fill={background}
              stroke={index === 3 ? accent : foreground}
              strokeWidth="1.2"
            />
          ))}
          <rect
            x="350"
            y="234"
            width="124"
            height="96"
            rx="6"
            fill={background}
            fillOpacity="0.54"
            stroke={border}
            strokeWidth="1"
          />
          {MATRIX_CELLS.map(([x, y, active], index) => (
            <rect
              key={index}
              x={x}
              y={y}
              width="11"
              height="11"
              rx="2"
              fill={active ? accent : foreground}
              opacity={active ? 0.78 : 0.16}
            />
          ))}
        </ResearchVisualLayer>

        <ResearchVisualLayer
          stage="systems"
          opacity={opacities.systems}
          motionDisabled={motionDisabled}
        >
          {PIPELINE_LANES.map((y, index) => (
            <line
              key={index}
              x1="74"
              y1={y}
              x2="492"
              y2={y}
              stroke={border}
              strokeWidth="1"
            />
          ))}
          {PIPELINE_BLOCKS.map((block, index) => (
            <rect
              key={index}
              x={block.x}
              y={block.y}
              width={block.width}
              height={block.height}
              rx="5"
              fill={block.featured ? accent : background}
              fillOpacity={block.featured ? 0.18 : 0.72}
              stroke={block.featured ? accent : foreground}
              strokeOpacity={block.featured ? 0.78 : 0.48}
              strokeWidth="1.1"
            />
          ))}
          {PIPELINE_ARROWS.map(([x1, y1, x2, y2], index) => (
            <line
              key={index}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={muted}
              strokeWidth="1"
              markerEnd={`url(#${arrowId})`}
              strokeOpacity="0.74"
            />
          ))}
          {QUEUE_DOTS.map(([cx, cy], index) => (
            <circle
              key={index}
              cx={cx}
              cy={cy}
              r="3"
              fill={index % 5 === 0 ? accent : foreground}
              opacity={index % 5 === 0 ? 0.72 : 0.28}
            />
          ))}
          <path
            d="M76 302H188C212 302 212 260 236 260H348C374 260 374 302 400 302H492"
            fill="none"
            stroke={accent}
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeOpacity="0.78"
          />
          {!motionDisabled && (
            <circle r="4" fill={accent} opacity="0.88">
              <animateMotion
                dur="4.8s"
                repeatCount="indefinite"
                path="M76 302H188C212 302 212 260 236 260H348C374 260 374 302 400 302H492"
              />
            </circle>
          )}
        </ResearchVisualLayer>

        <ResearchVisualLayer
          stage="accelerators"
          opacity={opacities.accelerators}
          motionDisabled={motionDisabled}
        >
          <rect
            x="76"
            y="52"
            width="408"
            height="316"
            rx="8"
            fill={`url(#${gridId})`}
            stroke={foreground}
            strokeOpacity="0.54"
            strokeWidth="1.2"
          />
          {CHIP_PADS.map(([x, y, width, height], index) => (
            <rect
              key={index}
              x={x}
              y={y}
              width={width}
              height={height}
              rx="2"
              fill={foreground}
              opacity="0.26"
            />
          ))}
          {ACCELERATOR_TILES.map((tile, index) => (
            <rect
              key={index}
              x={tile.x}
              y={tile.y}
              width="32"
              height="32"
              rx="4"
              fill={tile.active ? accent : background}
              fillOpacity={tile.active ? 0.16 : 0.72}
              stroke={tile.active ? accent : foreground}
              strokeOpacity={tile.active ? 0.8 : 0.34}
              strokeWidth="1"
            />
          ))}
          <path
            d="M106 104H176V154H244V214H324V272H454"
            fill="none"
            stroke={foreground}
            strokeWidth="1.5"
            strokeLinecap="square"
            strokeLinejoin="miter"
            strokeOpacity="0.72"
          />
          <path
            d="M118 314H206V248H278V188H376"
            fill="none"
            stroke={muted}
            strokeWidth="1"
            strokeLinecap="square"
            strokeLinejoin="miter"
            strokeOpacity="0.64"
          />
          <path
            d="M432 86V150H382V218H432V312"
            fill="none"
            stroke={muted}
            strokeWidth="1"
            strokeLinecap="square"
            strokeLinejoin="miter"
            strokeOpacity="0.6"
          />
          {TRACE_JUNCTIONS.map(([cx, cy], index) => (
            <rect
              key={index}
              x={cx - 3}
              y={cy - 3}
              width="6"
              height="6"
              rx="1"
              fill={background}
              stroke={index % 3 === 0 ? accent : foreground}
              strokeWidth="1"
            />
          ))}
          {!motionDisabled && (
            <circle r="4" fill={accent} opacity="0.9">
              <animateMotion
                dur="4.2s"
                repeatCount="indefinite"
                path="M106 104H176V154H244V214H324V272H454"
              />
            </circle>
          )}
        </ResearchVisualLayer>

        <ResearchVisualLayer
          stage="impact"
          opacity={opacities.impact}
          motionDisabled={motionDisabled}
        >
          <circle cx="280" cy="210" r="176" fill={`url(#${glowId})`} />
          <rect
            x="122"
            y="74"
            width="316"
            height="272"
            rx="12"
            fill={background}
            fillOpacity="0.48"
            stroke={foreground}
            strokeOpacity="0.58"
            strokeWidth="1.2"
          />
          <path
            d="M154 148C198 104 242 192 286 148S374 104 410 148"
            fill="none"
            stroke={foreground}
            strokeWidth="1.35"
            strokeLinecap="round"
            opacity="0.72"
          />
          <path
            d="M154 178C198 222 242 134 286 178S374 222 410 178"
            fill="none"
            stroke={foreground}
            strokeWidth="1.35"
            strokeLinecap="round"
            opacity="0.36"
          />
          {FINAL_STRAND_BRIDGES.map(([x1, y1, x2, y2], index) => (
            <line
              key={index}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={index === 3 ? accent : foreground}
              strokeOpacity={index === 3 ? 0.86 : 0.34}
              strokeWidth="1"
            />
          ))}
          <polyline
            points="166,260 222,260 222,218 284,218 284,286 360,286 360,238 410,238"
            fill="none"
            stroke={foreground}
            strokeWidth="1.15"
            strokeLinecap="square"
            strokeLinejoin="miter"
            opacity="0.76"
          />
          <path
            d="M160 292C218 206 290 200 404 242"
            fill="none"
            stroke={accent}
            strokeWidth="1.7"
            strokeLinecap="round"
            opacity="0.86"
          />
          {FINAL_NODES.map(([cx, cy, highlighted], index) => (
            <circle
              key={index}
              cx={cx}
              cy={cy}
              r={highlighted ? 5 : 3.8}
              fill={background}
              stroke={highlighted ? accent : foreground}
              strokeWidth="1.2"
            />
          ))}
          <path
            d="M100 132H116M108 124V140"
            fill="none"
            stroke={accent}
            strokeWidth="1.4"
            strokeLinecap="round"
            opacity="0.74"
          />
          <path
            d="M450 292C470 276 486 276 504 260M450 292C472 296 488 310 506 328M450 292V252"
            fill="none"
            stroke={muted}
            strokeWidth="1.1"
            strokeLinecap="round"
            opacity="0.7"
          />
          {[504, 260, 506, 328, 450, 252].map((value, index, values) => {
            if (index % 2 === 1) return null
            return (
              <circle
                key={index}
                cx={value}
                cy={values[index + 1]}
                r="3.5"
                fill={background}
                stroke={foreground}
                strokeWidth="1"
                opacity="0.76"
              />
            )
          })}
          {!motionDisabled && (
            <circle r="4.2" fill={accent} opacity="0.92">
              <animateMotion
                dur="5.4s"
                repeatCount="indefinite"
                path="M160 292C218 206 290 200 404 242"
              />
            </circle>
          )}
        </ResearchVisualLayer>
      </svg>
    </div>
  )
}

function ResearchVisualLayer({
  stage,
  opacity,
  motionDisabled,
  children,
}: {
  stage: ResearchStageKey
  opacity: number
  motionDisabled: boolean
  children: ReactNode
}) {
  return (
    <g
      data-stage={stage}
      style={{
        opacity,
        transition: motionDisabled ? 'none' : 'opacity var(--motion-standard)',
        pointerEvents: 'none',
      }}
    >
      {children}
    </g>
  )
}

const DNA_BRIDGES: ReadonlyArray<[number, number, number, number]> = [
  [86, 168, 86, 234],
  [116, 154, 116, 248],
  [148, 162, 148, 238],
  [180, 194, 180, 204],
  [214, 204, 214, 194],
  [248, 180, 248, 222],
  [286, 156, 286, 246],
  [326, 160, 326, 242],
  [370, 196, 370, 204],
  [416, 214, 416, 186],
  [462, 186, 462, 214],
]

const GENOMIC_READS: ReadonlyArray<{
  x: number
  y: number
  width: number
  highlighted?: boolean
}> = [
  { x: 74, y: 72, width: 86 },
  { x: 196, y: 94, width: 108, highlighted: true },
  { x: 348, y: 76, width: 76 },
  { x: 96, y: 278, width: 128, highlighted: true },
  { x: 316, y: 294, width: 112 },
]

const DATA_PARTICLES: ReadonlyArray<[number, number, number]> = [
  [72, 116, 2.2],
  [140, 108, 1.7],
  [228, 70, 2],
  [306, 118, 1.8],
  [484, 104, 2.2],
  [64, 260, 1.8],
  [262, 276, 2.1],
  [504, 276, 1.8],
  [128, 348, 1.7],
  [246, 344, 2],
  [414, 350, 1.9],
]

const NUCLEOTIDE_TOKENS: ReadonlyArray<[number, number, string]> = [
  [106, 206, 'A'],
  [138, 188, 'C'],
  [204, 202, 'G'],
  [270, 198, 'T'],
  [334, 212, 'U'],
  [428, 198, 'G'],
]

const ALIGNMENT_ROWS: ReadonlyArray<{
  x: number
  y: number
  width: number
  seedOffset: number
  seedWidth: number
  featured?: boolean
}> = [
  { x: 84, y: 98, width: 146, seedOffset: 26, seedWidth: 28 },
  { x: 104, y: 116, width: 126, seedOffset: 48, seedWidth: 22 },
  { x: 74, y: 134, width: 166, seedOffset: 74, seedWidth: 30, featured: true },
  { x: 122, y: 170, width: 116, seedOffset: 16, seedWidth: 20 },
]

const ALGORITHM_NODES: ReadonlyArray<[number, number]> = [
  [330, 86],
  [386, 70],
  [450, 96],
  [374, 138],
  [446, 168],
  [318, 188],
  [394, 220],
  [476, 218],
]

const ALGORITHM_EDGES: ReadonlyArray<[number, number]> = [
  [0, 1],
  [1, 2],
  [0, 3],
  [1, 3],
  [3, 4],
  [3, 5],
  [5, 6],
  [6, 7],
  [4, 7],
]

const MATRIX_CELLS: ReadonlyArray<[number, number, boolean]> = Array.from(
  { length: 40 },
  (_, index) => {
    const column = index % 8
    const row = Math.floor(index / 8)
    return [
      366 + column * 13,
      250 + row * 13,
      column === row || column === row + 2 || index === 29,
    ]
  },
)

const PIPELINE_LANES = [102, 156, 210, 264, 318] as const

const PIPELINE_BLOCKS: ReadonlyArray<{
  x: number
  y: number
  width: number
  height: number
  featured?: boolean
}> = [
  { x: 82, y: 82, width: 74, height: 40 },
  { x: 188, y: 82, width: 78, height: 40, featured: true },
  { x: 300, y: 82, width: 78, height: 40 },
  { x: 410, y: 82, width: 70, height: 40 },
  { x: 112, y: 190, width: 92, height: 42 },
  { x: 238, y: 190, width: 92, height: 42, featured: true },
  { x: 366, y: 190, width: 86, height: 42 },
]

const PIPELINE_ARROWS: ReadonlyArray<[number, number, number, number]> = [
  [160, 102, 184, 102],
  [270, 102, 294, 102],
  [382, 102, 404, 102],
  [206, 212, 232, 212],
  [334, 212, 360, 212],
]

const QUEUE_DOTS: ReadonlyArray<[number, number]> = [
  [92, 156],
  [112, 156],
  [132, 156],
  [152, 156],
  [172, 156],
  [326, 156],
  [346, 156],
  [366, 156],
  [386, 156],
  [406, 156],
  [116, 318],
  [136, 318],
  [156, 318],
  [420, 318],
  [440, 318],
  [460, 318],
]

const ACCELERATOR_TILES = Array.from({ length: 24 }, (_, index) => {
  const column = index % 6
  const row = Math.floor(index / 6)
  return {
    x: 154 + column * 42,
    y: 96 + row * 48,
    active: [2, 7, 13, 16, 21].includes(index),
  }
})

const CHIP_PADS: ReadonlyArray<[number, number, number, number]> = [
  [106, 42, 28, 10],
  [162, 42, 28, 10],
  [218, 42, 28, 10],
  [274, 42, 28, 10],
  [330, 42, 28, 10],
  [386, 42, 28, 10],
  [106, 368, 28, 10],
  [162, 368, 28, 10],
  [218, 368, 28, 10],
  [274, 368, 28, 10],
  [330, 368, 28, 10],
  [386, 368, 28, 10],
  [66, 104, 10, 28],
  [66, 166, 10, 28],
  [66, 228, 10, 28],
  [484, 104, 10, 28],
  [484, 166, 10, 28],
  [484, 228, 10, 28],
]

const TRACE_JUNCTIONS: ReadonlyArray<[number, number]> = [
  [176, 104],
  [176, 154],
  [244, 154],
  [244, 214],
  [324, 214],
  [324, 272],
  [206, 248],
  [278, 188],
  [382, 218],
  [432, 150],
  [432, 312],
]

const FINAL_STRAND_BRIDGES: ReadonlyArray<[number, number, number, number]> = [
  [170, 140, 170, 186],
  [198, 130, 198, 198],
  [226, 138, 226, 188],
  [254, 158, 254, 168],
  [286, 148, 286, 178],
  [318, 130, 318, 198],
  [350, 136, 350, 190],
  [382, 154, 382, 170],
]

const FINAL_NODES: ReadonlyArray<[number, number, boolean]> = [
  [160, 292, false],
  [222, 218, true],
  [284, 218, false],
  [360, 286, false],
  [404, 242, true],
  [222, 260, false],
  [284, 286, false],
]
