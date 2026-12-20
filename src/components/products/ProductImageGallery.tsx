import React, { useRef, useState } from 'react';
import {
  RiUploadCloud2Line,
  RiDeleteBin6Line,
  RiStarFill,
  RiStarLine,
  RiArrowLeftSLine,
  RiArrowRightSLine,
  RiRefreshLine,
  RiImageAddLine,
  RiErrorWarningLine,
  RiCheckLine,
} from '@remixicon/react';

export interface GalleryImageItem {
  localId: string;
  id?: string; // persisted ProductImage ID
  url: string;
  file?: File;
  fileName: string;
  isPrimary: boolean;
  status: 'queued' | 'uploading' | 'uploaded' | 'error';
  errorMessage?: string;
}

export const PRODUCT_IMAGE_CONFIG = {
  maxImages: 10,
  maxSizeBytes: 5 * 1024 * 1024,
  allowedTypes: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'],
};

interface ProductImageGalleryProps {
  items: GalleryImageItem[];
  onAddFiles: (files: File[]) => void;
  onRemove: (item: GalleryImageItem) => void;
  onSetPrimary: (item: GalleryImageItem) => void;
  onMove: (index: number, direction: -1 | 1) => void;
  onReplace?: (item: GalleryImageItem, file: File) => void;
  onRetry?: (item: GalleryImageItem) => void;
  disabled?: boolean;
}

