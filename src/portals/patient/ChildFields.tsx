import { Field, Input, Select } from "@/shared/components";
import { today } from "@/shared/lib/dates";
import type { Gender } from "@/shared/types";

export interface ChildForm {
  name: string;
  dob: string;
  gender: Gender;
}

/** The questions about a child, for the sign-up and for "Add a child". */
export function ChildFields({
  value,
  onChange,
}: {
  value: ChildForm;
  onChange: (value: ChildForm) => void;
}) {
  return (
    <>
      <Field label="Child's name" hint="Use an invented name.">
        <Input
          value={value.name}
          onChange={(e) => onChange({ ...value, name: e.target.value })}
          placeholder="e.g. Tumaini Mfano"
          autoComplete="off"
          maxLength={60}
        />
      </Field>
      <Field
        label="Date of birth"
        hint="Visits before today show as overdue until a clinic confirms them."
      >
        <Input
          type="date"
          value={value.dob}
          max={today()}
          onChange={(e) => onChange({ ...value, dob: e.target.value })}
        />
      </Field>
      <Field label="Gender">
        <Select
          value={value.gender}
          onChange={(e) =>
            onChange({ ...value, gender: e.target.value as Gender })
          }
        >
          <option value="female">Female</option>
          <option value="male">Male</option>
        </Select>
      </Field>
    </>
  );
}
