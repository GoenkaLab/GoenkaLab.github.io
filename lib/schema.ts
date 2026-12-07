// Shared content schema for sync, parsing, and page data readers.

export type FieldDescriptor = {
  aliases: readonly string[];
  type: "text" | "select" | "multi_select" | "number" | "checkbox" | "date" | "url" | "email";
  acceptedTypes?: readonly string[];
  allowedValues?: readonly string[];
  fallback?: string;
  optional?: boolean;
  markdown?: boolean;
  internal?: boolean;
  asset?: "image" | "file";
  assetMaxWidth?: number;
};

export type ContentRecord = Record<string, unknown>;

export type SchemaDefaultSource = "currentYear" | "todayIso";
export type SchemaBindingResolver = "peopleAuthors";
type SchemaSortKind = "isoDate" | "number";

type SchemaParseConfig = {
  needsPageMarkdown?: boolean;
  pageMarkdownField?: string;
  defaults?: readonly {
    field: string;
    source: SchemaDefaultSource;
  }[];
  excludeWhen?: readonly {
    field: string;
    equals: string | number | boolean;
  }[];
  markdownFallback?: {
    field: string;
    fallback?: string;
  };
  bindings?: readonly {
    field: string;
    resolver: SchemaBindingResolver;
  }[];
  sort?: {
    field: string;
    kind: SchemaSortKind;
    order: "asc" | "desc";
  };
};

export type DataSourceSchema = {
  envVar: string;
  // When true, a missing or unreadable source is skipped instead of failing the whole sync.
  optionalSource?: boolean;
  outputFile: string;
  fields: Record<string, FieldDescriptor>;
  parse?: SchemaParseConfig;
};

type InferFieldBase<F extends FieldDescriptor> = F["type"] extends "number"
  ? number
  : F["type"] extends "checkbox"
    ? boolean
    : F["type"] extends "url" | "email" | "date"
      ? string | undefined
      : F["type"] extends "multi_select"
        ? F["allowedValues"] extends readonly string[]
          ? F["allowedValues"][number][]
          : string[]
        : F["allowedValues"] extends readonly string[]
          ? F["allowedValues"][number]
          : string;

type InferField<F extends FieldDescriptor> = F extends { optional: true }
  ? InferFieldBase<F> | undefined
  : InferFieldBase<F>;

type InferRecord<S extends DataSourceSchema> = { id: string } & {
  [K in keyof S["fields"] as S["fields"][K] extends { internal: true } ? never : K]: InferField<S["fields"][K]>;
};

