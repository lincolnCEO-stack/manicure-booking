"use client";

export function DashboardSkeleton() {
  return (
    <div className="w-full flex flex-col gap-8 animate-pulse">
      {/* Header Skeleton */}
      <div className="w-full flex items-center justify-between border-b border-theme-border/20 pb-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-theme-muted/30" />
          <div className="flex flex-col gap-2">
            <div className="h-6 w-48 bg-theme-muted/30 rounded-lg" />
            <div className="h-4 w-32 bg-theme-muted/20 rounded-md" />
          </div>
        </div>
        <div className="h-10 w-28 bg-theme-muted/30 rounded-xl" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Side: Stats & Info */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="p-6 rounded-[28px] bg-white border border-theme-border/20 h-64 flex flex-col gap-4">
            <div className="h-5 w-32 bg-theme-muted/30 rounded-md" />
            <div className="h-14 w-full bg-theme-muted/20 rounded-2xl" />
            <div className="h-8 w-2/3 bg-theme-muted/20 rounded-md" />
            <div className="h-4 w-full bg-theme-muted/10 rounded-md mt-auto" />
          </div>
        </div>

        {/* Right Side: Bookings & History */}
        <div className="lg:col-span-8 flex flex-col gap-8">
          {/* Next Bookings Grid */}
          <div className="flex flex-col gap-4">
            <div className="h-5 w-48 bg-theme-muted/30 rounded-md" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[...Array(2)].map((_, i) => (
                <div key={i} className="p-6 rounded-[28px] bg-white border border-theme-border/20 h-44 flex flex-col gap-3">
                  <div className="h-5 w-36 bg-theme-muted/30 rounded-md" />
                  <div className="h-4 w-24 bg-theme-muted/20 rounded-md" />
                  <div className="h-8 w-full bg-theme-muted/15 rounded-xl mt-auto" />
                </div>
              ))}
            </div>
          </div>

          {/* History Skeleton */}
          <div className="flex flex-col gap-4">
            <div className="h-5 w-40 bg-theme-muted/30 rounded-md" />
            <div className="p-6 rounded-[28px] bg-white border border-theme-border/20 flex flex-col gap-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="w-full flex items-center justify-between py-3 border-b border-theme-border/10 last:border-0">
                  <div className="h-4 w-32 bg-theme-muted/20 rounded-md" />
                  <div className="h-4 w-24 bg-theme-muted/20 rounded-md" />
                  <div className="h-7 w-20 bg-theme-muted/30 rounded-lg" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
