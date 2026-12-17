import { ActionForm } from "@/components/admin/action-form";
import { Button, Checkbox, Field, PageTitle, Panel } from "@/components/admin/fields";
import { RowActions } from "@/components/admin/row-actions";
import { requireSession } from "@/lib/auth/server";
import { getDraftContent } from "@/lib/content/store";
import { saveSkillGroupAction, skillRowAction } from "../../actions";

export const instant = false;
export const metadata = { title: "Skills" };

export default async function SkillsPage() {
  await requireSession();
  const { skills } = await getDraftContent();
  return (
    <>
      <PageTitle title="Skills" description="Groups of skill chips. Chips are comma separated. “Hidden chips” are kept here but not shown until you move them into the visible list." />
      <div className="space-y-6">
        {skills.map((group, index) => (
          <Panel key={group.id}>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-semibold">
                {group.name}
                {!group.visible && <span className="ml-2 text-xs font-normal text-muted">(hidden)</span>}
              </h2>
              <RowActions action={skillRowAction} id={group.id} label={group.name} first={index === 0} last={index === skills.length - 1} />
            </div>
            <ActionForm action={saveSkillGroupAction} resetKey={JSON.stringify(group)} className="space-y-4">
              <input type="hidden" name="id" value={group.id} />
              <Field label="Group name" name="name" idPrefix={group.id} defaultValue={group.name} required maxLength={60} />
              <Field label="Chips" name="items" idPrefix={group.id} defaultValue={group.items.join(", ")} rows={2} />
              <Field label="Hidden chips" name="hiddenItems" idPrefix={group.id} defaultValue={group.hiddenItems.join(", ")} hint="Not shown on the site." />
              <Checkbox label="Show this group on the site" name="visible" idPrefix={group.id} defaultChecked={group.visible} />
              <Button variant="secondary">Save group</Button>
            </ActionForm>
          </Panel>
        ))}
        <Panel title="Add a group">
          <ActionForm action={saveSkillGroupAction} resetOnSuccess className="space-y-4">
            <Field label="Group name" name="name" idPrefix="new" required maxLength={60} />
            <Field label="Chips" name="items" idPrefix="new" rows={2} hint="Comma separated." />
            <Button>Add group</Button>
          </ActionForm>
        </Panel>
      </div>
    </>
  );
}
