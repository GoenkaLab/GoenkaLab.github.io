import { MarkdownText } from "./MarkdownText";

interface PageHeaderProps {
  title: string;
  description?: string;
}

export function PageHeader({ title, description }: PageHeaderProps) {
  return (
    <header className="my-8">
      <h1 className="font-display text-4xl md:text-5xl mb-4 text-accent">
        {title}
      </h1>
      {description && (
        <MarkdownText markdown={description} className="max-w-2xl text-lg text-muted-foreground" />
      )}
    </header>
  );
}
