import { ContactView } from "@/components/site/views";
import { requireSession } from "@/lib/auth/server";
import { getDraftContent } from "@/lib/content/store";

export const instant = false;

export default async function PreviewContact() {
  await requireSession();
  return <ContactView content={await getDraftContent()} />;
}
