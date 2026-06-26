import Flow from "@/components/Flow";
import { getPrograms } from "@/lib/programs";
import { getBenefits } from "@/lib/benefits";

export default function Page() {
  const programs = getPrograms();
  const benefits = getBenefits();
  return <Flow programs={programs} benefits={benefits} />;
}
