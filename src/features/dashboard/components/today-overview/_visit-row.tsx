type Props = {
  clientName: string;
  clientIcon?: string;
  address?: string;
  start: string;
  end: string;
  onClick: () => void;
};

export default function VisitRow({
  clientName,
  clientIcon,
  address,
  start,
  end,
  onClick,
}: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${start} 到 ${end} ${clientName}，調整時段`}
      className="flex w-full items-center gap-3 rounded-lg border border-line bg-secondary p-3 text-left transition-colors hover:bg-tertiary"
    >
      <div className="w-14 shrink-0 text-center">
        <div className="text-lg font-extrabold leading-tight">{start}</div>
        <div className="text-sm text-muted-foreground">{end}</div>
      </div>

      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-card p-1">
        {clientIcon ? (
          <div className={`${clientIcon} h-full w-full`} />
        ) : (
          <div className="font-bold">{clientName[0]}</div>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="truncate text-base font-bold">{clientName}</div>
        {address && (
          <div className="truncate text-sm text-muted-foreground">
            {address}
          </div>
        )}
      </div>

      <span className="icon-[material-symbols--edit-outline-rounded] shrink-0 text-lg text-muted-foreground" />
    </button>
  );
}
