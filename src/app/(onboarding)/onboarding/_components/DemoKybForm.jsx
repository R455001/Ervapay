"use client";

import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import Button from "@/components/ui/Button/Button";
import Callout from "@/components/ui/Callout/Callout";
import Checkbox from "@/components/ui/Checkbox/Checkbox";
import Field from "@/components/ui/Field/Field";
import TextInput from "@/components/ui/TextInput/TextInput";
import { saveKybAction } from "@/lib/demo/actions/kyb";
import styles from "./DemoKybForm.module.css";

const digits = (v, n) => v.replace(/\D/g, "").slice(0, n);
const MASKS = {
  ein: (v) => {
    const d = digits(v, 9);
    return d.length > 2 ? `${d.slice(0, 2)}-${d.slice(2)}` : d;
  },
  zip: (v) => digits(v, 5),
  ssn4: (v) => digits(v, 4),
  dob: (v) => {
    const d = digits(v, 8);
    return [d.slice(0, 2), d.slice(2, 4), d.slice(4)].filter(Boolean).join("/");
  },
};

const schema = z.object({
  legalName: z.string().trim().min(2, "Enter the legal business name"),
  ein: z.string().regex(/^\d{2}-\d{7}$/, "Enter the 9-digit EIN"),
  line1: z.string().trim().min(3, "Enter the street address"),
  city: z.string().trim().min(2, "Enter the city"),
  state: z
    .string()
    .trim()
    .regex(/^[A-Za-z]{2}$/, "Use the 2-letter state code"),
  zip: z.string().regex(/^\d{5}$/, "Enter the 5-digit ZIP"),
  owner: z.string().trim().min(2, "Enter the owner's full name"),
  dob: z.string().regex(/^\d{2}\/\d{2}\/\d{4}$/, "Use MM/DD/YYYY"),
  ssn4: z.string().regex(/^\d{4}$/, "Enter the last 4 digits"),
  confirm: z.literal(true, { error: "Confirm the details are correct" }),
});

/**
 * Business verification — demo form. The real app embedded Stripe's onboarding
 * here; this one asks for the same things and "submits" to the mock, which
 * clears the review a few seconds later and opens the wallet.
 */
export default function DemoKybForm() {
  const router = useRouter();
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      legalName: "",
      ein: "",
      line1: "",
      city: "",
      state: "",
      zip: "",
      owner: "",
      dob: "",
      ssn4: "",
      confirm: false,
    },
  });

  async function onSubmit(values) {
    const { confirm: _confirm, ssn4: _ssn4, ...answers } = values;
    const res = await saveKybAction(answers, { submit: true });
    if (res.error) return toast.error(res.error);
    router.push("/onboarding/review");
  }

  const masked = (name, mask, props) => (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <TextInput
          {...props}
          ref={field.ref}
          name={field.name}
          value={field.value}
          onBlur={field.onBlur}
          onChange={(e) => field.onChange(MASKS[mask](e.target.value))}
          inputMode="numeric"
        />
      )}
    />
  );

  return (
    <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
      <Callout>Demo verification — use any made-up details. Nothing is sent anywhere.</Callout>

      <fieldset className={styles.group}>
        <legend className={styles.legend}>Business</legend>
        <div className={styles.grid}>
          <Field label="Legal business name" error={errors.legalName?.message}>
            {(a11y) => <TextInput {...a11y} {...register("legalName")} autoComplete="organization" />}
          </Field>
          <Field label="EIN" hint="9 digits" error={errors.ein?.message}>
            {(a11y) => masked("ein", "ein", { ...a11y, placeholder: "12-3456789" })}
          </Field>
        </div>
      </fieldset>

      <fieldset className={styles.group}>
        <legend className={styles.legend}>Registered address</legend>
        <Field label="Street address" error={errors.line1?.message}>
          {(a11y) => <TextInput {...a11y} {...register("line1")} autoComplete="address-line1" />}
        </Field>
        <div className={styles.grid3}>
          <Field label="City" error={errors.city?.message}>
            {(a11y) => <TextInput {...a11y} {...register("city")} autoComplete="address-level2" />}
          </Field>
          <Field label="State" error={errors.state?.message}>
            {(a11y) => <TextInput {...a11y} {...register("state")} maxLength={2} placeholder="NY" />}
          </Field>
          <Field label="ZIP" error={errors.zip?.message}>
            {(a11y) => masked("zip", "zip", { ...a11y, autoComplete: "postal-code" })}
          </Field>
        </div>
      </fieldset>

      <fieldset className={styles.group}>
        <legend className={styles.legend}>Owner &amp; representative</legend>
        <Field
          label="Full name"
          hint="Someone who owns 25% or more, or runs the business"
          error={errors.owner?.message}
        >
          {(a11y) => <TextInput {...a11y} {...register("owner")} autoComplete="name" />}
        </Field>
        <div className={styles.grid}>
          <Field label="Date of birth" error={errors.dob?.message}>
            {(a11y) => masked("dob", "dob", { ...a11y, placeholder: "MM/DD/YYYY" })}
          </Field>
          <Field label="Last 4 of SSN" error={errors.ssn4?.message}>
            {(a11y) => masked("ssn4", "ssn4", { ...a11y, placeholder: "1234" })}
          </Field>
        </div>
      </fieldset>

      <Controller
        control={control}
        name="confirm"
        render={({ field }) => (
          <div>
            <Checkbox checked={field.value} onChange={field.onChange}>
              I confirm these details are correct and I can act for this business
            </Checkbox>
            {errors.confirm && (
              <p className={styles.error} role="alert">
                {errors.confirm.message}
              </p>
            )}
          </div>
        )}
      />

      <div className={styles.actions}>
        <Button type="submit" size="lg" loading={isSubmitting}>
          Submit for review
        </Button>
      </div>
    </form>
  );
}
