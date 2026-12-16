import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LocalLoader } from "@/components/ui/Loader";
import type { AdminCustomerDetails } from "@/lib/store/adminCreateFlowApi";
import type { AdminCustomerLookupDTO } from "@/lib/store/adminCreateFlowApi";

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function isValidPhone(phoneNumber: string) {
  const digits = phoneNumber.replace(/\D/g, "");
  return digits.length >= 7 && digits.length <= 15;
}

export function AdminCustomerDetailsStep({
  customer,
  onChange,
  lookup,
  selectedIndex,
  onSelectExisting,
  validationAttempted,
}: {
  customer: AdminCustomerDetails;
  onChange: (patch: Partial<AdminCustomerDetails>) => void;
  lookup: { loading: boolean; searchedEmail: string; results: AdminCustomerLookupDTO[]; error: string };
  selectedIndex: number | null;
  onSelectExisting: (customer: AdminCustomerLookupDTO, index: number) => void;
  validationAttempted: boolean;
}) {
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const results = lookup.searchedEmail === customer.customerEmail.trim().toLowerCase() ? lookup.results : [];
  const showManualFields = results.length === 0 && !lookup.loading && (
    lookup.searchedEmail === customer.customerEmail.trim().toLowerCase() || Boolean(lookup.error)
  );
  const emailInvalid = (touched.email || validationAttempted) && !isValidEmail(customer.customerEmail);
  const showNameError = (touched.name || validationAttempted) && !customer.customerName.trim();

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
      <p className="text-[9px] font-extrabold tracking-wide text-[#a04100]">STEP 0 OF 6 · CUSTOMER</p>
      <h1 className="mt-1 text-2xl font-extrabold text-[#001332] sm:text-3xl">Who is this quote for?</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
        Enter the customer&apos;s email to find an existing account, or add their details if no account is found.
      </p>

      <div className="mt-6 max-w-xl">
        <Label htmlFor="admin-customerEmail" className="text-xs font-extrabold text-[#182c49]">
          Email address<span className="ml-1 text-[#ff6900]">*</span>
        </Label>
        <div className="relative">
          <Input
            id="admin-customerEmail"
            name="customerEmail"
            type="email"
            autoComplete="email"
            required
            value={customer.customerEmail}
            onChange={(event) => onChange({ customerEmail: event.target.value, customerName: "", customerPhoneNumber: ["", ""] })}
            placeholder="name@example.com"
            className={`mt-2 h-11 border-slate-200 bg-white text-sm ${emailInvalid ? "border-rose-500 focus-visible:ring-rose-200" : ""}`}
            aria-invalid={emailInvalid}
            onBlur={() => setTouched((current) => ({ ...current, email: true }))}
          />
          {lookup.loading && (
            <div role="status" aria-live="polite" className="absolute inset-x-0 top-full z-20 mt-1 rounded-xl border border-slate-200 bg-white shadow-lg">
              <LocalLoader size="sm" className="min-h-0 py-3" />
              <span className="sr-only">Searching for customer</span>
            </div>
          )}
        </div>
      </div>

      {emailInvalid && <p className="mt-1 text-xs text-rose-700">Enter a valid email address, such as name@example.com.</p>}

      {results.map((result, index) => {
        const isSelected = selectedIndex === index;
        return (
          <button
            key={`${result.customerEmail}-${result.customerName}`}
            type="button"
            onClick={() => onSelectExisting(result, index)}
            aria-pressed={isSelected}
            className={`mt-3 block w-full max-w-xl cursor-pointer rounded-xl border p-4 text-left transition ${isSelected ? "border-indigo-500 bg-indigo-50 ring-2 ring-indigo-100" : "border-slate-200 bg-white hover:border-indigo-300"}`}
          >
            <span className="flex items-start gap-3">
              <span className={`mt-0.5 grid size-4 shrink-0 place-items-center rounded-full border ${isSelected ? "border-indigo-600 bg-indigo-600 text-white" : "border-slate-300"}`}>
                {isSelected && <span className="size-1.5 rounded-full bg-white" />}
              </span>
              <span>
                <span className="block text-sm font-bold text-[#182c49]">{result.customerName}</span>
                <span className="mt-1 block text-xs text-slate-600">{result.customerEmail}</span>
                <span className="mt-1 block text-xs text-slate-600">Phone numbers</span>
                <ul className="mt-1 list-inside list-disc text-xs text-slate-600">
                  {result.customerPhoneNumber.map((phoneNumber, index) => <li key={`${phoneNumber}-${index}`}>{phoneNumber}</li>)}
                </ul>
                <span className="mt-2 block text-[11px] font-semibold text-indigo-700">{isSelected ? "Selected existing account" : "Select this account"}</span>
              </span>
            </span>
          </button>
        );
      })}

      {lookup.error && !lookup.loading && (
        <p role="alert" className="mt-2 max-w-xl text-xs text-rose-700">{lookup.error} You can enter the customer details manually.</p>
      )}

      {showManualFields && (
        <div className="mt-4 grid max-w-xl gap-5 sm:grid-cols-2">
          <div>
            <Label htmlFor="admin-customerName" className="text-xs font-extrabold text-[#182c49]">Customer name<span className="ml-1 text-[#ff6900]">*</span></Label>
            <Input id="admin-customerName" name="customerName" autoComplete="name" required value={customer.customerName}
              aria-invalid={showNameError}
              onBlur={() => setTouched((current) => ({ ...current, name: true }))}
              onChange={(event) => onChange({ customerName: event.target.value })} placeholder="Enter the customer's full name" className={`mt-2 h-11 border-slate-200 bg-white text-sm ${showNameError ? "border-rose-500 focus-visible:ring-rose-200" : ""}`} />
            {showNameError && <p className="mt-1 text-xs text-rose-700">Customer name is required.</p>}
          </div>
          {[0, 1].map((index) => {
            const phone = customer.customerPhoneNumber[index] ?? "";
            const phoneInvalid = Boolean(phone.trim()) && !isValidPhone(phone);
            const phoneRequiredMissing = index === 0 && !phone.trim();
            const showPhoneError = (touched[`phone-${index}`] || validationAttempted) && (phoneInvalid || phoneRequiredMissing);
            return (
              <div key={index}>
                <Label htmlFor={`admin-customerPhoneNumber-${index + 1}`} className="text-xs font-extrabold text-[#182c49]">
                  Phone number {index + 1}{index === 0 && <span className="ml-1 text-[#ff6900]">*</span>}
                </Label>
                <Input id={`admin-customerPhoneNumber-${index + 1}`} name={`customerPhoneNumber-${index + 1}`} type="tel" autoComplete="tel" required={index === 0} value={phone}
                  aria-invalid={showPhoneError}
                  onBlur={() => setTouched((current) => ({ ...current, [`phone-${index}`]: true }))}
                  onChange={(event) => onChange({ customerPhoneNumber: customer.customerPhoneNumber.map((phoneNumber, phoneIndex) => phoneIndex === index ? event.target.value : phoneNumber) })}
                  placeholder="+94 77 123 4567" className={`mt-2 h-11 border-slate-200 bg-white text-sm ${showPhoneError ? "border-rose-500 focus-visible:ring-rose-200" : ""}`} />
                {showPhoneError && phoneInvalid && (
                  <p className="mt-1 text-xs text-rose-700">Enter a phone number containing 7 to 15 digits.</p>
                )}
                {showPhoneError && phoneRequiredMissing && (
                  <p className="mt-1 text-xs text-rose-700">Primary phone number is required.</p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {showManualFields && <p className="mt-3 text-xs text-slate-500">Use a phone number containing 7 to 15 digits.</p>}
      <p className="mt-5 rounded-xl bg-indigo-50 p-4 text-xs leading-5 text-slate-600">
        Customer details are used for this quote and are not displayed in the public property listing.
      </p>
    </section>
  );
}
