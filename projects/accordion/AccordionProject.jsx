import "./AccordionProject.css";

export default function AccordionProject() {
  return (
    <iframe
      className="accordion-project-frame"
      src={`${import.meta.env.BASE_URL}accordion-demo.html`}
      title="Accordion component demo"
    />
  );
}