export const ProductImageGallery: React.FC<ProductImageGalleryProps> = ({
  items,
  onAddFiles,
  onRemove,
  onSetPrimary,
  onMove,
  onReplace,
  onRetry,
  disabled = false,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList || disabled) return;
    setValidationError(null);
    const incoming = Array.from(fileList);
    const valid: File[] = [];
    const errors: string[] = [];

    for (const file of incoming) {
      if (!PRODUCT_IMAGE_CONFIG.allowedTypes.includes(file.type)) {
        errors.push(`"${file.name}" unsupported format (allowed: JPG, PNG, WebP).`);
        continue;
      }
      if (file.size > PRODUCT_IMAGE_CONFIG.maxSizeBytes) {
        errors.push(`"${file.name}" exceeds 5MB limit.`);
        continue;
      }
      const isDuplicate = items.some(
        (it) => it.fileName === file.name && it.file?.size === file.size
      );
      if (isDuplicate) {
        errors.push(`"${file.name}" is already in the gallery.`);
        continue;
      }
      if (items.length + valid.length >= PRODUCT_IMAGE_CONFIG.maxImages) {
        errors.push(`Maximum ${PRODUCT_IMAGE_CONFIG.maxImages} images allowed.`);
        break;
      }
      valid.push(file);
    }

    if (errors.length) {
      setValidationError(errors[0]);
    }
    if (valid.length) {
      onAddFiles(valid);
    }
  };

  return (
    <div className="space-y-3 rounded-xl border border-line p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-bold text-ink uppercase">Product Images &amp; Media</h3>
          <p className="text-[11px] text-ink-muted">
            JPG, JPEG, PNG or WebP up to 5MB each ({items.length}/{PRODUCT_IMAGE_CONFIG.maxImages})
          </p>
        </div>
        <button
          type="button"
          disabled={disabled || items.length >= PRODUCT_IMAGE_CONFIG.maxImages}
          onClick={() => inputRef.current?.click()}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-brand px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-dark disabled:opacity-50"
        >
          <RiUploadCloud2Line className="h-3.5 w-3.5" />
          Browse Images
        </button>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/jpeg,image/jpg,image/png,image/webp"
          className="hidden"
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = '';
          }}
        />
      </div>

      {/* Drag & Drop Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        onClick={() => {
          if (!disabled && items.length < PRODUCT_IMAGE_CONFIG.maxImages) {
            inputRef.current?.click();
          }
        }}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-5 text-center transition ${
          dragging
            ? 'border-brand bg-brand/10'
            : 'border-[#CBD5E1] bg-surface hover:border-brand'
        }`}
      >
        <RiImageAddLine className="h-7 w-7 text-brand" />
        <p className="mt-1.5 text-xs font-semibold text-ink">
          Drag &amp; drop product images here, or click to browse
        </p>
        <p className="mt-0.5 text-[11px] text-ink-muted">
          First image is set as primary by default. You can reorder or change primary anytime.
        </p>
      </div>

      {validationError && (
        <div className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] font-medium text-rose-700">
          <RiErrorWarningLine className="h-4 w-4 shrink-0" />
          <span>{validationError}</span>
        </div>
      )}

      {/* Gallery Grid */}
      {items.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {items.map((item, idx) => (
            <div
              key={item.localId}
              className={`flex flex-col overflow-hidden rounded-xl border bg-white ${
                item.isPrimary ? 'border-brand ring-1 ring-brand' : 'border-line'
              }`}
            >
              <div className="relative aspect-square w-full bg-[#F1F5F9]">
                <img
                  src={item.url}
                  alt={item.fileName}
                  className="h-full w-full object-cover"
                />
                {item.isPrimary && (
                  <span className="absolute top-1.5 left-1.5 inline-flex items-center gap-1 rounded-full bg-brand px-2 py-0.5 text-[10px] font-bold text-white">
                    <RiStarFill className="h-3 w-3" />
                    Primary
                  </span>
                )}
                {item.status === 'uploading' && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/45 text-[11px] font-bold text-white">
                    Uploading...
                  </div>
                )}
                {item.status === 'error' && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-rose-900/75 p-2 text-center text-[10px] font-semibold text-white">
                    <span>Upload Failed</span>
                    {onRetry && (
                      <button
                        type="button"
                        onClick={() => onRetry(item)}
                        className="mt-1 inline-flex cursor-pointer items-center gap-1 rounded bg-white px-2 py-0.5 text-rose-700"
                      >
                        <RiRefreshLine className="h-3 w-3" />
                        Retry
                      </button>
                    )}
                  </div>
                )}
              </div>

              <div className="space-y-2 p-2">
                <div className="flex items-center justify-between gap-1">
                  <p className="truncate text-[11px] font-semibold text-ink" title={item.fileName}>
                    {item.fileName}
                  </p>
                  {item.status === 'uploaded' && (
                    <RiCheckLine className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  )}
                </div>

                <div className="flex items-center justify-between gap-1">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0 || disabled}
                      onClick={() => onMove(idx, -1)}
                      title="Move Left"
                      className="cursor-pointer rounded border border-line p-1 text-ink-muted hover:bg-surface disabled:opacity-30"
                    >
                      <RiArrowLeftSLine className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === items.length - 1 || disabled}
                      onClick={() => onMove(idx, 1)}
                      title="Move Right"
                      className="cursor-pointer rounded border border-line p-1 text-ink-muted hover:bg-surface disabled:opacity-30"
                    >
                      <RiArrowRightSLine className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-1">
                    {!item.isPrimary && (
                      <button
                        type="button"
                        disabled={disabled}
                        onClick={() => onSetPrimary(item)}
                        title="Set as Primary"
                        className="cursor-pointer rounded border border-line p-1 text-brand hover:bg-brand/10"
                      >
                        <RiStarLine className="h-3.5 w-3.5" />
                      </button>
                    )}

                    {onReplace && item.id && (
                      <label
                        title="Replace Image"
                        className="cursor-pointer rounded border border-line p-1 text-ink-muted hover:bg-surface"
                      >
                        <RiRefreshLine className="h-3.5 w-3.5" />
                        <input
                          type="file"
                          accept="image/jpeg,image/jpg,image/png,image/webp"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) onReplace(item, f);
                            e.target.value = '';
                          }}
                        />
                      </label>
                    )}

                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => onRemove(item)}
                      title="Remove Image"
                      className="cursor-pointer rounded border border-rose-200 p-1 text-rose-600 hover:bg-rose-50"
                    >
                      <RiDeleteBin6Line className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
