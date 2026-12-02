import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { AdminCustomerDetails } from "@/lib/store/adminCreateFlowApi";

const fields: {
  key: keyof AdminCustomerDetails;
  label: string;
  type: "text" | "email" | "tel";
  autocomplete: string;
  placeholder: string;
}[] = [
  {
    key: "customerName",
    label: "Customer name",
    type: "text",
    autocomplete: "name",
    placeholder: "Enter the customer's full name",
  },
  {
    key: "customerEmail",
    label: "Email address",
    type: "email",
    autocomplete: "email",
    placeholder: "name@example.com",
  },
  {
    key: "customerPhoneNumber",
    label: "Phone number",
    type: "tel",
    autocomplete: "tel",
    placeholder: "+94 77 123 4567",
  },
];

function updateCustomerField(
  customer: AdminCustomerDetails,
  key: keyof AdminCustomerDetails,
  value: string,
): AdminCustomerDetails {
  switch (key) {
    case "customerName":
      return { ...customer, customerName: value };
    case "customerEmail":
      return { ...customer, customerEmail: value };
    case "customerPhoneNumber":
      return { ...customer, customerPhoneNumber: value };
    default: {
      const unreachable: never = key;
      throw new Error(`Unsupported customer detail: ${unreachable}`);
    }
  }
}

export function AdminCustomerDetailsStep({
  customer,
  onChange,
}: {
  customer: AdminCustomerDetails;
  onChange: (patch: Partial<AdminCustomerDetails>) => void;
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
      <p className="text-[9px] font-extrabold tracking-wide text-[#a04100]">
        STEP 0 OF 6 · CUSTOMER
      </p>
      <h1 className="mt-1 text-2xl font-extrabold text-[#001332] sm:text-3xl">
        Who is this quote for?
      </h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
        Add the customer&apos;s contact details first. These will be attached to
        the quote when you save the property information.
      </p>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        {fields.map((field) => {
          const id = `admin-${field.key}`;
          return (
            <div key={field.key} className={field.key === "customerName" ? "sm:col-span-2" : ""}>
              <Label htmlFor={id} className="text-xs font-extrabold text-[#182c49]">
                {field.label}
                <span className="ml-1 text-[#ff6900]">*</span>
              </Label>
              <Input
                id={id}
                name={field.key}
                type={field.type}
                autoComplete={field.autocomplete}
                required
                value={customer[field.key]}
                onChange={(event) => onChange(updateCustomerField(customer, field.key, event.target.value))}
                placeholder={field.placeholder}
                className="mt-2 h-11 border-slate-200 bg-white text-sm"
              />
            </div>
          );
        })}
      </div>

      <p className="mt-3 text-xs text-slate-500">
        Use a valid email address and a phone number containing 7 to 15 digits.
      </p>
      <p className="mt-5 rounded-xl bg-indigo-50 p-4 text-xs leading-5 text-slate-600">
        Customer details are used for this quote and are not displayed in the
        public property listing.
      </p>
    </section>
  );
}
