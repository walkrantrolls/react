import { useState } from "react";

type AccordionSection = Readonly<{
  value: string;
  title: React.ReactNode;
  contents: React.ReactNode;
}>;

export default function Accordion({
  sections,
}: Readonly<{ sections: ReadonlyArray<AccordionSection> }>) {
  const [openSections, setOpenSections] = useState(new Set<string>());

  const toggle = (value: string) => {
    const newOpenSections = new Set(openSections);
    openSections.has(value)
      ? newOpenSections.delete(value)
      : newOpenSections.add(value);
    setOpenSections(newOpenSections);
  };

  return (
    <div className="accordion">
      {sections.map(({ value, title, contents }) => {
        const isExpanded = openSections.has(value);
        return (
          <div className="accordion__item" key={value}>
            <button
              type="button"
              className="accordion__title"
              onClick={() => toggle(value)}
            >
              {title}
              <span
                aria-hidden={true}
                className={[
                  "accordion__icon",
                  isExpanded && "accordion__icon--rotated",
                ]
                  .filter(Boolean)
                  .join(" ")}
              ></span>
            </button>
            <div className="accordion__content" hidden={!isExpanded}>
              {contents}
            </div>
          </div>
        );
      })}
    </div>
  );
}
