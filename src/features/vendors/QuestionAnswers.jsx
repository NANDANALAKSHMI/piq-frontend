import { SelectControl, TextArea, TextField } from '../../components/common/FormFields.jsx';
import { cn } from '../../utils/formatters.js';

/** The right input for one question: Yes/No buttons, a number, text, a description or a list of options. */
function Answer({ question, value = '', onChange }) {
  const { type, text, options = [], unit } = question;

  if (type === 'yesno') {
    return (
      <div role="radiogroup" aria-label={text} className="inline-flex rounded-[10px] bg-segment p-[3px]">
        {['Yes', 'No'].map((answer) => (
          <button
            key={answer}
            type="button"
            role="radio"
            aria-checked={value === answer}
            onClick={() => onChange(value === answer ? '' : answer)} // clicking the chosen answer clears it
            className={cn('h-8 min-w-14 rounded-lg px-3 text-[13px] font-semibold transition-colors', value === answer ? 'bg-brand text-on-gold shadow-sm' : 'text-muted hover:text-ink')}
          >
            {answer}
          </button>
        ))}
      </div>
    );
  }
  if (type === 'options') {
    return <SelectControl aria-label={text} value={value} onChange={(e) => onChange(e.target.value)} placeholder="Select" options={options} className="w-full" />;
  }
  if (type === 'textarea') {
    return <TextArea aria-label={text} rows={3} value={value} onChange={(e) => onChange(e.target.value)} placeholder="Describe" className="w-full" />;
  }
  return (
    <div className="flex items-center gap-2">
      <TextField
        aria-label={text}
        type={type === 'number' ? 'number' : 'text'}
        min={type === 'number' ? 0 : undefined}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full"
      />
      {unit && <span className="text-[13px] text-muted">{unit}</span>}
    </div>
  );
}

/** One answer per question. `value` = { [questionId]: answer }; an emptied answer is dropped. */
export default function QuestionAnswers({ questions, value, onChange }) {
  const set = (id, answer) => {
    const next = { ...value, [id]: answer };
    if (!String(answer).trim()) delete next[id];
    onChange(next);
  };

  return (
    <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
      {questions.map((q) => (
        <li key={q.id} className={cn('app-row flex flex-col gap-2 rounded-xl border px-3.5 py-3', q.type === 'textarea' && 'md:col-span-2')}>
          <span className="text-[13px] font-semibold">{q.text}</span>
          <Answer question={q} value={value[q.id]} onChange={(answer) => set(q.id, answer)} />
        </li>
      ))}
    </ul>
  );
}
