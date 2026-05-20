import { CourseCard, PageHeader } from "@/components/shared";
import { getCourses, getWebsiteSection } from "@/lib/data";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Teaching",
  description: "Courses taught by Prof. Sneha Goenka at Princeton University.",
};

export default function TeachingPage() {
  const courses = getCourses();
  const intro = getWebsiteSection("teaching-intro");

  return (
    <div className="animate-fade-in">
      <PageHeader
        title={intro?.title?.trim() || "Teaching"}
        description={intro?.description?.trim() || "Courses taught by Prof. Sneha Goenka at Princeton University."}
      />

      <div className="space-y-8">
        {courses.map((course) => (
          <CourseCard key={course.id} course={course} />
        ))}
      </div>
    </div>
  );
}
