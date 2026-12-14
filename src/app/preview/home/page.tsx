import { HomeView } from "@/components/stage3/home2/HomeView";

export const metadata = { title: "Homepage" };

/* The revised homepage (founder directive F-14D-HOME), hero alternative A.
   B and C live at /preview/home/hero/b and /c; the superseded Stage 3
   homepage is kept at /preview/home-stage3 for comparison. */
export default function HomePreview() {
  return <HomeView hero="a" />;
}
