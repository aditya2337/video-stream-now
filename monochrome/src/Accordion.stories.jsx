import Accordion from "./Accordion";

export default {
  title: "Components/Accordion",
  component: Accordion
};

export function Playground() {
  return (
    <div className="max-w-lg border border-[var(--mono-100)] bg-[var(--mono-0)] p-6">
      <Accordion
        items={[
          {
            title: "How do we keep things monochrome?",
            content: "We rely on carefully tuned gray scales and type hierarchy."
          },
          {
            title: "Do we use rounded corners?",
            content: "No, edges stay crisp for the core system components."
          },
          {
            title: "Can this grow later?",
            content: "Yes, the structure is ready for scale."
          }
        ]}
      />
    </div>
  );
}
