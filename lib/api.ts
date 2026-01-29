import { Job, JobResponse } from "@/types/job";

const API_URL = "https://www.arbeitnow.com/api/job-board-api";

export const getJobs = async (): Promise<Job[]> => {
  try {
    const res = await fetch(API_URL, {
      next: { revalidate: 3600 }, // Cache for 1 hour
    });

    if (!res.ok) {
      throw new Error("Failed to fetch jobs");
    }

    const json: JobResponse = await res.json();
    return json.data;
  } catch (error) {
    console.error("Error fetching jobs:", error);
    return [];
  }
};

export const getJobBySlug = async (slug: string): Promise<Job | undefined> => {
  const jobs = await getJobs();
  return jobs.find((job) => job.slug === slug);
};
