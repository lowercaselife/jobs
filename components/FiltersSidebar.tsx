"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useCallback } from "react";

interface FilterSectionProps {
  title: string;
  paramName: string;
  options: { label: string; value: string; count?: number }[];
  searchParams: URLSearchParams;
  onFilterChange: (name: string, value: string) => void;
}

function FilterSection({
  title,
  paramName,
  options,
  searchParams,
  onFilterChange,
}: FilterSectionProps) {
  return (
    <div className="space-y-3">
      <h3 className="font-semibold text-foreground text-sm">{title}</h3>
      <div className="space-y-2.5">
        {options.map((option) => {
          const currentValues = searchParams.get(paramName)?.split(",") || [];
          const isChecked = currentValues.includes(option.value);

          return (
            <label
              key={option.value}
              className="flex items-center gap-2.5 cursor-pointer group"
            >
              <div className="relative flex items-center">
                <input
                  type="checkbox"
                  className="peer sr-only"
                  checked={isChecked}
                  onChange={() => onFilterChange(paramName, option.value)}
                />
                <div className="h-4 w-4 rounded border-2 border-gray-300 bg-white peer-checked:bg-blue-600 peer-checked:border-blue-600 transition-all flex items-center justify-center">
                  <svg
                    className={`h-2.5 w-2.5 text-white pointer-events-none transition-opacity ${
                      isChecked ? "opacity-100" : "opacity-0"
                    }`}
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </div>
              </div>
              <div className="flex-1 flex items-center justify-between text-sm">
                <span className="text-gray-700 group-hover:text-gray-900 transition-colors">
                  {option.label}
                </span>
                {option.count !== undefined && (
                  <span className="text-xs text-gray-400 font-medium">
                    {option.count}
                  </span>
                )}
              </div>
            </label>
          );
        })}
      </div>
    </div>
  );
}

interface FiltersSidebarProps {
  jobTypeCounts: {
    full_time: number;
    contract: number;
    part_time: number;
    internship: number;
  };
}

export default function FiltersSidebar({ jobTypeCounts }: FiltersSidebarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const createQueryString = useCallback(
    (name: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      const current = params.get(name);

      if (current) {
        const values = current.split(",");
        if (values.includes(value)) {
          const newValues = values.filter((v) => v !== value);
          if (newValues.length > 0) {
            params.set(name, newValues.join(","));
          } else {
            params.delete(name);
          }
        } else {
          params.set(name, [...values, value].join(","));
        }
      } else {
        params.set(name, value);
      }

      return params.toString();
    },
    [searchParams],
  );

  const handleFilterChange = (name: string, value: string) => {
    const queryString = createQueryString(name, value);
    router.push(pathname + "?" + queryString, { scroll: false });
  };

  return (
    <aside className="bg-white rounded-xl border border-gray-100 p-6 space-y-6 sticky top-6">
      <FilterSection
        title="Job Type"
        paramName="type"
        searchParams={searchParams}
        onFilterChange={handleFilterChange}
        options={[
          {
            label: "Full-time",
            value: "full_time",
            count: jobTypeCounts.full_time,
          },
          {
            label: "Contract",
            value: "contract",
            count: jobTypeCounts.contract,
          },
          {
            label: "Part-time",
            value: "part_time",
            count: jobTypeCounts.part_time,
          },
          {
            label: "Internship",
            value: "internship",
            count: jobTypeCounts.internship,
          },
        ]}
      />

      <div className="border-t border-gray-100" />

      <FilterSection
        title="Date Posted"
        paramName="date"
        searchParams={searchParams}
        onFilterChange={handleFilterChange}
        options={[
          { label: "Past 24 hours", value: "24h" },
          { label: "Past week", value: "week" },
          { label: "Past month", value: "month" },
        ]}
      />
    </aside>
  );
}
