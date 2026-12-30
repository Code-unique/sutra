"use client";

import { useState } from "react";
import { Search } from "lucide-react";

export type FilterClass = { _id: string; title: string };

export default function GalleryFilters({
  classes,
  onFilterChange,
}: {
  classes: FilterClass[];
  onFilterChange: (f: { query: string; classId: string }) => void;
}) {
  const [query, setQuery] = useState("");
  const [classId, setClassId] = useState("");

  function emit(nextQuery: string, nextClassId: string) {
    onFilterChange({ query: nextQuery, classId: nextClassId });
  }

  return (
    <div className="flex flex-col sm:flex-row gap-3 mb-6">
      <div className="relative flex-1">
        <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          className="input pl-9"
          placeholder="Search caption or author…"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            emit(e.target.value, classId);
          }}
        />
      </div>
      <select
        className="input sm:w-56"
        value={classId}
        onChange={(e) => {
          setClassId(e.target.value);
          emit(query, e.target.value);
        }}
      >
        <option value="">All classes</option>
        {classes.map((c) => (
          <option key={c._id} value={c._id}>
            {c.title}
          </option>
        ))}
      </select>
    </div>
  );
}