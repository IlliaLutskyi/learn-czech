"use client";
import { Controller, useForm } from "react-hook-form";
import { LoginSchema } from "../schemas/login.schema";
import { Login } from "../schemas/login.schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "@/components/ui/input";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useSignIn } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { toast } from "@/components/ui/toast";

const LoginForm = () => {
  const { signIn, fetchStatus } = useSignIn();
  const router = useRouter();
  const { handleSubmit, control, formState } = useForm({
    resolver: zodResolver(LoginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(data: Login) {
    const { error } = await signIn.password({
      emailAddress: data.email,
      password: data.password,
    });

    if (error)
      return toast.add({
        description: error?.message,
      });

    if (signIn.status == "complete")
      return await signIn.finalize({
        navigate: ({ decorateUrl, session }) => {
          if (session?.currentTask) return;

          const url = decorateUrl("/");
          if (url.startsWith("http")) {
            window.location.href = url;
            return;
          }

          router.push("/");
        },
      });
    console.log(signIn.status);
    if (signIn.status == "needs_client_trust") {
      await signIn.emailCode.sendCode({ emailAddress: data.email });
      router.push("verify");
    }
    if (signIn.status == "needs_second_factor") return router.push("/verify");
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-6 w-1/2 m-auto p-4"
    >
      <h1 className="font-bold text-center">Login</h1>

      <section className="flex flex-col gap-2">
        <Controller
          control={control}
          name="email"
          render={({ field, fieldState }) => {
            return (
              <div>
                <Field>
                  <FieldLabel htmlFor="email">Email</FieldLabel>
                  <Input type="email" {...field} id="email" />
                  {fieldState.error && (
                    <FieldError>{fieldState.error.message}</FieldError>
                  )}
                </Field>
              </div>
            );
          }}
        />

        <Controller
          control={control}
          name="password"
          render={({ field, fieldState }) => {
            return (
              <div>
                <Field>
                  <FieldLabel htmlFor="password">Password</FieldLabel>
                  <Input type="password" {...field} id="password" />
                  {fieldState.error && (
                    <FieldError>{fieldState.error.message}</FieldError>
                  )}
                </Field>
              </div>
            );
          }}
        />
      </section>

      <Button
        type="submit"
        disabled={formState.isSubmitting || fetchStatus == "fetching"}
      >
        {formState.isSubmitting || fetchStatus == "fetching" ? (
          <Spinner />
        ) : (
          "Submit"
        )}
      </Button>
    </form>
  );
};

export default LoginForm;
