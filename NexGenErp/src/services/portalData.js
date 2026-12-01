import { collection, getDocs, getDoc, doc, query, where } from 'firebase/firestore';

const moduleCollections = {
  courses: 'courses',
  assignments: 'assignments',
  grades: 'grades',
  attendance: 'attendance',
  schedule: 'schedules',
  notices: 'notices',
  users: 'users',
};

function collectionQuery(db, collectionName, role, uid) {
  const reference = collection(db, collectionName);
  if (role === 'admin' || collectionName === 'notices') return reference;
  if (role === 'teacher') return query(reference, where('teacherId', '==', uid));
  if (['courses', 'assignments', 'schedules'].includes(collectionName)) {
    return query(reference, where('studentIds', 'array-contains', uid));
  }
  return query(reference, where('studentId', '==', uid));
}

async function getRows(db, collectionName, role, uid) {
  if (collectionName === 'users' && role !== 'admin') {
    throw new Error('Only administrators can view user accounts.');
  }

  const snapshot = await getDocs(collectionQuery(db, collectionName, role, uid));
  return snapshot.docs.map((entry) => ({ id: entry.id, ...entry.data() }));
}

async function getReports(db, role, uid) {
  const collectionNames = role === 'admin'
    ? ['users', 'courses', 'assignments', 'grades', 'attendance', 'schedules', 'notices']
    : ['courses', 'assignments', 'grades', 'attendance'];

  const entries = await Promise.all(collectionNames.map(async (name) => [
    name,
    await getRows(db, name, role, uid),
  ]));
  return Object.fromEntries(entries.map(([name, rows]) => [name, rows.length]));
}

export async function loadModuleData(db, module, role, user) {
  if (module === 'reports') {
    return { items: [], reports: await getReports(db, role, user.uid) };
  }

  const collectionName = moduleCollections[module];
  if (!collectionName) throw new Error('This dashboard module does not exist.');

  const items = await getRows(db, collectionName, role, user.uid);
  const needsCourses = ['assignments', 'grades', 'attendance', 'schedule'].includes(module);
  const needsUsers = role === 'admin' && ['courses', 'users'].includes(module);

  const [courses, users] = await Promise.all([
    needsCourses ? getRows(db, 'courses', role, user.uid) : [],
    needsUsers ? getRows(db, 'users', role, user.uid) : [],
  ]);

  let submissions = {};
  if (module === 'assignments' && role === 'student') {
    const results = await Promise.all(items.map(async (assignment) => {
      const submission = await getDoc(
        doc(db, 'assignments', assignment.id, 'submissions', user.uid),
      );
      return [assignment.id, submission.exists() ? submission.data() : null];
    }));
    submissions = Object.fromEntries(results);
  }

  return { items, courses, users, submissions };
}
