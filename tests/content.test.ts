import { describe, expect, it } from 'vitest'
import { compareIsoDateLiteralsDesc } from '../lib/date'
import type { Course, News, Person, Publication, Research, Website } from '../lib/schema'
import { getCourses, getDirections, getNews, getPeople, getPublications, getResearch, getWebsiteSections } from '../lib/data'
import { COURSE_LEVELS, PERSON_POSITIONS, PERSON_STATUSES, RESEARCH_STATUSES, WEBSITE_SECTION_NAMES } from '../lib/schema'

const RESERVED_URLS = new Set(['#', '/*/*', '/*/*/'])
const html = /<[^>]+>/
const disallowedHtml = /<(?!br\s*\/?>)[^>]+>/i

function expectUrl(value?: string) {
  if (!value) return
  if (value.startsWith('/')) return
  expect(RESERVED_URLS.has(value.trim())).toBe(false)
  expect(['http:', 'https:']).toContain(new URL(value).protocol)
}

function expectValues<T extends string>(values: readonly T[], allowed: readonly T[]) {
  expect(values.length).toBeGreaterThan(0)
  values.forEach((value) => expect(allowed).toContain(value))
}

describe('seed content', () => {
  it('has valid people', () => {
    const people = getPeople()
    expect(people.length).toBeGreaterThan(0)
    ;(people as Person[]).forEach((person) => {
      expect(person.id).toBeTruthy()
      expect(person.name).not.toMatch(html)
      expect(PERSON_STATUSES).toContain(person.status)
      expect(PERSON_POSITIONS).toContain(person.position)
      if (person.formerPositions) expectValues(person.formerPositions, PERSON_POSITIONS)
      if (person.bio) expect(person.bio).not.toMatch(html)
      if (person.graduation) expect(person.graduation).not.toMatch(html)
      if (person.email) expect(person.email).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
      expectUrl(person.website)
      expectUrl(person.twitter)
      expectUrl(person.linkedin)
      expectUrl(person.github)
      expectUrl(person.googleScholar)
    })
  })

  it('has valid publications', () => {
    const publications = getPublications()
    expect(publications.length).toBeGreaterThan(0)
    ;(publications as Publication[]).forEach((publication) => {
      expect(publication.title).not.toMatch(html)
      expect(publication.venue).not.toMatch(html)
      if (publication.description) expect(publication.description).not.toMatch(html)
      if (publication.details) expect(publication.details).not.toMatch(disallowedHtml)
      expect(typeof publication.year).toBe('number')
      expect(publication.authors.length).toBeGreaterThan(0)
      publication.authors.forEach((author) => {
        expect(author.name).not.toMatch(html)
        expect(typeof author.isLabMember).toBe('boolean')
        if (author.isLabMember) expect(author.personId).toBeTruthy()
      })
      expectUrl(publication.website)
      expectUrl(publication.pdf)
      expectUrl(publication.code)
      expectUrl(publication.project)
      expectUrl(publication.slides)
      expectUrl(publication.video)
      expectUrl(publication.doi)
    })
  })

  it('has valid research entries', () => {
    const research = getResearch()
    ;(research as Research[]).forEach((item) => {
      expect(item.id).toBeTruthy()
      expect(item.title).toBeTruthy()
      expect(item.title).not.toMatch(html)
      expect(RESEARCH_STATUSES).toContain(item.status)
      expect(item.description).not.toMatch(disallowedHtml)
      if (item.details) expect(item.details).not.toMatch(disallowedHtml)
      if (item.language) expect(Array.isArray(item.language)).toBe(true)
      expectUrl(item.github)
      expectUrl(item.guinness)
      expectUrl(item.website)
      expectUrl(item.ip)
      expectUrl(item.docs)
      expectUrl(item.paper)
      expectUrl(item.demo)
      expectUrl(item.hero)
    })
  })

  it('links projects to known directions and papers to known projects', () => {
    const directions = getDirections()
    const directionIds = new Set(directions.map((direction) => direction.id))
    const projectIds = new Set(getResearch().map((project) => project.id))
    directions.forEach((direction) => {
      expect(direction.name).toBeTruthy()
      expectUrl(direction.hero)
    })
    getResearch().forEach((project) => {
      project.directions?.forEach((id) => expect(directionIds).toContain(id))
    })
    getPublications().forEach((paper) => {
      paper.research?.forEach((id) => expect(projectIds).toContain(id))
    })
  })

  it('has valid news and courses', () => {
    const news = getNews()
    const courses = getCourses()
    for (let index = 1; index < news.length; index++) {
      expect(compareIsoDateLiteralsDesc(
        (news as News[])[index - 1].date!,
        (news as News[])[index].date!,
      )).toBeLessThanOrEqual(0)
    }
    ;(news as News[]).forEach((item) => {
      expect(item.date).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(item.title).not.toMatch(html)
      if (item.description) expect(item.description).not.toMatch(html)
      expectUrl(item.link)
    })
    ;(courses as Course[]).forEach((course) => {
      expect(course.code).toBeTruthy()
      expect(course.title).toBeTruthy()
      expect(course.title).not.toMatch(html)
      expect(course.description).not.toMatch(html)
      expectValues(course.level, COURSE_LEVELS)
      expectUrl(course.info)
      expectUrl(course.syllabus)
      expectUrl(course.materials)
    })
  })

  it('has valid website sections', () => {
    const sections = getWebsiteSections()
    const names = new Set<string>()

    expect(sections.length).toBeGreaterThan(0)
    ;(sections as Website[]).forEach((section) => {
      expect(section.id).toBeTruthy()
      expect(WEBSITE_SECTION_NAMES).toContain(section.name)
      expect(names.has(section.name)).toBe(false)
      names.add(section.name)
      if (section.title) expect(section.title).not.toMatch(html)
      if (section.description) expect(section.description).not.toMatch(disallowedHtml)
      if (section.details) expect(section.details).not.toMatch(disallowedHtml)
      expectUrl(section.files)
    })
  })
})
