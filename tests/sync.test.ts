import { describe, expect, it } from 'vitest'
import { mkdtemp, readFile, rm } from 'fs/promises'
import { tmpdir } from 'os'
import path from 'path'

import {
  createSyncRunner,
  fileFieldUrl,
  getMarkdownText,
  getImageExtension,
  getPlainText,
  getRichText,
  getSchemaProperty,
  makeFieldExtractor,
  normalizeMarkdownFormatting,
  normalizeChoice,
  normalizeChoices,
  normalizePropertyName,
  normalizeUrl,
  validatePropertiesAgainstSchema,
} from '../scripts/utils'
import {
  COURSE_LEVELS,
  PERSON_POSITIONS,
  PERSON_STATUSES,
  RESEARCH_STATUSES,
  SCHEMAS,
  WEBSITE_SECTION_NAMES,
} from '../lib/schema'
import { bindAuthors, createContentContext, hydrateContentRecord, sortContentRecords } from '../lib/parse'
import type { Person, Publication } from '../lib/schema'

const title = (value: string) => ({ type: 'title', title: [{ plain_text: value }] })
const text = (value: string, href?: string) => ({ type: 'rich_text', rich_text: [{ plain_text: value, href: href ?? null }] })
const annotatedText = (value: string, annotations: Record<string, boolean>, href?: string) => ({
  type: 'rich_text',
  rich_text: [{ plain_text: value, href: href ?? null, annotations }],
})
const select = (name: string) => ({ type: 'select', select: { name } })
const multi = (names: string[]) => ({ type: 'multi_select', multi_select: names.map((name) => ({ name })) })
const url = (value: string) => ({ type: 'url', url: value })
const email = (value: string) => ({ type: 'email', email: value })
const number = (value: number) => ({ type: 'number', number: value })
const checkbox = (value: boolean) => ({ type: 'checkbox', checkbox: value })

function makePerson(overrides: Partial<Person> = {}): Person {
  return {
    id: 'person-1',
    name: 'Sneha Goenka',
    aliases: undefined,
    status: 'current',
    position: 'pi',
    formerPositions: undefined,
    photo: undefined,
    bio: undefined,
    startYear: undefined,
    endYear: undefined,
    graduation: undefined,
    currentPosition: undefined,
    email: undefined,
    website: undefined,
    twitter: undefined,
    linkedin: undefined,
    github: undefined,
    googleScholar: undefined,
    ...overrides,
  }
}

