import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { after, before, beforeEach, test } from 'node:test';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} from '@firebase/rules-unit-testing';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';

const projectId = 'demo-nexgen-erp';
let testEnvironment;

before(async () => {
  testEnvironment = await initializeTestEnvironment({
    projectId,
    firestore: {
      rules: readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8'),
    },
  });
});

after(async () => {
  await testEnvironment?.cleanup();
});

beforeEach(async () => {
  await testEnvironment.clearFirestore();
  await testEnvironment.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    await Promise.all([
      setDoc(doc(db, 'users/admin-1'), { role: 'admin', email: 'admin@example.com' }),
      setDoc(doc(db, 'users/teacher-1'), { role: 'teacher', email: 'teacher@example.com' }),
      setDoc(doc(db, 'users/teacher-2'), { role: 'teacher', email: 'teacher2@example.com' }),
      setDoc(doc(db, 'users/student-1'), {
        role: 'student',
        email: 'student@example.com',
        displayName: 'Student One',
      }),
      setDoc(doc(db, 'users/student-2'), {
        role: 'student',
        email: 'student2@example.com',
        displayName: 'Student Two',
      }),
      setDoc(doc(db, 'courses/course-1'), {
        title: 'Math',
        code: 'MATH-1',
        teacherId: 'teacher-1',
        studentIds: ['student-1'],
        students: [{ uid: 'student-1', name: 'Student One', studentId: 'S-1' }],
      }),
      setDoc(doc(db, 'courses/course-2'), {
        title: 'Science',
        code: 'SCI-1',
        teacherId: 'teacher-2',
        studentIds: ['student-2'],
        students: [{ uid: 'student-2', name: 'Student Two', studentId: 'S-2' }],
      }),
      setDoc(doc(db, 'assignments/assignment-1'), {
        title: 'Worksheet',
        description: 'Complete the worksheet.',
        courseId: 'course-1',
        teacherId: 'teacher-1',
        studentIds: ['student-1'],
        students: [{ uid: 'student-1', name: 'Student One' }],
      }),
      setDoc(doc(db, 'grades/grade-1'), {
        courseId: 'course-1',
        studentId: 'student-1',
        teacherId: 'teacher-1',
        score: 90,
      }),
    ]);
  });
});

test('students read their own data but cannot list users or grant themselves a role', async () => {
  const db = testEnvironment.authenticatedContext('student-1', {
    email: 'student@example.com',
  }).firestore();

  await assertSucceeds(getDoc(doc(db, 'users/student-1')));
  await assertSucceeds(getDoc(doc(db, 'courses/course-1')));
  await assertFails(getDocs(collection(db, 'users')));
  await assertFails(updateDoc(doc(db, 'users/student-1'), { role: 'admin' }));
  await assertFails(getDoc(doc(db, 'courses/course-2')));
});

test('admins can assign another user a role but cannot change their own role', async () => {
  const db = testEnvironment.authenticatedContext('admin-1', {
    email: 'admin@example.com',
  }).firestore();

  await assertSucceeds(updateDoc(doc(db, 'users/student-1'), { role: 'teacher' }));
  await assertFails(updateDoc(doc(db, 'users/admin-1'), { role: 'student' }));
  await assertFails(updateDoc(doc(db, 'users/teacher-1'), {
    role: 'admin',
    email: 'changed@example.com',
  }));
});

test('teachers can create assignments only for courses they own', async () => {
  const db = testEnvironment.authenticatedContext('teacher-1', {
    email: 'teacher@example.com',
  }).firestore();
  const assignment = {
    title: 'New worksheet',
    description: 'Complete the questions.',
    courseId: 'course-1',
    courseName: 'Math',
    teacherId: 'teacher-1',
    studentIds: ['student-1'],
    students: [{ uid: 'student-1', name: 'Student One' }],
    dueAt: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  await assertSucceeds(setDoc(doc(db, 'assignments/new-assignment'), assignment));
  await assertFails(setDoc(doc(db, 'assignments/other-course-assignment'), {
    ...assignment,
    courseId: 'course-2',
  }));
});

test('students can submit their own assignment and read only their own grades', async () => {
  const ownDb = testEnvironment.authenticatedContext('student-1', {
    email: 'student@example.com',
  }).firestore();
  const otherDb = testEnvironment.authenticatedContext('student-2', {
    email: 'student2@example.com',
  }).firestore();

  await assertSucceeds(setDoc(
    doc(ownDb, 'assignments/assignment-1/submissions/student-1'),
    {
      content: 'My response',
      submittedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    },
  ));
  await assertSucceeds(getDoc(doc(ownDb, 'grades/grade-1')));
  await assertFails(getDoc(doc(otherDb, 'grades/grade-1')));
});

test('only admins can publish notices', async () => {
  const adminDb = testEnvironment.authenticatedContext('admin-1', {
    email: 'admin@example.com',
  }).firestore();
  const studentDb = testEnvironment.authenticatedContext('student-1', {
    email: 'student@example.com',
  }).firestore();
  const notice = {
    title: 'Campus update',
    body: 'The campus will open at 8 AM.',
    createdBy: 'admin-1',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  await assertSucceeds(setDoc(doc(adminDb, 'notices/notice-1'), notice));
  await assertFails(setDoc(doc(studentDb, 'notices/notice-2'), notice));
});
