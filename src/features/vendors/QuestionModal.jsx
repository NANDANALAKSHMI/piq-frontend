import { useState } from 'react';
import { Check, X } from 'lucide-react';
import Button from '../../components/common/Button.jsx';
import Modal from '../../components/common/Modal.jsx';
import { SelectField, TextField } from '../../components/common/FormFields.jsx';
import { ListInput } from '../services/ServiceModals.jsx';
import { QUESTION_TYPES } from './standardQuestions.js';

/** Add a question: its wording, how it is answered, and (for numbers / options) the unit or the choices. */
export default function QuestionModal({ onClose, onSave, takenNames }) {
  const [text, setText] = useState('');
  const [type, setType] = useState('yesno');
  const [unit, setUnit] = useState('');
  const [options, setOptions] = useState([]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const save = async () => {
    const wording = text.trim();
    const problem = !wording
      ? 'Type the question.'
      : takenNames.some((n) => n.trim().toLowerCase() === wording.toLowerCase())
        ? 'This question already exists.'
        : type === 'options' && options.length < 2
          ? 'Add at least two options.'
          : '';
    setError(problem);
    if (problem) return;
    setSaving(true);
    if (!(await onSave({ text: wording, type, unit: type === 'number' ? unit.trim() : '', options: type === 'options' ? options : [] }))) setSaving(false);
  };

  return (
    <Modal
      open
      onClose={saving ? () => {} : onClose}
      title="Add question"
      description="It appears on every Add vendor form."
      footer={
        <>
          <Button onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button variant="primary" icon={Check} onClick={save} disabled={saving}>
            {saving ? 'Saving…' : 'Add question'}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <TextField label="Question" required autoFocus value={text} onChange={(e) => setText(e.target.value)} placeholder="e.g. Provides delivery?" error={error} />
        <SelectField label="Answer type" value={type} onChange={(e) => setType(e.target.value)} options={QUESTION_TYPES} />

        {type === 'number' && <TextField label="Unit (optional)" value={unit} onChange={(e) => setUnit(e.target.value)} placeholder="e.g. days, years" className="sm:max-w-xs" />}

        {type === 'options' && (
          <div>
            <p className="mb-1.5 text-xs font-semibold text-muted">Options</p>
            <ListInput label="New option" placeholder="Type an option, then press Enter" takenNames={options} onAdd={(option) => setOptions((list) => [...list, option])} />
            {options.length > 0 && (
              <ul className="mt-3 flex flex-wrap gap-2">
                {options.map((option) => (
                  <li key={option} className="inline-flex items-center gap-1 rounded-full bg-navy py-1 pl-3 pr-1 text-[13px] font-medium text-white dark:bg-navy-3">
                    {option}
                    <button
                      type="button"
                      onClick={() => setOptions((list) => list.filter((o) => o !== option))}
                      className="grid size-5 place-items-center rounded-full hover:bg-white/20"
                      aria-label={`Remove ${option}`}
                    >
                      <X className="size-3" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
