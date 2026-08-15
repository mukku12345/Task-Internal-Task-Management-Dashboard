export default function Spinner() {
  return (
    <div className="flex items-center justify-center p-10">
      <div
        className="h-[18px] w-[18px] animate-spin rounded-full border-2 border-border-strong border-t-accent"
        role="status"
        aria-label="Loading"
      />
    </div>
  );
}
