import { MemoryBook } from "@/components/keepsake/memory-book";
import { privateRouteMetadata } from "@/lib/keepers/routes";

export const metadata = privateRouteMetadata;

export default function TestLetters() {
  return <MemoryBook preview />;
}
