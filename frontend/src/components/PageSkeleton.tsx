
interface PageSkeletonProps {
  showHeader?: boolean;
  sections?: number;
}

function PageSkeleton({
  showHeader = true,
  sections = 3,
}: PageSkeletonProps) {
  return (
    <div className="min-h-screen bg-white animate-pulse">
      {/* Optional Header */}
      {showHeader && (
        <header className="h-16 border-b border-slate-100 px-4 sm:px-8 flex items-center justify-between">
          <div className="h-7 w-28 bg-slate-200 rounded-lg" />

          <div className="flex items-center gap-4">
            <div className="h-8 w-8 bg-slate-100 rounded-full" />
            <div className="h-8 w-8 bg-slate-100 rounded-full" />
            <div className="h-8 w-8 bg-slate-100 rounded-full" />
          </div>
        </header>
      )}

      {/* Generic Page Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-12">

        {/* Page Heading */}
        <div className="space-y-4 max-w-xl">
          <div className="h-3 w-28 bg-slate-200 rounded" />
          <div className="h-9 w-3/4 bg-slate-200 rounded-lg" />
          <div className="h-3 w-full bg-slate-100 rounded" />
          <div className="h-3 w-2/3 bg-slate-100 rounded" />
        </div>

        {/* Generic Content Sections */}
        {Array.from({ length: sections }).map((_, index) => (
          <section key={index} className="space-y-5">

            {/* Section Heading */}
            <div className="space-y-2">
              <div className="h-6 w-48 bg-slate-200 rounded-lg" />
              <div className="h-3 w-64 max-w-full bg-slate-100 rounded" />
            </div>

            {/* Content Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {Array.from({ length: 4 }).map((_, cardIndex) => (
                <div
                  key={cardIndex}
                  className="rounded-xl border border-slate-100 p-4 space-y-4"
                >
                  <div className="w-full aspect-4/3 bg-slate-100 rounded-lg" />

                  <div className="h-4 w-3/4 bg-slate-200 rounded" />

                  <div className="h-3 w-1/2 bg-slate-100 rounded" />

                  <div className="flex justify-between items-center pt-2">
                    <div className="h-5 w-16 bg-slate-200 rounded" />
                    <div className="h-9 w-9 bg-slate-100 rounded-lg" />
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </main>
    </div>
  );
}

export default PageSkeleton;
