import { Job } from "@/types/job";
import Link from "next/link";
import { MapPin, Building2, Clock, Briefcase } from "lucide-react";

const formatDate = (timestamp: number) => {
  // Check if running on server to avoid hydration mismatch
  // or just return a static format for now, or use a client-side hook
  // For simplicity in this SSR component, we'll try to keep it consistent
  return new Date(timestamp * 1000).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

export default function JobCard({ job }: { job: Job }) {
  return (
    <div className="group relative bg-white p-6 rounded-2xl border border-gray-100 hover:border-gray-200 hover:shadow-xl transition-all duration-300">
      <div className="flex flex-col md:flex-row gap-6 items-start">
        {/* Company Logo Placeholder / Initial */}
        <div className="flex-shrink-0">
          <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 flex items-center justify-center text-blue-600 font-bold text-2xl shadow-sm group-hover:scale-105 transition-transform duration-300">
            {job.company_name.charAt(0)}
          </div>
        </div>

        <div className="flex-grow min-w-0">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div className="space-y-1.5">
              <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-1 pr-4">
                <Link href={`/jobs/${job.slug}`} className="focus:outline-none">
                  <span className="absolute inset-0 z-10" aria-hidden="true" />
                  {job.title}
                </Link>
              </h3>
              <div className="flex items-center gap-2 text-gray-500 font-medium text-sm">
                <Building2 className="w-4 h-4 text-gray-400" />
                <span>{job.company_name}</span>
              </div>
            </div>

            {/* Tags - Desktop: Right aligned, Mobile: Wrap below */}
            {/* Using z-20 to make sure they are clickable if needed, but the whole card is a link currently via absolute inset */}
            {/* Actually if we want individual tag links in future we need to adjust z-index. For now keep simple. */}
            <div className="flex flex-wrap gap-2 md:flex-shrink-0 md:items-start md:justify-end">
              {job.remote && (
                <span className="inline-flex items-center px-3 py-1 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-100/50">
                  Remote
                </span>
              )}
              {job.tags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center px-3 py-1 rounded-lg text-xs font-semibold bg-gray-50 text-gray-600 border border-gray-100 group-hover:bg-gray-100 transition-colors"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-gray-500">
            <div className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-full">
              <MapPin className="w-3.5 h-3.5 text-gray-400" />
              <span className="font-medium">{job.location}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 text-gray-400" />
              <span>{formatDate(job.created_at)}</span>
            </div>
            <div className="flex items-center gap-2">
              <Briefcase className="w-3.5 h-3.5 text-gray-400" />
              {/* Just showing one type for cleaner look or 'Full-time' as default if missing */}
              <span>{job.job_types[0] || "Full-time"}</span>
            </div>
          </div>
        </div>

        {/* Bookmark Icon (Visual only for now) */}
        <div className="absolute top-6 right-6 hidden md:block opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="p-2 rounded-lg bg-gray-50 text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="lucide lucide-bookmark"
            >
              <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}
