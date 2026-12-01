import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { HttpsError, onCall } from 'firebase-functions/v2/https';

initializeApp();

const db = getFirestore();

export const inviteStaff = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'Sign in as an administrator to invite staff.');
  }

  const callerSnapshot = await db.doc(`users/${request.auth.uid}`).get();
  if (callerSnapshot.data()?.role !== 'admin') {
    throw new HttpsError('permission-denied', 'Only administrators can invite staff.');
  }

  const email = typeof request.data?.email === 'string'
    ? request.data.email.trim().toLowerCase()
    : '';
  const displayName = typeof request.data?.displayName === 'string'
    ? request.data.displayName.trim()
    : '';
  const role = request.data?.role;

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new HttpsError('invalid-argument', 'Enter a valid email address.');
  }
  if (displayName.length < 2 || displayName.length > 100) {
    throw new HttpsError('invalid-argument', 'Name must be between 2 and 100 characters.');
  }
  if (role !== 'teacher' && role !== 'admin') {
    throw new HttpsError('invalid-argument', 'Invites may only be created for teachers or admins.');
  }

  let invitedUser;
  try {
    invitedUser = await getAuth().createUser({
      email,
      displayName,
      emailVerified: false,
      disabled: false,
    });
  } catch (error) {
    if (error.code === 'auth/email-already-exists') {
      throw new HttpsError('already-exists', 'An account already exists for this email.');
    }
    throw new HttpsError('internal', 'Could not create the invited account.');
  }

  try {
    await db.doc(`users/${invitedUser.uid}`).create({
      email,
      displayName,
      role,
      invitedBy: request.auth.uid,
      createdAt: FieldValue.serverTimestamp(),
    });
  } catch (error) {
    await getAuth().deleteUser(invitedUser.uid);
    throw new HttpsError('internal', 'Could not save the invited user profile.');
  }

  return { uid: invitedUser.uid, email, displayName, role };
});
