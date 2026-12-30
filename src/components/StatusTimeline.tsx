import { CheckCircle2, Clock } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { COMPLAINT_STATUS_ORDER, getStatusStyle } from '../services/workflow';
import type { ComplaintStatus, PublicTimelineItem } from '../types/complaint';

export function StatusTimeline({
  currentStatus,
  timeline,
}: {
  currentStatus: ComplaintStatus;
  timeline: PublicTimelineItem[];
}) {
  const { t } = useLanguage();
  const currentIdx = COMPLAINT_STATUS_ORDER.indexOf(currentStatus);

  return (
    <div className="space-y-8">
      {/* Workflow Stepper */}
      <div>
        <h4 className="font-display text-sm font-semibold text-white mb-4">
          Workflow Progress
        </h4>
        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {COMPLAINT_STATUS_ORDER.map((step, idx) => {
            const isCompleted = idx <= currentIdx;
            const isCurrent = step === currentStatus;
            const style = getStatusStyle(step);

            return (
              <li
                key={step}
                className={`flex items-center gap-3 rounded-lg border p-3 transition-colors ${
                  isCurrent
                    ? `${style.bgColor} ${style.borderColor} ${style.textColor} font-semibold`
                    : isCompleted
                    ? 'border-emerald-800/80 bg-emerald-950/40 text-zinc-100'
                    : 'border-zinc-800 bg-zinc-900/60 text-zinc-400'
                }`}
              >
                {isCompleted ? (
                  <CheckCircle2
                    className={`h-4 w-4 shrink-0 ${
                      isCurrent ? 'text-sky-400' : 'text-emerald-400'
                    }`}
                    aria-hidden="true"
                  />
                ) : (
                  <Clock className="h-4 w-4 shrink-0 text-zinc-500" aria-hidden="true" />
                )}
                <span className="text-xs sm:text-sm leading-snug">{t.statuses[step]}</span>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Audit History Timeline */}
      <div>
        <h4 className="font-display text-sm font-semibold text-white mb-4">
          {t.track.timelineTitle}
        </h4>
        {timeline.length === 0 ? (
          <p className="text-sm text-zinc-400">No history entries recorded yet.</p>
        ) : (
          <ol className="space-y-4">
            {timeline.map((entry, idx) => {
              const formattedTime = entry.timestampIso
                ? new Intl.DateTimeFormat('en-IN', {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  }).format(new Date(entry.timestampIso))
                : 'Recorded';
              const style = getStatusStyle(entry.status);

              return (
                <li
                  key={`${entry.timestampIso}-${idx}`}
                  className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400">
                    <span className={`font-semibold ${style.textColor}`}>
                      {t.statuses[entry.status]}
                    </span>
                    <span className="font-mono tabular-nums">{formattedTime}</span>
                  </div>
                  <p className="mt-1.5 text-sm text-zinc-200">{entry.remarks}</p>
                  <p className="mt-1 text-xs text-zinc-400">
                    Authorized by: <span className="font-medium text-zinc-200">{entry.updatedBy}</span>
                  </p>
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </div>
  );
}
