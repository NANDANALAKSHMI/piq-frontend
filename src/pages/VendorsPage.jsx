import { useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, Pencil, Plus, SearchX, SlidersHorizontal, Truck, TriangleAlert, X } from 'lucide-react';
import PageHeader from '../components/common/PageHeader.jsx';
import Button from '../components/common/Button.jsx';
import Card from '../components/common/Card.jsx';
import { StatusBadge, Tag } from '../components/common/Badge.jsx';
import SearchInput from '../components/common/SearchInput.jsx';
import DataTable from '../components/common/DataTable.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import { useAppData } from '../context/AppDataContext.jsx';
import useServerSearch from '../hooks/useServerSearch.js';
import useServices from '../hooks/useServices.js';
import useQuestions from '../hooks/useQuestions.js';
import { filterableQuestions, matchesAnswers } from '../features/vendors/QuestionFilters.jsx';
import VendorFilterDrawer from '../features/vendors/VendorFilterDrawer.jsx';
import { buildVendorLookups } from '../features/vendors/vendorLookups.js';

const NO_FILTERS = { state: '', district: '', city: '', categoryId: '', status: '' };

const uniqueSorted = (values) => [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b));

/** First two names as tags, then "+N". */
function TagList({ names }) {
  if (!names.length) return <span className="text-muted">—</span>;
  return (
    <div className="flex flex-wrap gap-1.5" title={names.join(', ')}>
      {names.slice(0, 2).map((name) => (
        <Tag key={name}>{name}</Tag>
      ))}
      {names.length > 2 && <Tag className="bg-brand-soft text-brand-ink">+{names.length - 2}</Tag>}
    </div>
  );
}

