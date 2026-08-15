export default function Banner({ children }) {
  if (!children) return null;
  return <div className="mb-4 rounded-sm bg-danger-soft px-3.5 py-3 text-[13px] text-danger">{children}</div>;
}
