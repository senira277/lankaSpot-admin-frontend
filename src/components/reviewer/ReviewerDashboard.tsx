"use client";

import { useMemo, useState } from "react";
import { ArrowLeft, BadgeCheck, Clock3, Search, ShieldCheck, X } from "lucide-react";
import { TableViewer, type TableViewerColumn } from "./TableViewer";
import { LocalLoader } from "@/components/ui/Loader";
import {
  useGetReviewerQueueQuery,
  useGetReviewerResubmitQueueQuery,
  useLazyGetReviewerAdvertisementQuery,
  useReviewerConfirmationMutation,
  type ReviewerAdvertisementSummary,
} from "@/lib/store/reviewerApi";
import type { ReviewerApprovalStatus } from "@/lib/store/adminFlowTypes";
import { ViewAdvertisement } from "./ViewAdvertisement";

const PAGE_SIZE = 10;
const MAX_REASON_LENGTH = 90;
const EMPTY_ADVERTISEMENTS: ReviewerAdvertisementSummary[] = [];
const readableError = (error: unknown) => {
  if (error && typeof error === "object" && "data" in error) {
    const data = error.data;
    if (data && typeof data === "object" && "message" in data && typeof data.message === "string") return data.message;
    if (data && typeof data === "object" && "error" in data && typeof data.error === "string") return data.error;
  }
  return "The request could not be completed. Please try again.";
};

