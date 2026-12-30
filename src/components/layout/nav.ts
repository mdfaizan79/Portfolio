export interface NavLink {
  id: string;
  label: string;
  index: string;
}

/** Section order mirrors the page. Header shows the primary four, menu shows all. */
export const SECTION_LINKS: NavLink[] = [
  { id: "experience", label: "Experience", index: "01" },
  { id: "projects", label: "Projects", index: "02" },
  { id: "skills", label: "Skills", index: "03" },
  { id: "education", label: "Education", index: "04" },
  { id: "contact", label: "Contact", index: "05" },
];

export const SECTION_IDS = SECTION_LINKS.map((link) => link.id);

export const HEADER_LINKS: NavLink[] = SECTION_LINKS.filter((link) =>
  ["experience", "projects", "skills", "contact"].includes(link.id),
);
