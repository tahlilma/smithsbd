"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

export function SortSelect({ value }: { value: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  return (
    <label className="flex items-center gap-2 text-[12.5px]">
      <span className="sr-only">Sort products</span>
      <select
        className="input !min-h-10 !w-[136px] !py-1 !text-[12.5px] sm:!w-auto lg:!min-h-9"
        value={value}
        onChange={(e) => {
          const q = new URLSearchParams(sp.toString());
          if (e.target.value) q.set("sort", e.target.value);
          else q.delete("sort");
          q.delete("page");
          router.push(pathname + (q.toString() ? "?" + q : ""), { scroll: false });
        }}
      >
        <option value="">Featured</option>
        <option value="name">Name A–Z</option>
        <option value="price-asc">Price: low to high</option>
        <option value="price-desc">Price: high to low</option>
      </select>
    </label>
  );
}
