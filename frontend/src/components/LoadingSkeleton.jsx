import { motion } from "framer-motion";

/**
 * Loading skeleton components for better UX while data is loading.
 */

export function SkeletonCard() {
  return (
    <div className="glass-card p-5 animate-pulse">
      <div className="flex items-center justify-between mb-4">
        <div
          className="w-10 h-10 rounded-xl"
          style={{ background: "var(--hover-bg)" }}
        />
        <div
          className="w-16 h-5 rounded-full"
          style={{ background: "var(--hover-bg)" }}
        />
      </div>
      <div
        className="h-8 w-20 rounded-lg mb-2"
        style={{ background: "var(--hover-bg)" }}
      />
      <div
        className="h-4 w-28 rounded"
        style={{ background: "var(--hover-bg)" }}
      />
    </div>
  );
}

export function SkeletonChart({ height = 200 }) {
  return (
    <div className="glass-card p-6 animate-pulse">
      <div className="flex items-center justify-between mb-5">
        <div>
          <div
            className="h-5 w-36 rounded-lg mb-2"
            style={{ background: "var(--hover-bg)" }}
          />
          <div
            className="h-3 w-48 rounded"
            style={{ background: "var(--hover-bg)" }}
          />
        </div>
      </div>
      <div
        className="rounded-xl"
        style={{ height, background: "var(--hover-bg)" }}
      />
    </div>
  );
}

export function SkeletonRow() {
  return (
    <div
      className="flex items-center gap-4 px-6 py-4 animate-pulse"
      style={{ borderBottom: "1px solid var(--border-subtle)" }}
    >
      <div
        className="w-9 h-9 rounded-full flex-shrink-0"
        style={{ background: "var(--hover-bg)" }}
      />
      <div className="flex-1 space-y-2">
        <div
          className="h-4 w-32 rounded"
          style={{ background: "var(--hover-bg)" }}
        />
        <div
          className="h-3 w-20 rounded"
          style={{ background: "var(--hover-bg)" }}
        />
      </div>
      <div
        className="h-5 w-24 rounded-full"
        style={{ background: "var(--hover-bg)" }}
      />
      <div
        className="h-2 w-24 rounded-full"
        style={{ background: "var(--hover-bg)" }}
      />
    </div>
  );
}

export function SkeletonTable({ rows = 5 }) {
  return (
    <div className="glass-card overflow-hidden animate-pulse">
      <div
        className="px-6 py-4"
        style={{ borderBottom: "1px solid var(--glass-border)" }}
      >
        <div
          className="h-5 w-40 rounded-lg mb-2"
          style={{ background: "var(--hover-bg)" }}
        />
        <div
          className="h-3 w-60 rounded"
          style={{ background: "var(--hover-bg)" }}
        />
      </div>
      {Array.from({ length: rows }).map((_, i) => (
        <SkeletonRow key={i} />
      ))}
    </div>
  );
}

/**
 * Full page loading state for analytics.
 */
export function AnalyticsLoadingSkeleton() {
  return (
    <div className="flex-1 px-8 py-6 w-full space-y-6">
      {/* Header */}
      <div className="animate-pulse">
        <div
          className="h-7 w-32 rounded-lg mb-2"
          style={{ background: "var(--hover-bg)" }}
        />
        <div
          className="h-4 w-64 rounded"
          style={{ background: "var(--hover-bg)" }}
        />
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {Array.from({ length: 4 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2">
          <SkeletonChart height={240} />
        </div>
        <SkeletonChart height={240} />
      </div>

      {/* Table */}
      <SkeletonTable rows={6} />
    </div>
  );
}
