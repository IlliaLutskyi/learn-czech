"use client";

import { useSignIn } from "@clerk/nextjs";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { VerifySchema } from "../schemas/verivy.schema";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { useRouter } from "next/navigation";
import { Verify } from "../schemas/verivy.schema";

const VerifyForm = () => {
  const { signIn } = useSignIn();
  const { control, handleSubmit, formState } = useForm({
    resolver: zodResolver(VerifySchema),
  });

  const router = useRouter();

  async function onSubmit(data: Verify) {
    const { error } = await signIn.emailCode.verifyCode({ code: data.code });

    if (error) return toast.add({ description: error.message });

    if (signIn.status == "complete") {
      signIn.finalize({
        navigate: ({ decorateUrl, session }) => {
          if (session.currentTask) {
            console.log(session.currentTask);
            return;
          }

          const url = decorateUrl("/");

          if (url.startsWith("http")) {
            window.location.href = url;
            return;
          }

          return router.push("/");
        },
      });

      toast.add({ description: "Welcome back" });
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-6 w-1/2 m-auto p-4"
    >
      <Controller
        control={control}
        name="code"
        render={({ field, fieldState }) => {
          return (
            <Field>
              <FieldLabel htmlFor="code">Code</FieldLabel>
              <Input {...field} id="code" />
              {fieldState.error && (
                <FieldError>{fieldState.error.message}</FieldError>
              )}
            </Field>
          );
        }}
      />

      <Button type="submit" disabled={formState.isSubmitting}>
        {formState.isSubmitting ? <Spinner /> : "Submit"}
      </Button>
    </form>
  );
};

export default VerifyForm;
