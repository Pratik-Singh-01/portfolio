import { notFound } from "next/navigation";
import { ActionForm } from "@/components/admin/action-form";
import { Button, Checkbox, Field, PageTitle, Panel } from "@/components/admin/fields";
import { RowActions } from "@/components/admin/row-actions";
import { requireSession } from "@/lib/auth/server";
import { LISTS, isListKey, itemLabel, type ListField } from "@/lib/content/lists";
import { getDraftContent } from "@/lib/content/store";
import { listRowAction, saveListItemAction } from "../../../actions";

export const instant = false;
export const metadata = { title: "Lists" };

function ListFields({ fields, item, idPrefix }: { fields: ListField[]; item?: Record<string, unknown>; idPrefix: string }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {fields.map((field) => (
        <Field
          key={field.name}
          label={field.label}
          name={field.name}
          idPrefix={idPrefix}
          defaultValue={(item?.[field.name] as string | undefined) ?? ""}
          required={field.required}
          maxLength={field.max}
          placeholder={field.placeholder}
          hint={field.hint}
          rows={field.multiline ? 3 : undefined}
          className={field.multiline || field.name === "title" ? "sm:col-span-2" : undefined}
        />
      ))}
    </div>
  );
}

export default async function ListPage({ params }: PageProps<"/admin/lists/[collection]">) {
  await requireSession();
  const { collection } = await params;
  if (!isListKey(collection)) notFound();
  const config = LISTS[collection];
  const draft = await getDraftContent();
  const items = draft[collection] as unknown as (Record<string, unknown> & { id: string; visible: boolean })[];

  return (
    <>
      <PageTitle title={config.title} description={config.description} />
      <div className="space-y-6">
        {items.length === 0 && <p className="text-sm text-muted">{config.emptyHint}</p>}
        {items.map((item, index) => {
          const label = itemLabel(item);
          return (
            <Panel key={item.id}>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-semibold">
                  {label}
                  {!item.visible && <span className="ml-2 text-xs font-normal text-muted">(hidden)</span>}
                </h2>
                <RowActions
                  action={listRowAction}
                  id={item.id}
                  label={label}
                  first={index === 0}
                  last={index === items.length - 1}
                  visible={item.visible}
                  extraFields={{ collection }}
                />
              </div>
              <ActionForm action={saveListItemAction} resetKey={JSON.stringify(item)} className="space-y-4">
                <input type="hidden" name="collection" value={collection} />
                <input type="hidden" name="id" value={item.id} />
                <ListFields fields={config.fields} item={item} idPrefix={item.id} />
                <Checkbox label="Show on the site" name="visible" idPrefix={item.id} defaultChecked={item.visible} />
                <Button variant="secondary">Save</Button>
              </ActionForm>
            </Panel>
          );
        })}
        <Panel title={`Add ${config.itemName === "achievement" ? "an" : "a"} ${config.itemName}`}>
          <ActionForm action={saveListItemAction} resetOnSuccess className="space-y-4">
            <input type="hidden" name="collection" value={collection} />
            <ListFields fields={config.fields} idPrefix="new" />
            <Button>Add</Button>
          </ActionForm>
        </Panel>
      </div>
    </>
  );
}
