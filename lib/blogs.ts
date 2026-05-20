import fs from "node:fs";
import path from "node:path";

const BLOGS_DIR = path.join(process.cwd(), "blogs");

export function toSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

/** Returns all blog slugs that have a corresponding .md file. */
export function getAvailableBlogs(): string[] {
  if (!fs.existsSync(BLOGS_DIR)) return [];
  return fs
    .readdirSync(BLOGS_DIR)
    .filter((f) => f.endsWith(".md"))
    .map((f) => f.slice(0, -3));
}

/** Returns raw markdown content for a slug, or null if no file exists. */
export function getBlogContent(slug: string): string | null {
  const file = path.join(BLOGS_DIR, `${slug}.md`);
  if (!fs.existsSync(file)) return null;
  return fs.readFileSync(file, "utf-8");
}
