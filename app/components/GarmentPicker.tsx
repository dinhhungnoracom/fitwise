"use client";

import { useRouter } from "next/navigation";
import { collection, GARMENTS } from "@/lib/catalog";
import type { Garment } from "@/lib/sizing";

type Props = {
  garment: Garment;
  disabled?: boolean;
  onSelect?: (item: Garment) => void;
};

export function GarmentPicker({ garment, disabled, onSelect }: Props) {
  const router = useRouter();
  const group = collection(garment);
  const items = GARMENTS.filter(item => collection(item) === group);
  const pageSize = 4;
  const page = Math.floor(items.findIndex(item => item.id === garment.id) / pageSize);
  const pages = Math.ceil(items.length / pageSize);

  function choose(item: Garment) {
    if (disabled || item.id === garment.id) return;
    if (onSelect) onSelect(item);
    else router.replace(`/demo?garment=${item.id}`, { scroll: false });
  }

  return (
    <div className="picker" role="group" aria-label="Choose a garment">
      <div className="picker-controls">
        {(["Women", "Men"] as const).map(name => (
          <button key={name} type="button" aria-pressed={group === name} disabled={disabled}
            onClick={() => { if (name !== group) choose(GARMENTS.find(item => collection(item) === name)!); }}>
            {name}
          </button>
        ))}
        <button type="button" aria-label="Previous four pieces" disabled={disabled}
          onClick={() => choose(items[((page + pages - 1) % pages) * pageSize])}>‹</button>
        <span aria-live="polite">{page + 1} / {pages}</span>
        <button type="button" aria-label="Next four pieces" disabled={disabled}
          onClick={() => choose(items[((page + 1) % pages) * pageSize])}>›</button>
      </div>
      <div className="rail">
        {items.slice(page * pageSize, (page + 1) * pageSize).map(item => (
          <button key={item.id} type="button" className="garment" aria-pressed={item.id === garment.id}
            disabled={disabled} onClick={() => choose(item)}>
            <img src={`/thumbs/${item.id}.webp`} width="360" height="360" alt="" />
            <span className="garment-meta">
              <strong>{item.title}</strong>
              <span>{item.brand} · ${item.price}</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
