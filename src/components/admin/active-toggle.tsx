import { SwitchField } from "@/components/admin/switch-field";

export function ActiveToggle({ defaultChecked = true }: { defaultChecked?: boolean }) {
  return (
    <SwitchField
      name="active"
      defaultChecked={defaultChecked}
      title="Show on the public site"
      description="Off hides this entry without deleting it."
    />
  );
}