// Ordered values preserve display order.
export const PERSON_STATUSES = ["current", "incoming", "alumni"] as const;
export const PERSON_POSITIONS = [
  "pi",
  "researchScientist",
  "postdoc",
  "phd",
  "masters",
  "undergrad",
  "visiting",
  "collaborator",
] as const;
export const RESEARCH_STATUSES = ["active", "completed", "paused", "planned"] as const;
const NEWS_TYPES = ["paper", "award", "talk", "member", "general"] as const;
export const COURSE_LEVELS = ["undergraduate", "graduate"] as const;
export const WEBSITE_SECTION_NAMES = [
  "main-intro",
  "main-join-us",
  "main-group-photo",
  "research-intro",
  "publication-intro",
  "people-intro",
  "teaching-intro",
  "news-intro",
  "apply-intro",
] as const;
export const SCHEMAS = {
  website: {
    envVar: "NOTION_WEBSITE_DATA_SOURCE",
    outputFile: "website.json",
    parse: {
      needsPageMarkdown: true,
      pageMarkdownField: "details",
    },
    fields: {
      name: {
        aliases: ["Name"],
        type: "text",
        acceptedTypes: ["title", "rich_text"],
        allowedValues: WEBSITE_SECTION_NAMES,
        fallback: "main-intro",
      },
      title: { aliases: ["Title"], type: "text", optional: true },
      files: {
        aliases: ["Files"],
        type: "text",
        acceptedTypes: ["files", "url", "rich_text", "title"],
        optional: true,
        asset: "image",
        assetMaxWidth: 1800,
      },
      description: { aliases: ["Description"], type: "text", markdown: true, optional: true },
      details: { aliases: ["Details"], type: "text", markdown: true, optional: true },
    },
  },
  people: {
    envVar: "NOTION_PEOPLE_DATA_SOURCE",
    outputFile: "people.json",
    fields: {
      name: { aliases: ["Name"], type: "text" },
      aliases: { aliases: ["Aliases", "Alias"], type: "text", optional: true },
      status: {
        aliases: ["Status", "Lab Status"],
        type: "select",
        allowedValues: PERSON_STATUSES,
        fallback: "current",
      },
      position: { aliases: ["Position", "Role"], type: "select", allowedValues: PERSON_POSITIONS, fallback: "phd" },
      formerPositions: {
        aliases: ["FormerPositions", "Former Positions", "PastPositions", "Past Positions", "Previous Roles"],
        type: "multi_select",
        allowedValues: PERSON_POSITIONS,
        optional: true,
      },
      photo: {
        aliases: ["Photo"],
        type: "text",
        acceptedTypes: ["files", "url", "rich_text", "title"],
        optional: true,
        asset: "image",
        assetMaxWidth: 960,
      },
      bio: { aliases: ["Bio"], type: "text", markdown: true, optional: true },
      startYear: { aliases: ["StartYear", "Start Year"], type: "number", optional: true },
      endYear: { aliases: ["EndYear", "End Year"], type: "number", optional: true },
      graduation: { aliases: ["Graduation"], type: "text", optional: true },
      currentPosition: { aliases: ["CurrentPosition", "Current Position"], type: "text", optional: true },
      email: { aliases: ["Email"], type: "email", optional: true },
      website: { aliases: ["Website"], type: "url", optional: true },
      twitter: { aliases: ["Twitter", "X"], type: "url", optional: true },
      linkedin: { aliases: ["LinkedIn", "Linkedin"], type: "url", optional: true },
      github: { aliases: ["GitHub", "Github"], type: "url", optional: true },
      googleScholar: { aliases: ["GoogleScholar", "Google Scholar"], type: "url", optional: true },
    },
  },

  publications: {
    envVar: "NOTION_PUBLICATIONS_DATA_SOURCE",
    outputFile: "publications.json",
    parse: {
      needsPageMarkdown: true,
      pageMarkdownField: "details",
      defaults: [{ field: "year", source: "currentYear" }],
      bindings: [{ field: "authors", resolver: "peopleAuthors" }],
      sort: { field: "sortOrder", kind: "number", order: "desc" },
    },
    fields: {
      title: { aliases: ["Title"], type: "text", markdown: true },
      authors: { aliases: ["Authors"], type: "text" }, // raw text, parsed into Author[] in sync
      venue: { aliases: ["Venue"], type: "text" },
      year: { aliases: ["Year"], type: "number" },
      sortOrder: { aliases: ["SortOrder", "Sort Order", "Order", "Index"], type: "number", optional: true },
      website: { aliases: ["Website"], type: "url", optional: true },
      pdf: { aliases: ["PDF"], type: "url", acceptedTypes: ["files", "url", "rich_text", "title"], asset: "file" },
      code: { aliases: ["Code"], type: "url", optional: true },
      project: { aliases: ["Project"], type: "url", optional: true },
      slides: {
        aliases: ["Slides"],
        type: "url",
        acceptedTypes: ["files", "url", "rich_text", "title"],
        optional: true,
        asset: "file",
      },
      video: { aliases: ["Video"], type: "url", optional: true },
      doi: {
        aliases: ["DOI"],
        type: "url",
        acceptedTypes: ["url", "rich_text", "title"],
        optional: true,
      },
      // Research projects this paper belongs to; the Research page lists it under them.
      research: {
        aliases: ["Research", "Research Project"],
        type: "multi_select",
        acceptedTypes: ["relation", "multi_select", "select", "rich_text"],
        optional: true,
      },
      featured: { aliases: ["Featured"], type: "checkbox" },
      description: { aliases: ["Abstract", "Description"], type: "text", markdown: true, optional: true },
      details: { aliases: ["Details"], type: "text", markdown: true, optional: true },
    },
  },

  directions: {
    envVar: "NOTION_DIRECTIONS_DATA_SOURCE",
    outputFile: "directions.json",
    optionalSource: true,
    parse: {
      excludeWhen: [{ field: "hidden", equals: true }],
      sort: { field: "sortOrder", kind: "number", order: "asc" },
    },
    fields: {
      name: { aliases: ["Name"], type: "text" },
      summary: { aliases: ["Summary", "Description"], type: "text", markdown: true, optional: true },
      now: { aliases: ["Now", "Current Focus", "CurrentFocus"], type: "text", markdown: true, optional: true },
      hidden: { aliases: ["Hidden"], type: "checkbox", internal: true },
      sortOrder: { aliases: ["SortOrder", "Sort Order", "Order", "Index"], type: "number", optional: true },
      hero: {
        aliases: ["Hero", "Image"],
        type: "url",
        acceptedTypes: ["files", "url", "rich_text", "title"],
        optional: true,
        asset: "image",
        assetMaxWidth: 1440,
      },
    },
  },

  research: {
    envVar: "NOTION_RESEARCH_DATA_SOURCE",
    outputFile: "research.json",
    parse: {
      needsPageMarkdown: true,
      pageMarkdownField: "details",
      excludeWhen: [{ field: "hidden", equals: true }],
      sort: { field: "sortOrder", kind: "number", order: "asc" },
    },
    fields: {
      name: { aliases: ["Name", "ShortName", "Short Name"], type: "text" },
      title: { aliases: ["Title"], type: "text", markdown: true },
      hidden: { aliases: ["Hidden"], type: "checkbox", internal: true }, // Ignore the hidden items during sync; they won't appear in the output JSON at all
      featured: { aliases: ["Featured"], type: "checkbox", optional: true },
      sortOrder: { aliases: ["SortOrder", "Sort Order", "Order", "Index"], type: "number", optional: true },
      description: { aliases: ["Description", "Preview"], type: "text", markdown: true },
      status: { aliases: ["Status"], type: "select", allowedValues: RESEARCH_STATUSES, fallback: "active" },
      language: {
        aliases: ["Language", "Languages"],
        type: "multi_select",
        acceptedTypes: ["multi_select", "select", "rich_text", "title"],
        optional: true,
      },
      hero: {
        aliases: ["Hero"],
        type: "url",
        acceptedTypes: ["files", "url", "rich_text", "title"],
        optional: true,
        asset: "image",
        assetMaxWidth: 1440,
      },
      github: { aliases: ["GitHub", "Github"], type: "url", optional: true },
      guinness: { aliases: ["Guinness", "GuinnessRecord", "Guinness Record"], type: "url", optional: true },
      website: { aliases: ["Website"], type: "url", optional: true },
      ip: { aliases: ["IP", "IntellectualProperty", "Intellectual Property"], type: "url", optional: true },
      docs: { aliases: ["Docs", "Documentation"], type: "url", optional: true },
      paper: {
        aliases: ["Paper", "Publication"],
        type: "url",
        acceptedTypes: ["files", "url", "rich_text", "title"],
        optional: true,
        asset: "file",
      },
      demo: { aliases: ["Demo"], type: "url", optional: true },
      directions: {
        aliases: ["Direction", "Directions"],
        type: "multi_select",
        acceptedTypes: ["relation", "multi_select", "select", "rich_text"],
        optional: true,
      },
      details: { aliases: ["Details"], type: "text", markdown: true, optional: true },
    },
  },

  news: {
    envVar: "NOTION_NEWS_DATA_SOURCE",
    outputFile: "news.json",
    parse: {
      defaults: [{ field: "date", source: "todayIso" }],
      sort: { field: "date", kind: "isoDate", order: "desc" },
    },
    fields: {
      date: { aliases: ["Date"], type: "date" },
      title: { aliases: ["Title"], type: "text", markdown: true },
      description: { aliases: ["Description"], type: "text", markdown: true, optional: true },
      link: { aliases: ["Link"], type: "url" },
      type: { aliases: ["Type"], type: "select", allowedValues: NEWS_TYPES, fallback: "general" },
    },
  },

  courses: {
    envVar: "NOTION_COURSES_DATA_SOURCE",
    outputFile: "courses.json",
    parse: {
      sort: { field: "sortOrder", kind: "number", order: "asc" },
    },
    fields: {
      code: { aliases: ["Code"], type: "text" },
      title: { aliases: ["Title"], type: "text", markdown: true },
      sortOrder: { aliases: ["SortOrder", "Sort Order", "Order", "Index"], type: "number", optional: true },
      term: { aliases: ["Term"], type: "text" },
      level: { aliases: ["Level"], type: "multi_select", allowedValues: COURSE_LEVELS, fallback: "graduate" },
      description: { aliases: ["Description"], type: "text", markdown: true },
      info: { aliases: ["Info"], type: "url", acceptedTypes: ["files", "url", "rich_text", "title"], asset: "file" },
      syllabus: {
        aliases: ["Syllabus"],
        type: "url",
        acceptedTypes: ["files", "url", "rich_text", "title"],
        asset: "file",
      },
      materials: {
        aliases: ["Materials"],
        type: "url",
        acceptedTypes: ["files", "url", "rich_text", "title"],
        asset: "file",
      },
    },
  },
} satisfies Record<string, DataSourceSchema>;

export type SchemaKey = keyof typeof SCHEMAS;
export const CONTENT_FILES = Object.fromEntries(
  Object.entries(SCHEMAS).map(([key, schema]) => [key, schema.outputFile]),
) as Record<SchemaKey, string>;

export type Author = {
  name: string;
  isLabMember: boolean;
  personId?: string;
};

export type Website = InferRecord<typeof SCHEMAS.website>;
export type Person = InferRecord<typeof SCHEMAS.people>;
export type Publication = Omit<InferRecord<typeof SCHEMAS.publications>, "authors" | "year"> & {
  authors: Author[];
  year: number;
};
export type Direction = InferRecord<typeof SCHEMAS.directions>;
export type Research = InferRecord<typeof SCHEMAS.research>;
export type News = InferRecord<typeof SCHEMAS.news>;
export type Course = InferRecord<typeof SCHEMAS.courses>;

export type PersonPosition = Person["position"];
export type CourseLevel = Course["level"][number];
export type WebsiteSectionName = Website["name"];

export type PublicationsByYear = {
  year: number;
  papers: Publication[];
};
