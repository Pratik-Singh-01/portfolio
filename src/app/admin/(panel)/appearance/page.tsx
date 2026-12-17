import { ActionForm } from "@/components/admin/action-form";
import { Button, Field, PageTitle, RadioGroup } from "@/components/admin/fields";
import { requireSession } from "@/lib/auth/server";
import { LIGHT_BG, MIN_CONTRAST, contrastRatio, darkModeAccent } from "@/lib/color";
import { FONT_PRESETS, FONT_PRESET_LABELS } from "@/lib/content/schema";
import { getDraftContent } from "@/lib/content/store";
import { saveAppearanceAction } from "../../actions";

export const instant = false;
export const metadata = { title: "Appearance" };

export default async function AppearancePage() {
  await requireSession();
  const { appearance } = await getDraftContent();
  const ratio = contrastRatio(appearance.accent, LIGHT_BG);
  return (
    <>
      <PageTitle title="Appearance" description="One accent colour, a font pairing and corner style. Visitors can still switch between light and dark." />
      <ActionForm action={saveAppearanceAction} resetKey={JSON.stringify(appearance)} className="max-w-2xl space-y-6">
        <div className="flex flex-wrap items-end gap-6">
          <Field
            label="Accent colour"
            name="accent"
            type="color"
            defaultValue={appearance.accent}
            hint={`Must reach ${MIN_CONTRAST}:1 contrast on white. Current: ${ratio.toFixed(2)}:1.`}
          />
          <div className="flex items-center gap-3 pb-6 text-sm">
            <span className="inline-flex h-9 items-center rounded-card px-3 text-white" style={{ background: appearance.accent }}>
              Light
            </span>
            <span className="inline-flex h-9 items-center rounded-card px-3" style={{ background: darkModeAccent(appearance.accent), color: "#0c0c0e" }}>
              Dark
            </span>
          </div>
        </div>
        <p className="-mt-3 text-xs text-muted">
          Colours that are too light are refused with an explanation. Dark mode uses a lighter shade of your accent automatically.
        </p>
        <RadioGroup
          legend="Default theme for new visitors"
          name="defaultTheme"
          defaultValue={appearance.defaultTheme}
          options={[
            { value: "light", label: "Light" },
            { value: "dark", label: "Dark" },
          ]}
        />
        <RadioGroup
          legend="Fonts"
          name="font"
          defaultValue={appearance.font}
          options={FONT_PRESETS.map((f) => ({ value: f, label: FONT_PRESET_LABELS[f] }))}
        />
        <RadioGroup
          legend="Corner roundness"
          name="radius"
          defaultValue={appearance.radius}
          options={[
            { value: "none", label: "None" },
            { value: "small", label: "Small" },
            { value: "large", label: "Large" },
          ]}
        />
        <Button>Save appearance</Button>
      </ActionForm>
    </>
  );
}
