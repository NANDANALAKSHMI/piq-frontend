import { auth } from './firebase.js';

/** Asks the server (/api/send-vendor-invite, which uses Resend) to email a vendor that they were added. */
export async function sendVendorInvite({ name, contactPerson, email }) {
  const token = await auth?.currentUser?.getIdToken();
  if (!token) throw new Error('Sign in again to send the invitation.');

  let response;
  try {
    response = await fetch('/api/send-vendor-invite', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ name, contactPerson, email }),
    });
  } catch {
    throw new Error('Could not reach the email service. Check your connection and try again.');
  }
  const result = await response.json().catch(() => null);
  if (!result) throw new Error('The email service is not available here. Restart npm run dev or deploy to Vercel.');
  if (!response.ok || !result.ok) throw new Error(result.error ?? `The email service failed (${response.status}).`);
}
