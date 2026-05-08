"use client";

import { useRef } from "react";
import { Plus, X } from "lucide-react";

const ANGLE_LABELS = ["Front", "Rear", "Left side", "Right side", "Cargo area"];

interface TruckPhoto {
  file: File;
  url: string;
}

interface TruckPhotosProps {
  photos: TruckPhoto[];
  onChange: (photos: TruckPhoto[]) => void;
}

export function TruckPhotos({ photos, onChange }: TruckPhotosProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const incoming = Array.from(e.target.files ?? []);
    const slots = 5 - photos.length;
    const added = incoming.slice(0, slots).map((f) => ({ file: f, url: URL.createObjectURL(f) }));
    onChange([...photos, ...added]);
    e.target.value = "";
  };

  const remove = (i: number) => {
    URL.revokeObjectURL(photos[i].url);
    onChange(photos.filter((_, idx) => idx !== i));
  };

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
        {photos.map((p, i) => (
          <div key={i} className="relative aspect-square rounded-lg overflow-hidden bg-gray-100 border">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.url} alt={ANGLE_LABELS[i]} className="w-full h-full object-cover" />
            <div className="absolute bottom-0 inset-x-0 bg-black/50 text-white text-[10px] text-center py-0.5 truncate px-1">
              {ANGLE_LABELS[i] ?? `Photo ${i + 1}`}
            </div>
            <button
              type="button"
              onClick={() => remove(i)}
              className="absolute top-1 right-1 bg-red-500 hover:bg-red-600 text-white rounded-full p-0.5 transition-colors"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        ))}

        {photos.length < 5 && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="aspect-square rounded-lg border-2 border-dashed border-gray-300 hover:border-brand-400 hover:bg-brand-50 transition-colors flex flex-col items-center justify-center gap-1 text-gray-400 hover:text-brand-500"
          >
            <Plus className="w-5 h-5" />
            <span className="text-[10px] font-medium">{ANGLE_LABELS[photos.length]}</span>
          </button>
        )}
      </div>
      <p className="text-xs text-muted-foreground">{photos.length}/5 — front, rear, both sides, cargo area</p>
      <input ref={inputRef} type="file" accept="image/*" multiple className="hidden" onChange={handleFiles} />
    </div>
  );
}
