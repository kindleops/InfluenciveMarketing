import { principles } from "@/content/principles";
import { SectionHeading } from "@/components/ui/Typography";
import { AmbientGlow, Section } from "@/components/ui/Surface";
import styles from "./PointOfView.module.css";

/** The four rules the work is held to. */
export function PointOfView() {
  return (
    <Section tone="warm" labelledBy="pov-title" className={styles.section}>
      <AmbientGlow color="gold" size={1200} x="30%" y="100%" intensity={0.08} />
      <SectionHeading id="pov-title" title={["Four rules we work by"]} />
      <dl className={styles.principles}>
        {principles.map((p) => (
          <div key={p.title} className={styles.principle}>
            <dt>{p.title}</dt>
            <dd>{p.detail}</dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
