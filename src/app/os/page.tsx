import type { Metadata } from "next";
import Desktop from "@/components/os/Desktop";
import Cursor from "@/components/Cursor";
import { getSummary } from "@/lib/summary";

export const metadata: Metadata = {
  title: "AMA-OS · Andre Milan Arañas",
  description:
    "The full portfolio as an operating system: every build, notebook, workflow and role, plus a working shell that queries them.",
  alternates: { canonical: "/os" },
};

export default function OsPage() {
  // Computed here, on the server, so the client shell never has to import the
  // data modules just to count what is in them.
  const summary = getSummary();
  return (
    <>
      <Cursor />
      <Desktop summary={summary} />
    </>
  );
}
