import { getJobBySlug } from "@/lib/api";
import { notFound } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  MapPin,
  Globe,
  Clock,
  ExternalLink,
} from "lucide-react";

export default async function JobPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const job = await getJobBySlug(slug);

  if (!job) {
    notFound();
  }

  const formatDate = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <main className="min-h-screen bg-background py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <Link
          href="/"
          className="inline-flex items-center text-muted-foreground hover:text-foreground mb-8 transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
          Back to Jobs
        </Link>

        <div className="bg-white rounded-xl border border-border overflow-hidden shadow-sm">
          {/* Header Section */}
          <div className="p-6 md:p-8 border-b border-border bg-muted/30">
            <div className="flex flex-col md:flex-row md:items-start gap-6">
              <div className="w-20 h-20 rounded-xl bg-white border border-border shadow-sm flex items-center justify-center text-primary font-bold text-3xl flex-shrink-0">
                {job.company_name.charAt(0)}
              </div>

              <div className="flex-grow space-y-4">
                <div>
                  <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
                    {job.title}
                  </h1>
                  <div className="flex items-center gap-2 text-muted-foreground font-medium text-lg">
                    <Building2 className="w-5 h-5" />
                    <span>{job.company_name}</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1.5 bg-white border border-border px-3 py-1.5 rounded-full shadow-sm">
                    <MapPin className="w-4 h-4 text-primary" />
                    <span>{job.location}</span>
                  </div>
                  {job.remote && (
                    <div className="flex items-center gap-1.5 bg-emerald-50 border border-emerald-100 px-3 py-1.5 rounded-full text-emerald-700 shadow-sm">
                      <Globe className="w-4 h-4" />
                      <span>Remote</span>
                    </div>
                  )}
                  <div className="flex items-center gap-1.5 bg-white border border-border px-3 py-1.5 rounded-full shadow-sm">
                    <Clock className="w-4 h-4 text-amber-500" />
                    <span>Posted {formatDate(job.created_at)}</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-2">
                  {job.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-primary/10 text-primary uppercase tracking-wide"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex-shrink-0 pt-2 hidden md:block">
                <a
                  href={job.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center px-6 py-3 rounded-lg bg-primary text-secondary font-semibold hover:bg-primary/90 transition-colors shadow-sm hover:shadow-md"
                >
                  Apply Now
                  <ExternalLink className="w-4 h-4 ml-2" />
                </a>
              </div>
            </div>
          </div>

          {/* Content Section */}
          <div className="p-6 md:p-8">
            <div
              className="prose prose-slate max-w-none 
                prose-headings:font-bold prose-headings:text-foreground
                prose-p:text-muted-foreground prose-p:leading-relaxed
                prose-a:text-primary prose-a:no-underline hover:prose-a:underline
                prose-strong:text-foreground prose-strong:font-semibold
                prose-ul:list-disc prose-ul:pl-5 prose-ul:my-4
                prose-li:text-muted-foreground prose-li:my-1
             "
            >
              <div dangerouslySetInnerHTML={{ __html: job.description }} />
            </div>
          </div>

          {/* Mobile Apply Button (Sticky or Bottom) */}
          <div className="p-6 border-t border-border bg-muted/30 md:hidden">
            <a
              href={job.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center w-full px-6 py-3 rounded-lg bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-colors shadow-sm"
            >
              Apply for this position
              <ExternalLink className="w-4 h-4 ml-2" />
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}
