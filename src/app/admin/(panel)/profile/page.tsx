import { ActionForm } from "@/components/admin/action-form";
import { Button, Field, PageTitle } from "@/components/admin/fields";
import { requireSession } from "@/lib/auth/server";
import { formatLinkLines } from "@/lib/content/form";
import { getDraftContent } from "@/lib/content/store";
import { saveProfileAction } from "../../actions";

export const instant = false;
export const metadata = { title: "Profile" };

export default async function ProfilePage() {
  await requireSession();
  const { profile } = await getDraftContent();
  return (
    <>
      <PageTitle title="Profile" description="Your name, introduction and contact details. Empty fields are hidden on the site." />
      <ActionForm action={saveProfileAction} resetKey={JSON.stringify(profile)} className="max-w-2xl space-y-5">
        <Field label="Name" name="name" defaultValue={profile.name} required maxLength={80} />
        <Field label="Tagline" name="tagline" defaultValue={profile.tagline} maxLength={200} hint="One line under your name." />
        <Field label="About" name="about" defaultValue={profile.about} maxLength={1500} rows={5} hint="Short intro in the hero. Plain text; a blank line starts a new paragraph." />
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Location" name="location" defaultValue={profile.location} maxLength={80} />
          <Field label="Public email" name="email" type="email" defaultValue={profile.email} maxLength={200} hint="Shown as a mailto link. Never add a phone number." />
        </div>
        <Field label="Education" name="education" defaultValue={profile.education} maxLength={200} />
        <Field
          label="Links"
          name="links"
          defaultValue={formatLinkLines(profile.links)}
          rows={4}
          hint="One per line: Label | https://… (only http and https links are accepted)."
        />
        <Button>Save profile</Button>
      </ActionForm>
    </>
  );
}
