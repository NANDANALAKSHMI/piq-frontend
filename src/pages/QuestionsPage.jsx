import { useState } from 'react';
import { CircleHelp, Plus, Trash2, TriangleAlert } from 'lucide-react';
import PageHeader from '../components/common/PageHeader.jsx';
import Button from '../components/common/Button.jsx';
import Card from '../components/common/Card.jsx';
import Toggle from '../components/common/Toggle.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import { Tag } from '../components/common/Badge.jsx';
import { useToast } from '../components/common/Toast.jsx';
import QuestionModal from '../features/vendors/QuestionModal.jsx';
import { QUESTION_TYPES } from '../features/vendors/standardQuestions.js';
import useQuestions from '../hooks/useQuestions.js';

const typeLabel = (type) => QUESTION_TYPES.find((t) => t.value === type)?.label ?? type;

/** Questions answered for every vendor (Add vendor form); Yes/No and option questions can filter vendors on New project. */
export default function QuestionsPage() {
  const { questions, loading, error, addQuestion, updateQuestion, removeQuestion } = useQuestions();
  const { showToast } = useToast();
  const [modal, setModal] = useState(false);

  const run = async (action, message) => {
    try {
      await action();
      if (message) showToast(message);
      return true;
    } catch (err) {
      showToast(err.message, { tone: 'error' });
      return false;
    }
  };

  return (
    <div className="flex flex-col gap-5.5">
      <PageHeader
        title="Questions"
        subtitle="Questions you answer for each vendor on the Add vendor form."
        actions={
          <Button variant="primary" icon={Plus} onClick={() => setModal(true)}>
            Add question
          </Button>
        }
      />

      {error && (
        <div role="status" className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <TriangleAlert className="mt-0.5 size-5 shrink-0 text-amber-700" aria-hidden="true" />
          <p className="text-[13px] text-amber-800">{error}</p>
        </div>
      )}

      <Card>
        {!loading && questions.length === 0 ? (
          <EmptyState
            icon={CircleHelp}
            title="No questions yet"
            description="Click “Add question” to create the first one."
          />
        ) : (
          <ul className="flex flex-col gap-2">
            {questions.map((q, index) => (
              <li key={q.id} className="app-row flex items-center gap-3 rounded-xl border py-2.5 pl-4 pr-2">
                <span className="w-6 shrink-0 text-[12.5px] font-semibold text-muted">{index + 1}.</span>
                <div className="min-w-0 flex-1">
                  <p className={`break-words text-sm ${q.active ? '' : 'text-muted line-through'}`}>{q.text}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5">
                    <Tag>{typeLabel(q.type)}</Tag>
                    {q.unit && <span className="text-xs text-muted">in {q.unit}</span>}
                    {q.type === 'options' && <span className="text-xs text-muted">{q.options.join(' · ')}</span>}
                  </div>
                </div>
                <Toggle size="sm" checked={q.active} label={`${q.text} active`} onChange={(active) => run(() => updateQuestion(q.id, { active }))} />
                <button
                  type="button"
                  onClick={() => run(() => removeQuestion(q.id), 'Question removed.')}
                  aria-label={`Remove ${q.text}`}
                  title="Remove"
                  className="grid size-8 place-items-center rounded-lg text-muted transition-colors hover:bg-red-50 hover:text-red-700"
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {modal && (
        <QuestionModal
          takenNames={questions.map((q) => q.text)}
          onClose={() => setModal(false)}
          onSave={async (question) => {
            const saved = await run(() => addQuestion(question), 'Question added.');
            if (saved) setModal(false);
            return saved;
          }}
        />
      )}
    </div>
  );
}
