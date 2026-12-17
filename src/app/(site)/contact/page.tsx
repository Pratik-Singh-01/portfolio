import type { Metadata } from "next";
import { ContactView } from "@/components/site/views";
import { getPublishedContent } from "@/lib/content/store";

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getPublishedContent();
  return { title: "Contact", description: `How to contact ${profile.name}.`, alternates: { canonical: "/contact" } };
}

export default async function ContactPage() {
  return <ContactView content={await getPublishedContent()} />;
}