describe('sync utilities', () => {
  it('reads text from the Notion property shapes used by the sync', () => {
    expect(getRichText([{ plain_text: 'hello' }, { plain_text: ' world' }])).toBe('hello world')
    expect(getRichText(null)).toBe('')
    expect(getPlainText(title('Alice'))).toBe('Alice')
    expect(getPlainText(text('bio'))).toBe('bio')
    expect(getPlainText(select('phd'))).toBe('phd')
    expect(getPlainText(multi(['graduate', 'collaborator']))).toBe('graduate, collaborator')
    expect(getPlainText(number(2026))).toBe('2026')
    expect(getPlainText(checkbox(true))).toBe('true')
  })

  it('converts Notion rich text annotations and links into markdown', () => {
    expect(getMarkdownText(title('Accepted at ASPLOS'))).toBe('Accepted at ASPLOS')
    expect(getMarkdownText({
      type: 'rich_text',
      rich_text: [
        { plain_text: 'Our ', annotations: {} },
        { plain_text: 'paper', annotations: { bold: true }, href: 'https://example.com/paper' },
        { plain_text: ' ships today.', annotations: { italic: true } },
      ],
    })).toBe('Our [**paper**](https://example.com/paper) *ships today.*')
  })

  it('keeps several italic words in one property intact', () => {
    expect(getMarkdownText({
      type: 'rich_text',
      rich_text: [
        { plain_text: 'genes, including ', annotations: {} },
        { plain_text: 'PTPN11', annotations: { italic: true } },
        { plain_text: ', through an unclear mechanism. In contrast, ', annotations: {} },
        { plain_text: 'PTPN11', annotations: { italic: true } },
        { plain_text: ' gain of function', annotations: {} },
      ],
    })).toBe('genes, including *PTPN11*, through an unclear mechanism. In contrast, *PTPN11* gain of function')
  })

  it('normalizes markdown spacing quirks that break emphasis rendering', () => {
    expect(normalizeMarkdownFormatting('**We focus on building vertically integrated systems **- from'))
      .toBe('**We focus on building vertically integrated systems** - from')
    expect(normalizeMarkdownFormatting('alpha** beta**gamma')).toBe('alpha **beta**gamma')
    expect(normalizeMarkdownFormatting('alpha** beta **gamma')).toBe('alpha **beta** gamma')
    expect(normalizeMarkdownFormatting('alpha* beta*gamma')).toBe('alpha *beta*gamma')
    expect(normalizeMarkdownFormatting('alpha* beta *gamma')).toBe('alpha *beta* gamma')
    expect(normalizeMarkdownFormatting('*Note: * I can only offer')).toBe('*Note:* I can only offer')
    expect(normalizeMarkdownFormatting('_Note: _ I can only offer')).toBe('_Note:_ I can only offer')
    expect(normalizeMarkdownFormatting('**For students**\u00a0- Please apply')).toBe('**For students** - Please apply')
  })

  it('does not corrupt already-valid italic and bold markdown blocks', () => {
    const input = `## Join Us

**For undergraduates/MS/MEng students at Princeton** - Please do not email me, instead fill out this [form](https://docs.google.com/forms/d/e/1FAIpQLSfADh_cHZJp_vj_KTfCNO2SkxSy9fqI7TGjOETH4BL0N2GSdA/viewform).
*Note:* I can only offer research opportunities if you are enrolled for credit (Independent Work, Thesis, or equivalent).

**For PhD students at Princeton** - You may email me directly. Please outline your research interests, explain how they align with my group’s work, and attach your CV.
**For prospective interns** - I am not actively looking for any interns
**For prospective graduate students** - Please apply through the central Princeton graduate admissions portal and mention my name in your application.`

    expect(normalizeMarkdownFormatting(input)).toBe(input)
  })

  it('matches schema aliases case-insensitively', () => {
    const prop = url('https://example.com/profile')
    expect(normalizePropertyName('Google Scholar')).toBe('googlescholar')
    expect(getSchemaProperty({ 'google scholar': prop }, SCHEMAS.people, 'googleScholar')).toBe(prop)
  })

  it('normalizes URLs and image file helpers', () => {
    expect(normalizeUrl('https://example.com')).toBe('https://example.com/')
    expect(normalizeUrl('#')).toBeUndefined()
    expect(normalizeUrl('ftp://example.com')).toBeUndefined()
    expect(fileFieldUrl({ files: [{ external: { url: 'https://example.com/a.png' } }] })).toBe('https://example.com/a.png')
    expect(getImageExtension('https://example.com/photo.jpeg')).toBe('jpg')
    expect(getImageExtension('bad')).toBe('jpg')
  })

  it('normalizes constrained values and multi-values', () => {
    expect(normalizeChoice('PHD', PERSON_POSITIONS, 'pi')).toBe('phd')
    expect(normalizeChoice('wizard', PERSON_POSITIONS, 'phd')).toBe('phd')
    expect(normalizeChoice('Incoming', PERSON_STATUSES, 'current')).toBe('incoming')
    expect(normalizeChoices(['Graduate', 'graduate', 'undergraduate'], COURSE_LEVELS, 'graduate'))
      .toEqual(['graduate', 'undergraduate'])
    expect(normalizeChoices(['undergrad', 'visiting'], PERSON_POSITIONS, 'undergrad')).toEqual(['undergrad', 'visiting'])
    expect(normalizeChoice('Research-Intro', WEBSITE_SECTION_NAMES, 'main-intro')).toBe('research-intro')
  })

  it('provides the compact field extractor used by mappers', () => {
    const x = makeFieldExtractor(
      {
        Name: title('Alice'),
        Bio: annotatedText('Principal investigator', { bold: true }),
        Position: select('phd'),
        Status: select('current'),
        FormerPositions: multi(['undergrad', 'visiting']),
        Email: email('alice@example.com'),
        Website: text('site', 'https://alice.dev'),
        StartYear: number(2024),
        Graduation: text("ECE, BS'26"),
        Featured: checkbox(true),
      },
      SCHEMAS.people
    )

    expect(x.text('name')).toBe('Alice')
    expect(x.markdown('bio')).toBe('**Principal investigator**')
    expect(makeFieldExtractor({ Title: annotatedText('Sequencing', { bold: true }) }, SCHEMAS.news).markdown('title'))
      .toBe('**Sequencing**')
    expect(makeFieldExtractor({ Title: annotatedText('Overlay', { bold: true }, 'https://example.com/paper') }, SCHEMAS.publications).markdown('title'))
      .toBe('[**Overlay**](https://example.com/paper)')
    expect(makeFieldExtractor({ Description: annotatedText('Smith-Waterman', { italic: true }) }, SCHEMAS.research).markdown('description'))
      .toBe('*Smith-Waterman*')
    expect(makeFieldExtractor({ Description: annotatedText('Darwin-WGA', { bold: true }) }, SCHEMAS.research).markdown('description'))
      .toBe('**Darwin-WGA**')
    expect(makeFieldExtractor({ Language: multi(['Python', 'CUDA']) }, SCHEMAS.research).multiSelect('language'))
      .toEqual(['Python', 'CUDA'])
    expect(makeFieldExtractor(
      { Direction: { type: 'relation', relation: [{ id: '42f73458-3ee6-8105-834c-cebbcfd008e1' }] } },
      SCHEMAS.research,
    ).multiSelect('directions'))
      .toEqual(['42f734583ee68105834ccebbcfd008e1'])
    expect(makeFieldExtractor({ DOI: text('10.1145/1234567.1234568') }, SCHEMAS.publications).url('doi'))
      .toBe('https://doi.org/10.1145/1234567.1234568')
    expect(makeFieldExtractor({ Website: url('https://example.com/paper-site') }, SCHEMAS.publications).url('website'))
      .toBe('https://example.com/paper-site')
    expect(makeFieldExtractor({ 'Guinness Record': url('https://example.com/record') }, SCHEMAS.research).url('guinness'))
      .toBe('https://example.com/record')
    expect(makeFieldExtractor({ 'Intellectual Property': url('https://example.com/ip') }, SCHEMAS.research).url('ip'))
      .toBe('https://example.com/ip')
    expect(makeFieldExtractor({ Title: annotatedText('Parallel Programming', { bold: true }) }, SCHEMAS.courses).markdown('title'))
      .toBe('**Parallel Programming**')
    expect(x.selectChoice('status', PERSON_STATUSES, 'current')).toBe('current')
    expect(x.selectChoice('position', PERSON_POSITIONS, 'phd')).toBe('phd')
    expect(x.multiSelectChoices('formerPositions', PERSON_POSITIONS, 'undergrad')).toEqual(['undergrad', 'visiting'])
    expect(x.email('email')).toBe('alice@example.com')
    expect(x.url('website')).toBe('https://alice.dev/')
    expect(x.number('startYear')).toBe(2024)
    expect(x.text('graduation')).toBe("ECE, BS'26")
    expect(x.checkbox('featured')).toBe(false)

    const project = makeFieldExtractor({ Status: select('completed') }, SCHEMAS.research)
    expect(project.selectChoice('status', RESEARCH_STATUSES, 'active')).toBe('completed')
  })

  it('binds publication authors to people without a dedicated mapper', () => {
    const people = [makePerson({ id: 'sneha-goenka' })]

    expect(bindAuthors('External Author, Sneha Goenka', people)).toEqual([
      { name: 'External Author', isLabMember: false, personId: undefined },
      { name: 'Sneha Goenka', isLabMember: true, personId: 'sneha-goenka' },
    ])
  })

  it('matches publication authors through semicolon-separated people aliases', () => {
    const people = [makePerson({ id: 'sneha-goenka', aliases: 's goenka; s.goenka' })]

    expect(bindAuthors('S. Goenka, External Author', people)).toEqual([
      { name: 'S. Goenka', isLabMember: true, personId: 'sneha-goenka' },
      { name: 'External Author', isLabMember: false, personId: undefined },
    ])
  })

  it('hydrates publication defaults from the shared content model', () => {
    const publication = hydrateContentRecord(
      SCHEMAS.publications,
      {
        id: 'paper-1',
        title: 'Paper',
        authors: 'S.Goenka',
        venue: 'TestConf',
        website: undefined,
        pdf: 'https://example.com/paper.pdf',
        code: undefined,
        project: undefined,
        slides: undefined,
        video: undefined,
        doi: undefined,
        featured: false,
        description: undefined,
        details: undefined,
      },
      createContentContext({
        people: [makePerson({ id: 'sneha-goenka', aliases: 's goenka; s.goenka' })],
      }, new Date('2026-05-12T00:00:00.000Z')),
      'Body markdown'
    ) as Publication

    expect(publication.year).toBe(2026)
    expect(publication.description).toBeUndefined()
    expect(publication.details).toBe('Body markdown')
    expect(publication.authors).toEqual([
      { name: 'S.Goenka', isLabMember: true, personId: 'sneha-goenka' },
    ])
  })

  it('hydrates website page markdown into details', () => {
    const section = hydrateContentRecord(
      SCHEMAS.website,
      {
        id: 'website-1',
        name: 'apply-intro',
        title: 'Apply',
        files: undefined,
        description: undefined,
        details: undefined,
      },
      createContentContext({}, new Date('2026-05-12T00:00:00.000Z')),
      'Markdown body from page'
    )

    expect(section).toEqual(expect.objectContaining({
      name: 'apply-intro',
      details: 'Markdown body from page',
    }))
  })

  it('sorts research records by manual sort order from Notion', () => {
    const sorted = sortContentRecords(SCHEMAS.research, [
      { id: 'third', title: 'Third', description: 'desc', status: 'completed', sortOrder: 30 },
      { id: 'unsorted', title: 'Unsorted', description: 'desc', status: 'completed', sortOrder: undefined },
      { id: 'first', title: 'First', description: 'desc', status: 'completed', sortOrder: 10 },
      { id: 'second', title: 'Second', description: 'desc', status: 'completed', sortOrder: 20 },
    ])

    expect(sorted.map((item) => item.id)).toEqual(['first', 'second', 'third', 'unsorted'])
  })

  it('sorts publications by manual sort order from Notion', () => {
    const sorted = sortContentRecords(SCHEMAS.publications, [
      { id: 'third', title: 'Third', authors: 'A', venue: 'Venue', year: 2025, featured: false, sortOrder: 30 },
      { id: 'unsorted', title: 'Unsorted', authors: 'A', venue: 'Venue', year: 2025, featured: false, sortOrder: undefined },
      { id: 'first', title: 'First', authors: 'A', venue: 'Venue', year: 2025, featured: false, sortOrder: 10 },
      { id: 'second', title: 'Second', authors: 'A', venue: 'Venue', year: 2025, featured: false, sortOrder: 20 },
    ])

    expect(sorted.map((item) => item.id)).toEqual(['third', 'second', 'first', 'unsorted'])
  })

  it('sorts courses by manual sort order from Notion', () => {
    const sorted = sortContentRecords(SCHEMAS.courses, [
      {
        id: 'third',
        code: 'COS 333',
        title: 'Third',
        term: 'Fall 2025',
        level: ['graduate'],
        description: 'desc',
        info: 'https://example.com/info',
        syllabus: 'https://example.com/syllabus',
        materials: 'https://example.com/materials',
        sortOrder: 30,
      },
      {
        id: 'unsorted',
        code: 'COS 444',
        title: 'Unsorted',
        term: 'Fall 2025',
        level: ['graduate'],
        description: 'desc',
        info: 'https://example.com/info',
        syllabus: 'https://example.com/syllabus',
        materials: 'https://example.com/materials',
        sortOrder: undefined,
      },
      {
        id: 'first',
        code: 'COS 111',
        title: 'First',
        term: 'Fall 2025',
        level: ['graduate'],
        description: 'desc',
        info: 'https://example.com/info',
        syllabus: 'https://example.com/syllabus',
        materials: 'https://example.com/materials',
        sortOrder: 10,
      },
      {
        id: 'second',
        code: 'COS 222',
        title: 'Second',
        term: 'Fall 2025',
        level: ['graduate'],
        description: 'desc',
        info: 'https://example.com/info',
        syllabus: 'https://example.com/syllabus',
        materials: 'https://example.com/materials',
        sortOrder: 20,
      },
    ])

    expect(sorted.map((item) => item.id)).toEqual(['first', 'second', 'third', 'unsorted'])
  })

  it('preserves empty Notion blocks as br markers in synced page markdown', async () => {
    const root = await mkdtemp(path.join(tmpdir(), 'goenka-website-sync-'))
    const previousSource = process.env.NOTION_WEBSITE_DATA_SOURCE
    process.env.NOTION_WEBSITE_DATA_SOURCE = 'website-source'

    try {
      const runner = createSyncRunner({
        notion: {
          dataSources: {
            query: async () => ({
              results: [{
                id: 'website-page',
                properties: {
                  Name: title('apply-intro'),
                  Title: title('Apply'),
                },
              }],
              has_more: false,
              next_cursor: null,
            }),
          },
          pages: {
            retrieveMarkdown: async () => ({ markdown: 'Line one\n<empty-block/>\nLine two' }),
          },
        } as never,
        notionDir: path.join(root, 'notion'),
        publicDir: path.join(root, 'public'),
        notionToken: 'test-token',
        verbose: false,
        requireNotion: true,
      })

      const records = await runner.syncSource('website', {})
      const written = JSON.parse(await readFile(path.join(root, 'notion', 'website.json'), 'utf-8'))

      expect(records).toEqual([
        expect.objectContaining({
          id: 'websitepage',
          name: 'apply-intro',
          details: 'Line one\n<br/>\nLine two',
        }),
      ])
      expect(written).toEqual(records)
    } finally {
      if (previousSource === undefined) delete process.env.NOTION_WEBSITE_DATA_SOURCE
      else process.env.NOTION_WEBSITE_DATA_SOURCE = previousSource
      await rm(root, { recursive: true, force: true })
    }
  })

  it('skips hidden research pages before writing synced JSON', async () => {
    const root = await mkdtemp(path.join(tmpdir(), 'goenka-sync-'))
    const previousSource = process.env.NOTION_RESEARCH_DATA_SOURCE
    process.env.NOTION_RESEARCH_DATA_SOURCE = 'research-source'

    try {
      const page = (id: string, hidden: boolean) => ({
        id,
        properties: {
          Name: title(`Project ${id}`),
          Title: title(`Research ${id}`),
          Hidden: checkbox(hidden),
          Description: text(`Description ${id}`),
          Status: select('active'),
        },
      })
      const runner = createSyncRunner({
        notion: {
          dataSources: {
            query: async () => ({
              results: [page('visible-page', false), page('hidden-page', true)],
              has_more: false,
              next_cursor: null,
            }),
          },
          pages: {
            retrieveMarkdown: async ({ page_id }: { page_id: string }) => ({ markdown: `Details for ${page_id}` }),
          },
        } as never,
        notionDir: path.join(root, 'notion'),
        publicDir: path.join(root, 'public'),
        notionToken: 'test-token',
        verbose: false,
        requireNotion: true,
      })

      const records = await runner.syncSource('research', {})
      const written = JSON.parse(await readFile(path.join(root, 'notion', 'research.json'), 'utf-8'))

      expect(records.map((record) => record.id)).toEqual(['visiblepage'])
      expect(written).toEqual([
        expect.objectContaining({
          id: 'visiblepage',
          details: 'Details for visible-page',
        }),
      ])
      expect(JSON.stringify(written)).not.toContain('hidden-page')
      expect(JSON.stringify(written)).not.toContain('hidden')
    } finally {
      if (previousSource === undefined) delete process.env.NOTION_RESEARCH_DATA_SOURCE
      else process.env.NOTION_RESEARCH_DATA_SOURCE = previousSource
      await rm(root, { recursive: true, force: true })
    }
  })

  it('reports schema mismatches clearly', () => {
    const issues = validatePropertiesAgainstSchema(
      { Position: select('wizard'), Website: url('#') },
      SCHEMAS.people
    )

    expect(issues).toEqual(expect.arrayContaining([
      expect.objectContaining({
        field: 'position',
        message: 'has unsupported value "wizard". Allowed values: pi, researchScientist, postdoc, phd, masters, undergrad, visiting, collaborator.',
      }),
      expect.objectContaining({ field: 'website', message: 'has an invalid or reserved URL "#".' }),
    ]))
  })

  it('keeps required constrained schema fields paired with a valid fallback', () => {
    for (const [schemaKey, schema] of Object.entries(SCHEMAS)) {
      expect(schema.envVar, schemaKey).toMatch(/^NOTION_.+_DATA_SOURCE$/)
      for (const [fieldKey, field] of Object.entries(schema.fields)) {
        if (!field.allowedValues || field.optional) continue
        expect(field.fallback, `${schemaKey}.${fieldKey}`).toBeDefined()
        expect(field.allowedValues).toContain(field.fallback)
      }
    }
  })
})
