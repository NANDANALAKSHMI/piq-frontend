import { SelectField } from '../../components/common/FormFields.jsx';
import { FilterDrawerShell } from '../projects/FilterDrawer.jsx';
import { VENDOR_STATUSES } from './vendorStatus.js';
import QuestionFilters from './QuestionFilters.jsx';

/**
 * Vendor filters, same panel as Projects. `filters` = { state, district, city, categoryId, status };
 * `setFilter(key)` returns a change handler; `questionFilters` = [{ questionId, answer }].
 */
export default function VendorFilterDrawer({ open, onClose, onClear, filters, setFilter, options, services, questions, questionFilters, setQuestionFilters }) {
  return (
    <FilterDrawerShell open={open} onClose={onClose} onClear={onClear} label="Filter vendors" applyLabel="Show vendors">
      <SelectField label="State" value={filters.state} onChange={setFilter('state')} placeholder="All states" options={options.state} />
      <SelectField label="District" value={filters.district} onChange={setFilter('district')} placeholder="All districts" options={options.district} />
      <SelectField label="City" value={filters.city} onChange={setFilter('city')} placeholder="All cities" options={options.city} />
      <SelectField label="Service" value={filters.categoryId} onChange={setFilter('categoryId')} placeholder="All services" options={services.map((c) => ({ value: c.id, label: c.name }))} />
      <SelectField label="Status" value={filters.status} onChange={setFilter('status')} placeholder="All statuses" options={VENDOR_STATUSES.map((s) => s.value)} />
      {questions.length > 0 && (
        <div className="flex flex-col gap-2 border-t border-line pt-4">
          <span className="text-[13px] font-semibold">Vendor questions</span>
          <QuestionFilters questions={questions} filters={questionFilters} onChange={setQuestionFilters} />
        </div>
      )}
    </FilterDrawerShell>
  );
}
