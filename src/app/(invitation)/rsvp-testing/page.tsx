import { TestingEntrance } from "@/components/keepsake/testing-entrance";
import { privateRouteMetadata } from "@/lib/keepers/routes";

export const metadata = privateRouteMetadata;

export default function RsvpTesting() {
  return <TestingEntrance />;
}
