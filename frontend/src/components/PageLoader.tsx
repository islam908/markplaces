/**
 * Unified full-page loading spinner — displayed while lazy-loaded routes are
 * fetched and as a general page-level loading indicator.
 * Matches the initial HTML loader in index.html for a seamless transition.
 * No logo — just a simple spinner + text.
 */
const PageLoader = () => (
  <div
    dir="rtl"
    className="min-h-screen flex items-center justify-center bg-background"
  >
    <div className="flex flex-col items-center gap-4">
      <div className="w-10 h-10 rounded-full border-3 border-muted animate-spin border-t-primary" />
      <span className="text-sm text-muted-foreground font-medium">جاري التحميل...</span>
    </div>
  </div>
);

export default PageLoader;
