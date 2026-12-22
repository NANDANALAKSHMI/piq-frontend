import { useMemo } from 'react';
import useFirestoreList, { firestoreAction } from './useFirestoreList.js';

/** Firestore helpers load on demand, keeping the SDK out of the first page load. */
const load = () => import('../lib/questions.js');

const actions = {
  addQuestion: firestoreAction(load, 'createQuestion'),
  updateQuestion: firestoreAction(load, 'updateQuestion'),
  removeQuestion: firestoreAction(load, 'deleteQuestion'),
};

/** Live Yes/No questions from Firestore, plus the actions that change them. Actions reject with a readable message. */
export default function useQuestions() {
  const { list, loading, error } = useFirestoreList(load, 'subscribeToQuestions', 'questions');
  return useMemo(() => ({ questions: list, loading, error, ...actions }), [list, loading, error]);
}
