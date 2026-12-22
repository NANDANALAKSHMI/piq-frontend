import { collection, deleteDoc, doc, onSnapshot, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { db } from './firestore.js';

/**
 * Yes/No questions live in the Firestore `questions` collection — one document per question. Each
 * vendor is answered against them (vendor.answers), and new projects can filter vendors by an answer.
 * Anyone on the team can manage them (see firestore.rules).
 *
 * This module is loaded on demand (dynamic import) so the Firestore SDK stays out of the first page load.
 */
const QUESTIONS = 'questions';

const toQuestion = (snapshot) => {
  const data = snapshot.data();
  return {
    id: snapshot.id,
    text: data.text ?? '',
    type: data.type ?? 'yesno', // yesno | number | text | textarea | options
    unit: data.unit ?? '',
    options: Array.isArray(data.options) ? data.options : [],
    active: data.active !== false,
    order: data.order ?? 0,
  };
};

/** Live list of questions, in the order they were added. */
export function subscribeToQuestions(onChange, onError) {
  return onSnapshot(
    collection(db, QUESTIONS),
    (snapshot) => onChange(snapshot.docs.map(toQuestion).sort((a, b) => a.order - b.order)),
    onError,
  );
}

/** Adds a question and resolves to its id. */
export async function createQuestion({ text, type = 'yesno', unit = '', options = [] }) {
  const ref = doc(collection(db, QUESTIONS));
  await setDoc(ref, { text: text.trim(), type, unit, options, active: true, order: Date.now(), createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
  return ref.id;
}

export function updateQuestion(id, changes) {
  return updateDoc(doc(db, QUESTIONS, id), { ...changes, updatedAt: serverTimestamp() });
}

export function deleteQuestion(id) {
  return deleteDoc(doc(db, QUESTIONS, id));
}
