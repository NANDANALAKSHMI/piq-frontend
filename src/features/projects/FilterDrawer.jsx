import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import Button from '../../components/common/Button.jsx';
import { SelectField } from '../../components/common/FormFields.jsx';
import { Chip } from '../../components/common/Tabs.jsx';
import { cn } from '../../utils/formatters.js';

/**
 * Off-canvas filter panel that slides in from the right. Filters apply as you change them.
 * `filters` = { city, service, staff, due, questionId, answer }; `setFilters(patch)` merges a change.
 */
export default function FilterDrawer({ open, onClose, filters, setFilters, onClear, cityOptions, services, members, dueOptions, questions }) {
  const panelRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    panelRef.current?.focus();
    const onKey = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  const question = questions.find((q) => q.id === filters.questionId);

  return (
    <div className={cn('fixed inset-0 z-50', open ? 'visible' : 'invisible')} aria-hidden={!open}>
      <div className={cn('absolute inset-0 bg-navy/50 transition-opacity duration-300', open ? 'opacity-100' : 'opacity-0')} onClick={onClose} />
      <aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Filter projects"
        tabIndex={-1}
        className={cn(
          'absolute inset-y-0 right-0 flex w-[min(24rem,100vw)] flex-col border-l border-line bg-surface shadow-2xl outline-none transition-transform duration-300 ease-out',
          open ? 'translate-x-0' : 'translate-x-full',
        )}
      >
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
          <h2 className="text-lg font-semibold">Filters</h2>
          <button type="button" onClick={onClose} aria-label="Close filters" className="rounded-lg p-1.5 text-muted hover:bg-slate-100">
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <div className="scrollbar-thin flex flex-1 flex-col gap-4 overflow-y-auto px-5 py-5">
          <SelectField label="City" value={filters.city} onChange={(e) => setFilters({ city: e.target.value })} placeholder="All cities" options={cityOptions} />
          <SelectField label="Service" value={filters.service} onChange={(e) => setFilters({ service: e.target.value })} placeholder="All services" options={services.map((s) => ({ value: s.id, label: s.name }))} />
          <SelectField label="Assigned staff" value={filters.staff} onChange={(e) => setFilters({ staff: e.target.value })} placeholder="Anyone" options={members.map((m) => ({ value: m.id, label: m.name }))} />
          <SelectField label="Due date" value={filters.due} onChange={(e) => setFilters({ due: e.target.value })} options={dueOptions} />

          {questions.length > 0 && (
            <div className="flex flex-col gap-3 border-t border-line pt-4">
              <SelectField
                label="Vendor question"
                value={filters.questionId}
                onChange={(e) => setFilters({ questionId: e.target.value, answer: questions.find((q) => q.id === e.target.value)?.type === 'yesno' ? 'Yes' : '' })}
                placeholder="Any question"
                options={questions.map((q) => ({ value: q.id, label: q.text }))}
                hint="Shows projects that use a vendor who gave this answer."
              />
              {question?.type === 'yesno' && (
                <div className="flex gap-2">
                  {['Yes', 'No'].map((answer) => (
                    <Chip key={answer} active={filters.answer === answer} onClick={() => setFilters({ answer })}>
                      {answer}
                    </Chip>
                  ))}
                </div>
              )}
              {question?.type === 'options' && (
                <SelectField label="Answer" value={filters.answer} onChange={(e) => setFilters({ answer: e.target.value })} placeholder="Any answer" options={question.options} />
              )}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-4">
          <Button onClick={onClear}>Clear all</Button>
          <Button variant="primary" onClick={onClose}>
            Show projects
          </Button>
        </div>
      </aside>
    </div>
  );
}
