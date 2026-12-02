import type { UploadedAdvertMediaDTO } from "@/lib/store/adminFlowTypes";
import { PhotoUploader } from "../PhotoUploader";

const cardClass =
  "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6";

type PhotoUploadStepProps = {
  mode?: "create" | "amend";
  files: File[];
  previews: string[];
  primaryIndex: number;
  existingMedia: UploadedAdvertMediaDTO[];
  savedPrimaryId: number | null;
  onAdd: (files: File[]) => void;
  onRemove: (index: number) => void;
  onPrimaryChange: (index: number) => void;
  onRemoveSaved: (mediaId: number) => void;
  onSavedPrimaryChange: (mediaId: number) => void;
};

export function PhotoUploadStep({
  mode = "create",
  files,
  previews,
  primaryIndex,
  existingMedia,
  savedPrimaryId,
  onAdd,
  onRemove,
  onPrimaryChange,
  onRemoveSaved,
  onSavedPrimaryChange,
}: PhotoUploadStepProps) {
  return (
    <section className={cardClass}>
      <div className="mb-5">
        <p className="text-[9px] font-extrabold tracking-wide text-[#a04100]">
          {mode === "amend" ? "ADVERTISEMENT AMENDMENT" : "STEP 2 OF 6"}
        </p>

        <h1 className="mt-1 text-2xl font-extrabold text-[#001332]">
          {mode === "amend" ? "Amend advertisement photos" : "Upload photos & floor media"}
        </h1>

        <p className="mt-2 max-w-2xl text-xs leading-5 text-slate-500">
          {mode === "amend"
            ? "Approved photos are locked. Upload replacement images for rejected photos, following the reviewer’s reason, and change only what was requested."
            : "Add clear photos of the rooms, entrance, bathroom, kitchen, and utility meters. Choose one image as the cover photo."}
        </p>
      </div>

      <PhotoUploader
        files={files}
        previews={previews}
        primaryIndex={primaryIndex}
        existingMedia={existingMedia}
        savedPrimaryId={savedPrimaryId}
        maxFiles={6}
        maxSizeMB={5}
        onAdd={onAdd}
        onRemove={onRemove}
        onPrimaryChange={onPrimaryChange}
        onRemoveSaved={onRemoveSaved}
        onSavedPrimaryChange={onSavedPrimaryChange}
        amendmentMode={mode === "amend"}
        title="Choose property photos"
        description="JPG, PNG, or WebP · Up to 6 photos · Drag & Drop supported"
      />
    </section>
  );
}
