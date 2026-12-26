import { SelectControl } from '../../components/common/FormFields.jsx';
import { Chip } from '../../components/common/Tabs.jsx';

/** Yes/No and multiple-choice questions can filter vendors by their answers. */
export const filterableQuestions = (questions) => questions.filter((q) => q.active && (q.type === 'yesno' || q.type === 'options'));

/** A vendor passes when it answered every picked question the picked way. `filters` = [{ questionId, answer }]. */
export const matchesAnswers = (vendor, filters) => filters.every((f) => !f.answer || vendor.answers?.[f.questionId] === f.answer);

/** Pick any number of questions and an answer for each; pair with `matchesAnswers`. */
export default function QuestionFilters({ questions, filters, onChange }) {
  const available = questions.filter((q) => !filters.some((f) => f.questionId === q.id));
  const setAnswer = (questionId, answer) => onChange(filters.map((f) => (f.questionId === questionId ? { ...f, answer } : f)));
  return (
    <div className="flex flex-col gap-2">
      {filters.map(({ questionId, answer }) => {
        const question = questions.find((q) => q.id === questionId);
        if (!question) return null;
        return (
          <div key={questionId} className="flex flex-wrap items-center gap-2">
            <span className="min-w-0 flex-1 text-[13px] font-semibold text-ink">{question.text}</span>
            {question.type === 'yesno' ? (
              ['Yes', 'No'].map((a) => (
                <Chip key={a} active={answer === a} onClick={() => setAnswer(questionId, a)}>
                  {a}
                </Chip>
              ))
            ) : (
              <SelectControl
                aria-label={`Answer: ${question.text}`}
                value={answer}
                onChange={(e) => setAnswer(questionId, e.target.value)}
                placeholder="Any answer"
                options={question.options}
                className="w-full sm:w-48"
              />
            )}
            <button type="button" aria-label={`Remove filter: ${question.text}`} onClick={() => onChange(filters.filter((f) => f.questionId !== questionId))} className="px-1 text-[16px] text-muted hover:text-ink">
              ×
            </button>
          </div>
        );
      })}
      {available.length > 0 && (
        <SelectControl
          aria-label="Add a question filter"
          value=""
          onChange={(e) => {
            const next = available.find((q) => q.id === e.target.value);
            if (next) onChange([...filters, { questionId: next.id, answer: next.type === 'yesno' ? 'Yes' : '' }]);
          }}
          placeholder={filters.length ? 'Add another question' : 'Filter by question'}
          options={available.map((q) => ({ value: q.id, label: q.text }))}
        />
      )}
    </div>
  );
}
