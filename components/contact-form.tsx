"use client";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { GlassInput } from "@/components/liquid-glass/glass-input";
import { profile } from "@/lib/portfolio";
export function ContactForm() {
  return (
    <form
      className="my-10 grid max-w-xl gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const body =
          String(data.get("message")) +
          "\n\n" +
          data.get("name") +
          "\n" +
          data.get("email");
        window.location.href =
          "mailto:" +
          profile.email +
          "?subject=" +
          encodeURIComponent("Portfolio inquiry from " + data.get("name")) +
          "&body=" +
          encodeURIComponent(body);
      }}
    >
      {(["name", "email"] as const).map((field) => (
        <div key={field} className="grid gap-2">
          <label htmlFor={field} className="capitalize">{field}</label>
          <GlassInput id={field} clearLabel={"Clear " + field}
            required
            name={field}
            autoComplete={field}
            type={field === "email" ? "email" : "text"}
          />
        </div>
      ))}
      <label className="grid gap-2">
        Message
        <textarea
          required
          rows={6}
          name="message"
          className="rounded-lg border border-border p-3"
        />
      </label>
      <GlassButton type="submit" material="tinted" className="w-fit bg-foreground text-background">
        Open email draft ↗
      </GlassButton>
    </form>
  );
}
