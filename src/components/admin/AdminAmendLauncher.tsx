"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, FilePenLine } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function AdminAmendLauncher() {
  const router = useRouter();
  const [advertisementRef, setAdvertisementRef] = useState("");
  const [error, setError] = useState("");

  function openAmendment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const reference = advertisementRef.trim();
    if (!reference) {
      setError("Enter the advertisement reference to continue.");
      return;
    }

    setError("");
    router.push(`/admin/amend-advertisement?advertisementRef=${encodeURIComponent(reference)}`);
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <span className="grid size-11 place-items-center rounded-xl bg-orange-50 text-[#a04100]">
        <FilePenLine size={21} aria-hidden="true" />
      </span>
      <h2 className="mt-5 text-lg font-extrabold text-[#001332]">Amend an advertisement</h2>
      <p className="mt-2 text-sm leading-6 text-slate-600">
        Enter the reference for an advertisement with reviewer-requested changes.
      </p>
      <form className="mt-5 space-y-3" onSubmit={openAmendment} noValidate>
        <Label htmlFor="admin-advertisement-ref" className="text-xs font-bold text-slate-700">
          Advertisement reference
        </Label>
        <Input
          id="admin-advertisement-ref"
          value={advertisementRef}
          onChange={(event) => {
            setAdvertisementRef(event.target.value);
            if (error) setError("");
          }}
          placeholder="Enter advertisement reference"
          autoComplete="off"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "admin-amend-error" : undefined}
          className="h-11"
        />
        {error && <p id="admin-amend-error" role="alert" className="text-xs text-rose-700">{error}</p>}
        <button
          type="submit"
          className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#ff6900] px-4 py-2.5 text-sm font-extrabold text-white hover:bg-[#e96000] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6900] focus-visible:ring-offset-2"
        >
          Find amendment
          <ArrowRight size={15} aria-hidden="true" />
        </button>
      </form>
    </section>
  );
}
