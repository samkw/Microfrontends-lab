type Props = { eyebrow?: string; title: string; description: string };

export function SectionHeading({ eyebrow = "MICROFRONTEND LAB", title, description }: Props) {
  return (
    <div className="section-heading">
      <span className="eyebrow">{eyebrow}</span>
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
  );
}
