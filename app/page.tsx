import { getJobs } from "@/lib/api";
import JobCard from "@/components/JobCard";
import SearchBar from "@/components/SearchBar";
import FiltersSidebar from "@/components/FiltersSidebar";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{
    search?: string;
    type?: string;
    date?: string;
  }>;
}) {
  const jobs = await getJobs();
  const { search, type, date } = await searchParams;

  let filteredJobs = jobs;

  if (search) {
    const term = search.toLowerCase();
    filteredJobs = filteredJobs.filter((job) => {
      return (
        job.title.toLowerCase().includes(term) ||
        job.company_name.toLowerCase().includes(term) ||
        job.tags.some((tag) => tag.toLowerCase().includes(term)) ||
        job.location.toLowerCase().includes(term)
      );
    });
  }

  if (type) {
    const selectedTypes = type.split(",");
    const typeMap: Record<string, string> = {
      full_time: "Full-time",
      contract: "Contract",
      part_time: "Part-time",
      internship: "Internship",
    };

    filteredJobs = filteredJobs.filter((job) => {
      return selectedTypes.some((t) =>
        job.job_types.some(
          (jt) =>
            jt.toLowerCase() === (typeMap[t]?.toLowerCase() || t.toLowerCase()),
        ),
      );
    });
  }

  if (date) {
    const selectedDates = date.split(",");
    // Calculate current time in seconds (API uses seconds)
    // Using Math.floor to ensure consistent results
    const currentTimeSeconds = Math.floor(new Date().getTime() / 1000);
    let maxSeconds = 0;

    if (selectedDates.includes("month")) maxSeconds = 30 * 24 * 60 * 60;
    else if (selectedDates.includes("week")) maxSeconds = 7 * 24 * 60 * 60;
    else if (selectedDates.includes("24h")) maxSeconds = 24 * 60 * 60;

    if (maxSeconds > 0) {
      filteredJobs = filteredJobs.filter((job) => {
        return currentTimeSeconds - job.created_at <= maxSeconds;
      });
    }
  }

  // Calculate job counts for each type based on current filters (excluding type filter)
  let jobsForCounting = jobs;

  // Apply search filter for counting
  if (search) {
    const term = search.toLowerCase();
    jobsForCounting = jobsForCounting.filter((job) => {
      return (
        job.title.toLowerCase().includes(term) ||
        job.company_name.toLowerCase().includes(term) ||
        job.tags.some((tag) => tag.toLowerCase().includes(term)) ||
        job.location.toLowerCase().includes(term)
      );
    });
  }

  // Apply date filter for counting
  if (date) {
    const selectedDates = date.split(",");
    const currentTimeSeconds = Math.floor(new Date().getTime() / 1000);
    let maxSeconds = 0;

    if (selectedDates.includes("month")) maxSeconds = 30 * 24 * 60 * 60;
    else if (selectedDates.includes("week")) maxSeconds = 7 * 24 * 60 * 60;
    else if (selectedDates.includes("24h")) maxSeconds = 24 * 60 * 60;

    if (maxSeconds > 0) {
      jobsForCounting = jobsForCounting.filter((job) => {
        return currentTimeSeconds - job.created_at <= maxSeconds;
      });
    }
  }

  // Count jobs for each type
  const jobTypeCounts = {
    full_time: jobsForCounting.filter((job) =>
      job.job_types.some((jt) => jt.toLowerCase() === "full-time"),
    ).length,
    contract: jobsForCounting.filter((job) =>
      job.job_types.some((jt) => jt.toLowerCase() === "contract"),
    ).length,
    part_time: jobsForCounting.filter((job) =>
      job.job_types.some((jt) => jt.toLowerCase() === "part-time"),
    ).length,
    internship: jobsForCounting.filter((job) =>
      job.job_types.some((jt) => jt.toLowerCase() === "internship"),
    ).length,
  };

  return (
    <main className="min-h-screen bg-background py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="text-center space-y-4">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-primary/10 text-primary">
            We are hiring
          </span>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground">
            Find your next dream job
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Browse thousands of job openings from top companies and startups.
            Remote, hybrid, or on-site opportunities available.
          </p>
        </div>

        <SearchBar />

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-1 hidden md:block">
            <FiltersSidebar jobTypeCounts={jobTypeCounts} />
          </div>

          <div className="md:col-span-3 space-y-4">
            <div className="flex items-center justify-between pb-4">
              <h2 className="text-2xl font-semibold text-foreground">
                {filteredJobs.length} Jobs{" "}
                <span className="text-muted-foreground font-normal">found</span>
              </h2>
            </div>

            <div className="space-y-4">
              {filteredJobs.length > 0 ? (
                filteredJobs.map((job) => <JobCard key={job.slug} job={job} />)
              ) : (
                <div className="text-center py-12 bg-white rounded-xl border border-dashed border-border">
                  <p className="text-muted-foreground">
                    No jobs found matching your filters.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
