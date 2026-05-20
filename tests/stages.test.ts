import { describe, it, expect } from 'vitest'
import {
  RESEARCH_STAGES,
  getResearchStageOpacities,
} from '../components/shared/ResearchAbstractionVisual'

describe('research narrative stages', () => {
  it('defines exactly five stages in narrative order', () => {
    expect(RESEARCH_STAGES.map((stage) => stage.key)).toEqual([
      'genomicData',
      'algorithms',
      'systems',
      'accelerators',
      'impact',
    ])
  })

  it('each stage has a non-empty label and description', () => {
    for (const stage of RESEARCH_STAGES) {
      expect(stage.label.length).toBeGreaterThan(0)
      expect(stage.description.length).toBeGreaterThan(0)
    }
  })
})

describe('getResearchStageOpacities', () => {
  it('returns full opacity only for the active stage', () => {
    const opacities = getResearchStageOpacities(2)
    expect(opacities.systems).toBe(1)
    expect(opacities.genomicData).toBe(0)
    expect(opacities.algorithms).toBe(0)
    expect(opacities.accelerators).toBe(0)
    expect(opacities.impact).toBe(0)
  })

  it('clamps out-of-range stage indexes', () => {
    const below = getResearchStageOpacities(-1)
    const above = getResearchStageOpacities(RESEARCH_STAGES.length)
    expect(below.genomicData).toBe(1)
    expect(above.impact).toBe(1)
  })

  it('produces opacities in [0,1] for every stage', () => {
    for (let index = 0; index < RESEARCH_STAGES.length; index++) {
      const opacities = getResearchStageOpacities(index)
      for (const opacity of Object.values(opacities)) {
        expect(opacity).toBeGreaterThanOrEqual(0)
        expect(opacity).toBeLessThanOrEqual(1)
      }
    }
  })
})