export default function VendorsPage() {
  const { vendors, vendorsLoading, vendorsError } = useAppData();
  const { services } = useServices();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState(NO_FILTERS);
  const { questions } = useQuestions();
  const [questionFilters, setQuestionFilters] = useState([]);
  const [filterOpen, setFilterOpen] = useState(false);
  const closeFilters = useCallback(() => setFilterOpen(false), []); // stable, so the drawer doesn't re-grab focus on every change

  const lookups = useMemo(() => buildVendorLookups(services), [services]);

  // Location filters only offer places that vendors are actually in, each narrowed by the one before.
  const stateOptions = useMemo(() => uniqueSorted(vendors.map((v) => v.state)), [vendors]);
  const districtOptions = useMemo(
    () => uniqueSorted(vendors.filter((v) => !filters.state || v.state === filters.state).map((v) => v.district)),
    [vendors, filters.state],
  );
  const cityOptions = useMemo(
    () =>
      uniqueSorted(
        vendors.filter((v) => (!filters.state || v.state === filters.state) && (!filters.district || v.district === filters.district)).map((v) => v.city),
      ),
    [vendors, filters.state, filters.district],
  );

  const setFilter = (key) => (e) =>
    setFilters((current) => {
      const next = { ...current, [key]: e.target.value };
      if (key === 'state') Object.assign(next, { district: '', city: '' });
      if (key === 'district') next.city = '';
      return next;
    });

  const { filter: searchFilter } = useServerSearch('vendors', query);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matchesLocally = (v) => `${v.code} ${v.name} ${v.contactPerson} ${v.phone} ${v.email} ${v.city}`.toLowerCase().includes(q);
    return searchFilter(vendors, matchesLocally).filter((v) => {
      if (filters.state && v.state !== filters.state) return false;
      if (filters.district && v.district !== filters.district) return false;
      if (filters.city && v.city !== filters.city) return false;
      if (filters.categoryId && !v.serviceIds.includes(filters.categoryId)) return false;
      if (filters.status && v.status !== filters.status) return false;
      return matchesAnswers(v, questionFilters);
    });
  }, [vendors, filters, questionFilters, query, searchFilter]);

  const answeredQuestions = filterableQuestions(questions);
  const clearField = (...keys) => () => setFilters((current) => ({ ...current, ...Object.fromEntries(keys.map((k) => [k, ''])) }));
  const chips = [
    filters.state && { key: 'state', label: `State: ${filters.state}`, clear: clearField('state', 'district', 'city') },
    filters.district && { key: 'district', label: `District: ${filters.district}`, clear: clearField('district', 'city') },
    filters.city && { key: 'city', label: `City: ${filters.city}`, clear: clearField('city') },
    filters.categoryId && { key: 'category', label: `Service: ${services.find((c) => c.id === filters.categoryId)?.name ?? '—'}`, clear: clearField('categoryId') },
    filters.status && { key: 'status', label: `Status: ${filters.status}`, clear: clearField('status') },
    ...questionFilters
      .filter((f) => f.answer)
      .map((f) => ({
        key: f.questionId,
        label: `${answeredQuestions.find((q) => q.id === f.questionId)?.text ?? 'Question'}: ${f.answer}`,
        clear: () => setQuestionFilters((list) => list.filter((x) => x.questionId !== f.questionId)),
      })),
  ].filter(Boolean);
  const clearAll = () => {
    setFilters(NO_FILTERS);
    setQuestionFilters([]);
    setQuery('');
  };

  const columns = [
    { key: 'code', header: 'Vendor ID', sortable: true, render: (v) => v.code || <span className="text-muted">—</span> },
    {
      key: 'name',
      header: 'Vendor name',
      sortable: true,
      render: (v) => (
        <Button to={`/vendors/${v.id}`} variant="ghost" className="-mx-2 h-auto justify-start px-2 py-1 text-left font-semibold">
          {v.name}
        </Button>
      ),
    },
    { key: 'contactPerson', header: 'Contact person', sortable: true, render: (v) => v.contactPerson || <span className="text-muted">—</span> },
    {
      key: 'phone',
      header: 'Phone',
      render: (v) => (
        <a href={`tel:${v.phone.replace(/\s/g, '')}`} className="hover:text-brand-ink">
          {v.phone}
        </a>
      ),
    },
    { key: 'state', header: 'State', sortable: true, render: (v) => v.state || <span className="text-muted">—</span> },
    { key: 'district', header: 'District', sortable: true, render: (v) => v.district || <span className="text-muted">—</span> },
    { key: 'city', header: 'City', sortable: true, render: (v) => v.city || <span className="text-muted">—</span> },
    { key: 'categories', header: 'Services', render: (v) => <TagList names={lookups.categoryNames(v)} /> },
    { key: 'services', header: 'Sub-services', render: (v) => <TagList names={lookups.serviceNames(v)} /> },
    { key: 'status', header: 'Status', sortable: true, render: (v) => <StatusBadge value={v.status} /> },
    {
      key: 'actions',
      header: <span className="sr-only">Actions</span>,
      render: (v) => (
        <div className="flex justify-end gap-1.5">
          <Button size="sm" icon={Eye} to={`/vendors/${v.id}`} aria-label={`View ${v.name}`}>
            View
          </Button>
          <Button size="sm" variant="ghost" icon={Pencil} to={`/vendors/${v.id}/edit`} aria-label={`Edit ${v.name}`}>
            Edit
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="flex h-full min-h-[34rem] flex-col gap-5.5">
      <PageHeader
        title="Vendors"
        subtitle="Your suppliers: what they provide and where they are."
        actions={
          <Button to="/vendors/new" variant="primary" icon={Plus}>
            Add vendor
          </Button>
        }
      />

      {vendorsError && (
        <div role="status" className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <TriangleAlert className="mt-0.5 size-5 shrink-0 text-amber-700" aria-hidden="true" />
          <div className="text-[13px]">
            <p className="font-semibold text-amber-900">Vendors aren’t connected yet</p>
            <p className="mt-0.5 text-amber-800">{vendorsError}</p>
          </div>
        </div>
      )}

      <Card padded={false} className="flex min-h-0 flex-1 flex-col">
        <div className="flex shrink-0 flex-col gap-2.5 p-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <SearchInput value={query} onChange={setQuery} placeholder="Search ID, name, contact, phone or email" className="w-full sm:w-80" />
            <Button icon={SlidersHorizontal} onClick={() => setFilterOpen(true)} className="relative">
              Filters
              {chips.length > 0 && <span className="absolute -right-1 -top-1 size-2.5 rounded-full bg-gold ring-2 ring-surface" aria-label="Filters are on" />}
            </Button>
          </div>
          {(chips.length > 0 || query.trim()) && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[13px] text-muted">Active filters:</span>
              {chips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  onClick={chip.clear}
                  className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-brand-line bg-brand-soft px-3 text-[13px] font-medium text-brand-ink hover:bg-brand-soft-hover"
                >
                  {chip.label}
                  <X className="size-3.5" aria-label="Remove filter" />
                </button>
              ))}
              <button type="button" onClick={clearAll} className="text-[13px] font-semibold text-brand-ink hover:underline">
                Clear all
              </button>
            </div>
          )}
        </div>
        <div className="flex min-h-0 flex-1 flex-col px-2 pb-4 sm:px-4">
          <DataTable
            fill
            onRowClick={(v) => navigate(`/vendors/${v.id}`)}
            columns={columns}
            rows={rows}
            loading={vendorsLoading}
            pageSize={10}
            minWidth={1180}
            emptyState={
              vendors.length === 0 ? (
                <EmptyState
                  icon={Truck}
                  title="No vendors yet"
                  description="Click “Add vendor” to add your first supplier."
                />
              ) : (
                <EmptyState icon={SearchX} title="No vendors match" description="Try another search or clear the filters." />
              )
            }
          />
        </div>
      </Card>
      <VendorFilterDrawer
        open={filterOpen}
        onClose={closeFilters}
        onClear={() => {
          setFilters(NO_FILTERS);
          setQuestionFilters([]);
        }}
        filters={filters}
        setFilter={setFilter}
        options={{ state: stateOptions, district: districtOptions, city: cityOptions }}
        services={services}
        questions={answeredQuestions}
        questionFilters={questionFilters}
        setQuestionFilters={setQuestionFilters}
      />
    </div>
  );
}