export function ReviewerDashboard() {
  const [page, setPage] = useState(0);
  const [resubmitPage, setResubmitPage] = useState(0);
  const [activeQueue, setActiveQueue] = useState<"queue" | "resubmit">("queue");
  const [query, setQuery] = useState("");
  const [selectedRef, setSelectedRef] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [actionError, setActionError] = useState("");
  const queue = useGetReviewerQueueQuery({ page, size: PAGE_SIZE });
  const resubmitQueue = useGetReviewerResubmitQueueQuery({ page: resubmitPage, size: PAGE_SIZE });
  const [loadAdvertisement, details] = useLazyGetReviewerAdvertisementQuery();
  const [confirmDecision, decision] = useReviewerConfirmationMutation();
  const activeQuery = activeQueue === "queue" ? queue : resubmitQueue;
  const items = activeQuery.data?.data?.advertisements ?? EMPTY_ADVERTISEMENTS;
  const totalPages = activeQuery.data?.data?.totalPages ?? 0;
  const totalElements = activeQuery.data?.data?.totalElements ?? items.length;
  const filteredItems = useMemo(
    () => items.filter((item) => `${item.advertisementRef} ${item.title} ${activeQueue === "resubmit" ? item.reason ?? "" : ""}`.toLowerCase().includes(query.toLowerCase())),
    [items, query, activeQueue],
  );
  const advertisement = details.data?.data;

  const selectAdvertisement = (item: ReviewerAdvertisementSummary) => {
    setSelectedRef(item.advertisementRef);
    setActionError("");
    void loadAdvertisement(item.advertisementRef, true);
  };

  const handleDecision = async (
    status: "APPROVED" | "REJECTED",
    reason: string,
    mediaReviews: Array<{ id: number; reviewerApprovalStatus: ReviewerApprovalStatus }>,
    quoteReviewerApprovalStatus: ReviewerApprovalStatus,
  ) => {
    if (selectedRef === null) return;
    setActionError("");
    try {
      await confirmDecision({
        advertisementRef: selectedRef,
        status,
        reason,
        media: mediaReviews,
        quote: { reviewerApprovalStatus: quoteReviewerApprovalStatus },
      }).unwrap();
      setNotice(`Advertisement #${selectedRef} ${status.toLowerCase()}.`);
      await Promise.all([queue.refetch(), resubmitQueue.refetch()]);
      setSelectedRef(null);
    } catch (error) {
      setActionError(readableError(error));
      throw error;
    }
  };

  const columns: TableViewerColumn<ReviewerAdvertisementSummary>[] = [
    {
      key: "advertisementRef",
      header: "Advertisement ref",
      render: (item) => <span className="font-bold text-[#a04100]">#{item.advertisementRef}</span>,
      className: "w-[210px]",
    },
    {
      key: "title",
      header: "Advertisement title",
      render: (item) => <span className="font-semibold text-[#001332]">{item.title}</span>,
    },
    ...(activeQueue === "resubmit" ? [{
      key: "reason",
      header: "Resubmission reason",
      render: (item: ReviewerAdvertisementSummary) => {
        const reason = item.reason?.trim() || "No reason provided";
        const truncated = reason.length > MAX_REASON_LENGTH ? `${reason.slice(0, MAX_REASON_LENGTH).trimEnd()}....` : reason;
        return <span title={reason} className="block max-w-[320px] truncate text-rose-700">{truncated}</span>;
      },
    } satisfies TableViewerColumn<ReviewerAdvertisementSummary>] : []),
  ];

  return (
    <div className="min-h-screen bg-[#faf9ff]">
      <main className="page-width py-6 sm:py-9">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4"><div><p className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[.14em] text-[#a04100]"><ShieldCheck size={14} />Trust &amp; safety</p><h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#001332] sm:text-3xl">Reviewer dashboard</h1><p className="mt-1 max-w-2xl text-sm text-slate-500">Review each image, validate property details, then approve or request quote amendments.</p></div><div className="flex items-center gap-2 rounded-xl border border-orange-200 bg-orange-50 px-3 py-2 text-xs font-bold text-[#8a3a00]"><Clock3 size={15} />{totalElements} awaiting review</div></div>
        <section className="mb-6 grid gap-3 sm:grid-cols-3" aria-label="Review queue summary"><Metric label="Awaiting review" value={String(totalElements).padStart(2, "0")} icon={Clock3} tone="bg-orange-50 text-[#a04100]" /><Metric label="Queue status" value={queue.isLoading ? "Loading" : queue.isError ? "Unavailable" : "Live"} icon={BadgeCheck} tone="bg-emerald-50 text-emerald-700" /><Metric label="Review access" value="Secure" icon={ShieldCheck} tone="bg-indigo-50 text-indigo-700" /></section>
        {(notice || actionError || activeQuery.isError) && <div role="status" className={`mb-4 flex items-start justify-between gap-3 rounded-xl border p-3 text-xs font-semibold ${actionError || activeQuery.isError ? "border-rose-200 bg-rose-50 text-rose-800" : "border-emerald-200 bg-emerald-50 text-emerald-800"}`}><span>{actionError || (activeQuery.isError ? readableError(activeQuery.error) : notice)}</span><button type="button" aria-label="Dismiss message" onClick={() => { setNotice(""); setActionError(""); }}><X size={15} /></button>{activeQuery.isError && <button type="button" onClick={() => void activeQuery.refetch()} className="underline">Retry</button>}</div>}

        {selectedRef === null ? (
          <>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div className="flex rounded-xl border border-slate-200 bg-white p-1" role="tablist" aria-label="Advertisement queues"><button type="button" role="tab" aria-selected={activeQueue === "queue"} onClick={() => { setActiveQueue("queue"); setQuery(""); }} className={`rounded-lg px-4 py-2 text-xs font-bold ${activeQueue === "queue" ? "bg-[#001332] text-white" : "text-slate-600 hover:bg-slate-50"}`}>Queue</button><button type="button" role="tab" aria-selected={activeQueue === "resubmit"} onClick={() => { setActiveQueue("resubmit"); setQuery(""); }} className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold ${activeQueue === "resubmit" ? "bg-[#001332] text-white" : "text-slate-600 hover:bg-slate-50"}`}>Resubmit queue{(resubmitQueue.data?.data?.totalElements ?? 0) > 0 && <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-extrabold text-rose-700">{(resubmitQueue.data?.data?.totalElements ?? 0) > 9 ? "9+" : resubmitQueue.data?.data?.totalElements}</span>}</button></div><label className="relative block w-full sm:w-72"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><span className="sr-only">Search advertisements</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by title or reference" className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-xs outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100" /></label></div>
            <TableViewer
              columns={columns}
              rows={filteredItems}
              getRowKey={(item) => item.advertisementRef}
              actionLabel="View advertisement"
              onAction={selectAdvertisement}
              loading={activeQuery.isLoading}
              emptyMessage={activeQueue === "resubmit" ? "There are no advertisements awaiting resubmission review." : "There are no advertisements awaiting review."}
              pagination={{ page: activeQueue === "queue" ? page : resubmitPage, totalPages, disabled: activeQuery.isFetching, onPageChange: (nextPage) => activeQueue === "queue" ? setPage(nextPage) : setResubmitPage(nextPage) }}
            />
          </>
        ) : (
          <>
            <button type="button" onClick={() => { setSelectedRef(null); setActionError(""); }} className="mb-4 inline-flex items-center gap-1.5 rounded-lg px-2 py-2 text-xs font-bold text-slate-600 transition hover:bg-white"><ArrowLeft size={15} />Back to advertisements</button>
            {actionError && <div role="alert" className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-800"><span>{actionError}</span><button type="button" onClick={() => setActionError("")} aria-label="Dismiss error"><X size={15} /></button></div>}
            <section aria-label="Advertisement review details" className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              {details.isFetching ? <LocalLoader className="min-h-[400px]" /> : details.isError ? <div className="grid min-h-[400px] place-items-center p-8 text-center"><div><p className="text-sm font-bold text-rose-700">Could not load advertisement details</p><p className="mt-1 text-xs text-slate-500">{readableError(details.error)}</p><button type="button" onClick={() => void loadAdvertisement(selectedRef, true)} className="mt-3 text-xs font-bold text-[#a04100] underline">Try again</button></div></div> : advertisement && advertisement.advertisementRef === selectedRef ? <ViewAdvertisement key={advertisement.advertisementRef} advertisement={advertisement} busy={decision.isLoading} onConfirmDecision={handleDecision} /> : <div className="grid min-h-[400px] place-items-center text-sm text-slate-500">Select a row to load its details.</div>}
            </section>
          </>
        )}
        <div className="mt-6 flex items-center justify-between border-t border-slate-200 pt-4 text-[10px] text-slate-400"><span>© LankaSpot reviewer tools</span><span className="inline-flex items-center gap-1"><ShieldCheck size={12} />Secure review workspace</span></div>
      </main>
    </div>
  );
}

function Metric({ label, value, icon: Icon, tone }: { label: string; value: string; icon: typeof Clock3; tone: string }) {
  return <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><span className={`grid size-10 shrink-0 place-items-center rounded-xl ${tone}`}><Icon size={18} /></span><div><p className="text-xs font-semibold text-slate-500">{label}</p><p className="mt-0.5 text-xl font-extrabold tracking-tight text-[#001332]">{value}</p></div></div>;
}
