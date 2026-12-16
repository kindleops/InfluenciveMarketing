import Link from "next/link";
import { Disclosure } from "@/components/kit/Kit";
import { archivo } from "@/components/stage3/fonts";
import { Button } from "@/components/ui/Button";
import { CreativeBoard } from "./CreativeBoard";
import s from "./hero.module.css";

/** The paid media hero: the offer on the left, the ads themselves on the right. */
export function PaidMediaHero({ start }: { start: string }) {
  return (
    <section className={`${s.hero} ${archivo.variable}`} aria-labelledby="paid-media-title">
      <div className={s.wrap}>
        <div className={s.copy}>
          <h1 id="paid-media-title" className={s.h1}>
            Paid media <span>that answers to revenue.</span>
          </h1>
          <p className={s.lead}>We make the ads, run search, social and shopping as one budget, and move spend weekly toward what your sales data says is working.</p>
          <div className={s.actions}>
            <Button href={start} arrow>
              Start a project
            </Button>
            <Link href="#how" className={s.link}>
              How it runs
            </Link>
          </div>
        </div>
        <div className={s.demo}>
          <CreativeBoard />
          <Disclosure>Example data. Hesper is a fictional company.</Disclosure>
        </div>
      </div>
    </section>
  );
}
