import { createRoot } from "react-dom/client";
import Ride from "@/components/ride/Ride";
import { today } from "@/lib/shift/day";
import { jobsFor } from "@/lib/shift/jobs";

createRoot(document.getElementById("root")!).render(<Ride jobs={jobsFor(today())} />);
