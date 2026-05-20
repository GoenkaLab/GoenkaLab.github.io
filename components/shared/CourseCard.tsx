"use client";

import type { Course, CourseLevel } from "@/lib/schema";
import ArticleOutlinedIcon from "@mui/icons-material/ArticleOutlined";
import MenuBookOutlinedIcon from "@mui/icons-material/MenuBookOutlined";
import SchoolIcon from "@mui/icons-material/School";
import { Chip } from "@mui/material";
import { Card } from "./Card";
import { ExternalLink } from "./ExternalLink";
import { MarkdownText } from "./MarkdownText";

interface CourseCardProps {
  course: Course;
}

const courseLevelLabels: Record<CourseLevel, [string, string]> = {
  undergraduate: ["Undergraduate", "lightcoral"],
  graduate: ["Graduate", "lightslategray"],
};

export function CourseCard({ course }: CourseCardProps) {
  const { code, title, term, level, description, info, syllabus, materials } = course;

  return (
    <Card className="flex flex-col gap-6 p-8 md:flex-row">
      <div className="w-full shrink-0 md:w-48">
        <span className="mb-2 block font-mono text-sm font-extrabold uppercase tracking-[0.1em] text-accent">
          {code}
        </span>
        <span className="font-medium text-muted-foreground">{term}</span>
      </div>

      <div className="flex-1">
        <h3 className="mb-3 text-xl font-semibold text-foreground">
          <MarkdownText markdown={title} inline />
        </h3>
        <MarkdownText markdown={description} className="mb-4 leading-relaxed text-muted-foreground" />

        <div className="flex flex-wrap items-center gap-4">
          {level.length > 0 && (
            <div className="meta-chip-list" aria-label={`${code} levels`}>
              {level.map((levelValue) => (
                <Chip
                  key={levelValue}
                  className={`meta-chip`}
                  icon={<SchoolIcon />}
                  sx={{
                    "& .MuiChip-icon": {
                      color: courseLevelLabels[levelValue][1],
                      margin: 0,
                    },
                  }}
                  label={courseLevelLabels[levelValue][0]}
                  size="small"
                />
              ))}
            </div>
          )}

          {info && (
            <ExternalLink href={info} className="mono-link">
              <ArticleOutlinedIcon fontSize="inherit" /> Info
            </ExternalLink>
          )}

          {syllabus && (
            <ExternalLink href={syllabus} className="mono-link">
              <ArticleOutlinedIcon fontSize="inherit" /> Syllabus
            </ExternalLink>
          )}

          {materials && (
            <ExternalLink href={materials} className="mono-link">
              <MenuBookOutlinedIcon fontSize="inherit" /> Materials
            </ExternalLink>
          )}
        </div>
      </div>
    </Card>
  );
}
