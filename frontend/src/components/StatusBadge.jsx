import { statusColor, statusLabel } from '../constants/taskMeta';

export default function StatusBadge({ status }) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-surface-sunken py-[3px] pl-1.5 pr-2 font-mono text-[11.5px]">
      <span className="h-[7px] w-[7px] rounded-full" style={{ background: statusColor(status) }} />
      {statusLabel(status)}
    </span>
  );
}
