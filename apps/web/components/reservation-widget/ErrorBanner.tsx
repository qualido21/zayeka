type ErrorBannerProps = {
  message?: string;
  onRetry?: () => void;
  onTypeInstead?: () => void;
};

export function ErrorBanner({
  message = "I didn't catch that — tap the mic or type below.",
  onRetry,
  onTypeInstead,
}: ErrorBannerProps) {
  return (
    <div
      className="mx-5 mb-2 rounded-sm border border-muted-rose/20 bg-rose-light px-4 py-3 md:mx-6"
      role="alert"
    >
      <p className="font-body text-sm text-charcoal-ink">{message}</p>
      <div className="mt-3 flex flex-wrap gap-3">
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="font-body text-sm font-medium text-muted-rose underline-offset-2 hover:underline"
          >
            Try again
          </button>
        )}
        {onTypeInstead && (
          <button
            type="button"
            onClick={onTypeInstead}
            className="font-body text-sm font-medium text-teal-smoke underline-offset-2 hover:underline"
          >
            Type instead
          </button>
        )}
      </div>
    </div>
  );
}
