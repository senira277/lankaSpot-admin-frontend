"use client";

import Image from "next/image";
import {
  Upload,
  AlertCircle,
  Star,
  Trash2,
  Clock3,
} from "lucide-react";
import { useState, type DragEvent } from "react";

import type { UploadedAdvertMediaDTO } from "@/lib/store/adminFlowTypes";

export type PhotoUploaderProps = {
  files: File[];
  previews: string[];
  primaryIndex: number;

  existingMedia?: UploadedAdvertMediaDTO[];
  savedPrimaryId?: number | null;

  maxFiles?: number;
  maxSizeMB?: number;

  onAdd: (files: File[]) => void;
  onRemove: (index: number) => void;
  onPrimaryChange: (index: number) => void;
  onRemoveSaved?: (mediaId: number) => void;
  onSavedPrimaryChange?: (mediaId: number) => void;
  amendmentMode?: boolean;

  disabled?: boolean;
  error?: string;
  title?: string;
  description?: string;
};

export function PhotoUploader({
  files,
  previews,
  primaryIndex,
  existingMedia = [],
  savedPrimaryId = null,
  maxFiles = 6,
  maxSizeMB = 5,
  onAdd,
  onRemove,
  onPrimaryChange,
  onRemoveSaved,
  onSavedPrimaryChange,
  amendmentMode = false,
  disabled = false,
  error,
  title = "Choose property photos",
  description = "JPG, PNG, or WebP · Up to 6 photos",
}: PhotoUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const maxSizeBytes = maxSizeMB * 1024 * 1024;

  const totalPhotoCount = existingMedia.length + files.length;
  const hasCover =
    savedPrimaryId !== null ||
    (files.length > 0 && primaryIndex >= 0 && primaryIndex < files.length) ||
    existingMedia.some((media) => media.primary);

  function processFiles(fileList: FileList | File[] | null) {
    if (!fileList || disabled) return;

    setLocalError(null);

    const validFiles: File[] = [];
    let sizeError = false;
    let typeError = false;

    for (const file of Array.from(fileList)) {
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        typeError = true;
        continue;
      }

      if (file.size > maxSizeBytes) {
        sizeError = true;
        continue;
      }

      validFiles.push(file);
    }

    const availableSlots = Math.max(0, maxFiles - totalPhotoCount);
    const filesToAdd = validFiles.slice(0, availableSlots);

    if (typeError) {
      setLocalError("Only JPG, PNG, and WebP images are supported.");
    } else if (sizeError) {
      setLocalError(
        `Some files were skipped because they exceed the ${maxSizeMB}MB size limit.`
      );
    } else if (validFiles.length > availableSlots) {
      setLocalError(`You can select a maximum of ${maxFiles} photos.`);
    }

    if (availableSlots <= 0) {
      setLocalError(
        `You have reached the maximum limit of ${maxFiles} photos.`
      );
      return;
    }

    if (filesToAdd.length > 0) {
      onAdd(filesToAdd);
    }
  }

  const handleDragOver = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    event.stopPropagation();

    if (!disabled) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);

    if (!disabled && event.dataTransfer.files.length > 0) {
      processFiles(event.dataTransfer.files);
    }
  };

  const activeError = error || localError;

  return (
    <div className="w-full space-y-4">
      <label
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`flex min-h-44 flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 text-center transition-colors ${
          disabled
            ? "cursor-not-allowed bg-slate-100 opacity-60"
            : "cursor-pointer"
        } ${
          isDragging
            ? "border-orange-400 bg-orange-50/60"
            : "border-indigo-200 bg-indigo-50/40 hover:border-orange-300"
        }`}
      >
        <span className="grid size-12 place-items-center rounded-2xl bg-white text-[#a04100] shadow-sm">
          <Upload size={20} aria-hidden="true" />
        </span>

        <strong className="mt-3 text-sm font-extrabold text-[#001332]">
          {title}
        </strong>

        <span className="mt-1 text-[10px] text-slate-500">
          {description}
        </span>

        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          disabled={disabled}
          onChange={(event) => {
            processFiles(event.currentTarget.files);
            event.currentTarget.value = "";
          }}
          className="sr-only"
        />
      </label>

      {activeError && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl bg-rose-50 p-3 text-xs text-rose-600"
        >
          <AlertCircle size={16} className="shrink-0" />
          <span>{activeError}</span>
        </div>
      )}

      {/* Previously uploaded photos */}
      {existingMedia.length > 0 && (
        <section className="space-y-3">
          <h3 className="text-xs font-extrabold text-[#001332]">
            Saved photos
          </h3>

          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {existingMedia.map((media) => {
              const removalRequested =
                media.mediaStatus === "REQUESTED_DELETION";
              const isApproved = amendmentMode && media.reviewerApprovalStatus === "APPROVED";
              const isRejected = amendmentMode && (
                media.reviewerApprovalStatus === "REJECTED" ||
                media.mediaStatus === "REJECTED"
              );

              const isPrimary = !isRejected && !removalRequested && (
                savedPrimaryId !== null
                  ? savedPrimaryId === media.id
                  : media.primary
              );

              return (
                <li
                  key={media.id}
                  className={`relative overflow-hidden rounded-xl border bg-white shadow-sm ${
                    isPrimary
                      ? "border-orange-400 ring-1 ring-orange-200"
                      : isRejected
                        ? "border-rose-300"
                        : "border-slate-200"
                  } ${removalRequested ? "opacity-70" : ""} ${isRejected ? "bg-slate-100" : ""}`}
                >
                  <div className="relative aspect-[4/3] bg-slate-100">
                    {media.url && (
                      <Image
                        src={media.url}
                        alt="Saved property photo"
                        fill
                        unoptimized
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                        className={`object-cover ${
                          removalRequested || isRejected ? "grayscale" : ""
                        }`}
                      />
                    )}
                    {isRejected && <div aria-hidden="true" className="absolute inset-0 bg-slate-900/20" />}
                    {amendmentMode && media.reviewerApprovalStatus && (
                      <span className={`absolute right-2 top-2 inline-flex items-center rounded-full px-2 py-1 text-[9px] font-extrabold shadow ${isRejected ? "bg-rose-700 text-white" : isApproved ? "bg-emerald-700 text-white" : "bg-slate-700 text-white"}`}>
                        {media.reviewerApprovalStatus === "APPROVED" ? "Approved · locked" : media.reviewerApprovalStatus === "REJECTED" ? "Rejected" : "In review"}
                      </span>
                    )}
                  </div>

                  {amendmentMode && isRejected && !isApproved ? (
                    <div className="p-2">
                      <div className="rounded-lg bg-rose-50 px-2 py-2 text-[10px] font-bold leading-4 text-rose-800">
                        This rejected photo will be deleted automatically within 30 days.
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2 p-2">
                      <button
                        type="button"
                        disabled={disabled || isPrimary || removalRequested || !onSavedPrimaryChange}
                        onClick={() => onSavedPrimaryChange?.(media.id)}
                        className="flex w-full items-center justify-center gap-1 rounded-lg border border-slate-200 px-2 py-1.5 text-[10px] font-bold text-[#001332] hover:bg-orange-50 disabled:cursor-default disabled:opacity-60"
                      >
                        <Star size={12} className={isPrimary ? "fill-orange-400 text-orange-500" : ""} />
                        {isPrimary ? "Cover photo" : "Set as cover"}
                      </button>
                      {!isApproved && (removalRequested ? (
                        <div className="flex items-center gap-1 rounded-lg bg-amber-50 px-2 py-2 text-[10px] font-bold text-amber-800">
                          <Clock3 size={12} />
                          Removal requested
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={disabled || !onRemoveSaved}
                          onClick={() => onRemoveSaved?.(media.id)}
                          className="flex w-full items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-[10px] font-bold text-rose-600 hover:bg-rose-50 disabled:opacity-50"
                        >
                          <Trash2 size={12} />
                          Request removal
                        </button>
                      ))}
                    </div>
                  )}

                  {isPrimary && !removalRequested && (
                    <span className="absolute left-2 top-2 rounded bg-[#001332]/90 px-2 py-1 text-[8px] font-bold text-white shadow">
                      COVER PHOTO
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* Newly selected photos that have not been uploaded yet */}
      {files.length > 0 ? (
        <section className="space-y-3">
          <h3 className="text-xs font-extrabold text-[#001332]">
            New photos
          </h3>

          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {files.map((file, index) => {
              const isPrimary =
                savedPrimaryId === null && index === primaryIndex;

              return (
                <li
                  key={`${file.name}-${index}`}
                  className={`relative overflow-hidden rounded-xl border bg-white shadow-sm ${
                    isPrimary
                      ? "border-orange-400 ring-1 ring-orange-200"
                      : "border-slate-200"
                  }`}
                >
                  <div className="relative aspect-[4/3] bg-slate-100">
                    {previews[index] && (
                      <Image
                        src={previews[index]}
                        alt={file.name}
                        fill
                        unoptimized
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                        className="object-cover"
                      />
                    )}
                  </div>

                  <div className="space-y-2 p-2">
                    <span className="block truncate text-[9px] font-semibold text-slate-600">
                      {file.name}
                    </span>

                    <button
                      type="button"
                      disabled={disabled || isPrimary}
                      onClick={() => onPrimaryChange(index)}
                      className="flex w-full items-center justify-center gap-1 rounded-lg border border-slate-200 px-2 py-1.5 text-[10px] font-bold text-[#001332] hover:bg-orange-50 disabled:cursor-default disabled:opacity-100"
                    >
                      <Star
                        size={12}
                        className={
                          isPrimary
                            ? "fill-orange-400 text-orange-500"
                            : ""
                        }
                      />
                      {isPrimary ? "Cover photo" : "Set as cover"}
                    </button>

                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => onRemove(index)}
                      className="w-full text-[10px] font-bold text-rose-600 hover:underline disabled:opacity-50"
                    >
                      Remove
                    </button>
                  </div>

                  {isPrimary && (
                    <span className="absolute left-2 top-2 rounded bg-[#001332]/90 px-2 py-1 text-[8px] font-bold text-white shadow">
                      COVER PHOTO
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ) : existingMedia.length === 0 ? (
        <div className="rounded-xl bg-slate-50 p-5 text-center text-xs text-slate-500">
          No photos added yet. You can continue, but photos make it easier for
          renters to review a property.
        </div>
      ) : null}

      <div className="space-y-1">
        <p className="text-[10px] text-slate-500">
          {totalPhotoCount} of {maxFiles} photos · Max {maxSizeMB}MB per new
          photo.
        </p>

        {!hasCover && totalPhotoCount > 0 && (
          <p className="text-[10px] font-semibold text-amber-700">
            Choose a cover photo before continuing.
          </p>
        )}

        <p className="text-[10px] text-slate-500">
          Use genuine, clear property photos. Avoid watermarks, misleading
          images, and photos showing personal documents.
        </p>
      </div>
    </div>
  );
}
