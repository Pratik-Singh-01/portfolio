import { ActionForm } from "@/components/admin/action-form";
import { Button, Checkbox, PageTitle } from "@/components/admin/fields";
import { requireSession } from "@/lib/auth/server";
import { getDraftContent } from "@/lib/content/store";
import { saveFeaturesAction } from "../../actions";

export const instant = false;
export const metadata = { title: "Motion and extras" };

export default async function ExtrasPage() {
  await requireSession();
  const { features } = await getDraftContent();
  return (
    <>
      <PageTitle
        title="Motion and extras"
        description="Optional interactive touches. Visitors who prefer reduced motion never see animations, whatever is set here. Rotating phrases and stats are on the Home page screen."
      />
      <ActionForm action={saveFeaturesAction} resetKey={JSON.stringify(features)} className="max-w-2xl space-y-4">
        <Checkbox label="Animations" name="animations" defaultChecked={features.animations} hint="Scroll reveals, page transitions, counters, card hovers and filter reordering." />
        <Checkbox label="Cursor glow" name="cursorGlow" defaultChecked={features.cursorGlow} hint="A soft accent glow that follows the mouse on desktop." />
        <Checkbox label="Keyboard shortcuts" name="shortcuts" defaultChecked={features.shortcuts} hint="g then p: projects · t: theme · /: search projects · ?: help." />
        <Checkbox label="Basketball easter egg" name="easterEgg" defaultChecked={features.easterEgg} hint="Pressing b bounces a basketball along the bottom of the screen once." />
        <Button>Save</Button>
      </ActionForm>
    </>
  );
}
