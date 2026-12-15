import { HomeView } from "@/components/stage3/home2/HomeView";

export const metadata = { title: "Homepage" };

/* The revised homepage (founder directive F-14D-HOME), hero alternative A.
   B and C live at /preview/home/hero/b and /c. The superseded Stage 3
   homepage (/preview/home-stage3) was retired from the build in Wave 1;
   restore it from git (8ee4138) to compare. */
export default function HomePreview() {
  return <HomeView hero="a" />;
}
