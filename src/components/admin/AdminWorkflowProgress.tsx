import { Check } from "lucide-react";

const steps = [
  "Customer details",
  "Property info",
  "Upload photos",
  "Summary & review",
  "Choose plan",
  "Payment",
];

export function AdminWorkflowProgress({
  step,
  maxAccessibleStep,
  onStepSelect,
  lockCustomerDetails = false,
}: {
  step: number;
  maxAccessibleStep: number;
  onStepSelect: (step: number) => void;
  lockCustomerDetails?: boolean;
}) {
  return (
    <nav aria-label="Quote creation progress" className="border-b border-slate-200 bg-white px-5 py-4">
      <ol className="mx-auto flex max-w-[1248px] items-start justify-between gap-2 overflow-x-auto">
        {steps.map((label, index) => {
          const number = index;
          const complete = step > number;
          const active = step === number;
          const accessible = number <= maxAccessibleStep && !(lockCustomerDetails && number === 0);

          return (
            <li
              key={label}
              aria-current={active ? "step" : undefined}
              className="flex min-w-[110px] flex-1 items-center gap-2"
            >
              {accessible ? (
                <button
                  type="button"
                  onClick={() => onStepSelect(number)}
                  aria-label={`Go to step ${number}: ${label}`}
                  className="shrink-0 cursor-pointer rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
                >
                  <StepNumber number={number} complete={complete} active={active} />
                </button>
              ) : (
                <StepNumber number={number} complete={complete} active={active} />
              )}
              <span className="min-w-0">
                <span className={`block text-[8px] font-bold uppercase tracking-wide ${active ? "text-[#a04100]" : "text-slate-400"}`}>
                  STEP {number}
                </span>
                <span className={`block truncate text-[10px] font-bold ${active ? "text-[#001332]" : "text-slate-500"}`}>
                  {label}
                </span>
              </span>
              {number < steps.length - 1 && (
                <span
                  aria-hidden="true"
                  className={`h-px min-w-3 flex-1 ${complete ? "bg-emerald-600" : "bg-slate-200"}`}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function StepNumber({
  number,
  complete,
  active,
}: {
  number: number;
  complete: boolean;
  active: boolean;
}) {
  return (
    <span
      className={`grid size-8 place-items-center rounded-full text-xs font-extrabold ${
        complete
          ? "bg-emerald-900 text-white"
          : active
            ? "border-2 border-orange-200 bg-[#ff6900] text-white"
            : "bg-indigo-50 text-slate-500"
      }`}
    >
      {complete ? <Check size={15} aria-hidden="true" /> : number}
    </span>
  );
}
