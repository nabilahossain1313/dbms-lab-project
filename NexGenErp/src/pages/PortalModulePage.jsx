import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';

const moduleLabels = {
  users: 'Users',
  courses: 'Courses',
  assignments: 'Assignments',
  grades: 'Grades',
  attendance: 'Attendance',
  schedule: 'Schedules',
  notices: 'Notices',
  reports: 'Reports',
};

const modulesByRole = {
  student: ['courses', 'assignments', 'grades', 'attendance', 'schedule', 'notices', 'reports'],
  teacher: ['courses', 'assignments', 'grades', 'attendance', 'schedule', 'notices', 'reports'],
  admin: Object.keys(moduleLabels),
};

const collectionByModule = {
  courses: 'courses',
  assignments: 'assignments',
  grades: 'grades',
  attendance: 'attendance',
  schedule: 'schedules',
  notices: 'notices',
};

const initialForm = {
  title: '',
  code: '',
  description: '',
  teacherId: '',
  studentIds: [],
  courseId: '',
  studentId: '',
  dueAt: '',
  score: '',
  feedback: '',
  date: '',
  status: 'present',
  room: '',
  startAt: '',
  endAt: '',
  body: '',
};

function Field({ label, children }) {
  return (
    <label className="block text-sm font-semibold text-slate-800">
      {label}
      {children}
    </label>
  );
}

function dateInputValue(value) {
  if (!value) return '';
  const date = typeof value.toDate === 'function' ? value.toDate() : new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toISOString().slice(0, 16);
}

function displayDate(value) {
  if (!value) return 'Not set';
  const date = typeof value.toDate === 'function' ? value.toDate() : new Date(value);
  return Number.isNaN(date.getTime())
    ? String(value)
    : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(date);
}

function displayName(user) {
  return user?.displayName || user?.name || user?.email || user?.uid || 'Unknown';
}

function moduleBackRoute(role) {
  return `/${role}/dashboard`;
}

export default function PortalModulePage({ role, module }) {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [courses, setCourses] = useState([]);
  const [users, setUsers] = useState([]);
  const [submissions, setSubmissions] = useState({});
  const [reports, setReports] = useState({});
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingRoleId, setSavingRoleId] = useState('');
  const [roleChanges, setRoleChanges] = useState({});
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [submissionText, setSubmissionText] = useState({});

  const moduleTitle = moduleLabels[module];
  const hasAccess = Boolean(moduleTitle && modulesByRole[role]?.includes(module));
  const selectedCourse = useMemo(
    () => courses.find((course) => course.id === form.courseId),
    [courses, form.courseId],
  );
  const writable = (role === 'admin' && ['users', 'courses', 'schedule', 'notices'].includes(module))
    || (role === 'teacher' && ['assignments', 'grades', 'attendance'].includes(module));
  const canDelete = (role === 'admin' && ['schedule', 'notices'].includes(module))
    || (role === 'teacher' && ['grades', 'attendance'].includes(module));

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    Promise.all([
      import('../firebase.js'),
      import('../services/portalData.js'),
    ]).then(([firebase, portalData]) => portalData.loadModuleData(
      firebase.db,
      module,
      role,
      user,
    ))
      .then((data) => {
        if (!active) return;
        setItems(data.items || []);
        setCourses(data.courses || []);
        setUsers(data.users || []);
        setSubmissions(data.submissions || {});
        setReports(data.reports || {});
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || 'Could not load this module.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [module, role, user, reloadKey]);

  function updateForm(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function resetForm() {
    setForm(initialForm);
    setEditingId('');
  }

  function courseStudents(course) {
    return Array.isArray(course?.students) ? course.students : [];
  }

  function setCourseStudents(studentIds) {
    setForm((current) => ({ ...current, studentIds }));
  }

  function beginEdit(item) {
    setEditingId(item.id);
    setNotice('');
    setError('');
    setForm({
      ...initialForm,
      ...item,
      studentIds: item.studentIds || [],
      dueAt: dateInputValue(item.dueAt),
      date: item.date || '',
      startAt: dateInputValue(item.startAt),
      endAt: dateInputValue(item.endAt),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function selectedStudentsForCourse(course) {
    return courseStudents(course).find((student) => student.uid === form.studentId);
  }

  function buildPayload(serverTimestamp) {
    const now = serverTimestamp();
    if (module === 'courses') {
      const teacher = users.find((entry) => entry.id === form.teacherId);
      const enrolledStudents = users
        .filter((entry) => form.studentIds.includes(entry.id))
        .map((entry) => ({
          uid: entry.id,
          name: displayName(entry),
          studentId: entry.studentId || '',
        }));
      return {
        title: form.title.trim(),
        code: form.code.trim(),
        description: form.description.trim(),
        teacherId: form.teacherId,
        teacherName: displayName(teacher),
        studentIds: form.studentIds,
        students: enrolledStudents,
        ...(editingId ? {} : { createdAt: now }),
        updatedAt: now,
      };
    }

    if (module === 'assignments') {
      const course = courses.find((entry) => entry.id === form.courseId);
      return {
        title: form.title.trim(),
        description: form.description.trim(),
        courseId: form.courseId,
        courseName: course?.title || '',
        teacherId: user.uid,
        studentIds: course?.studentIds || [],
        students: courseStudents(course),
        dueAt: form.dueAt || '',
        ...(editingId ? {} : { createdAt: now }),
        updatedAt: now,
      };
    }

    if (module === 'grades') {
      const course = courses.find((entry) => entry.id === form.courseId);
      const student = selectedStudentsForCourse(course);
      return {
        courseId: form.courseId,
        courseName: course?.title || '',
        studentId: form.studentId,
        studentName: displayName(student),
        teacherId: user.uid,
        score: Number(form.score),
        feedback: form.feedback.trim(),
        ...(editingId ? {} : { createdAt: now }),
        updatedAt: now,
      };
    }

    if (module === 'attendance') {
      const course = courses.find((entry) => entry.id === form.courseId);
      const student = selectedStudentsForCourse(course);
      return {
        courseId: form.courseId,
        courseName: course?.title || '',
        studentId: form.studentId,
        studentName: displayName(student),
        teacherId: user.uid,
        date: form.date,
        status: form.status,
        ...(editingId ? {} : { createdAt: now }),
        updatedAt: now,
      };
    }

    if (module === 'schedule') {
      const course = courses.find((entry) => entry.id === form.courseId);
      return {
        title: form.title.trim(),
        courseId: form.courseId,
        courseName: course?.title || '',
        teacherId: course?.teacherId || '',
        studentIds: course?.studentIds || [],
        students: courseStudents(course),
        room: form.room.trim(),
        startAt: form.startAt,
        endAt: form.endAt,
        ...(editingId ? {} : { createdAt: now }),
        updatedAt: now,
      };
    }

    if (module === 'notices') {
      return {
        title: form.title.trim(),
        body: form.body.trim(),
        createdBy: user.uid,
        ...(editingId ? {} : { createdAt: now }),
        updatedAt: now,
      };
    }

    return null;
  }

  async function handleSave(event) {
    event.preventDefault();
    setError('');
    setNotice('');
    setSaving(true);

    try {
      const [{ db }, firestoreSdk] = await Promise.all([
        import('../firebase.js'),
        import('firebase/firestore'),
      ]);
      const payload = buildPayload(firestoreSdk.serverTimestamp);
      const collectionName = collectionByModule[module];
      let reference;

      if (editingId) {
        reference = firestoreSdk.doc(db, collectionName, editingId);
        await firestoreSdk.setDoc(reference, payload, { merge: true });
      } else if (module === 'attendance') {
        reference = firestoreSdk.doc(db, 'attendance', `${form.courseId}_${form.studentId}_${form.date}`);
        await firestoreSdk.setDoc(reference, payload, { merge: true });
      } else {
        await firestoreSdk.addDoc(firestoreSdk.collection(db, collectionName), payload);
      }

      setNotice(editingId ? 'Changes saved.' : 'Record added.');
      resetForm();
      setReloadKey((current) => current + 1);
    } catch (saveError) {
      setError(saveError.message || 'Could not save this record.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item) {
    if (!window.confirm(`Delete this ${moduleTitle.toLowerCase()} record?`)) return;
    setError('');
    setNotice('');

    try {
      const [{ db }, firestoreSdk] = await Promise.all([
        import('../firebase.js'),
        import('firebase/firestore'),
      ]);
      await firestoreSdk.deleteDoc(firestoreSdk.doc(db, collectionByModule[module], item.id));
      setNotice('Record deleted.');
      setReloadKey((current) => current + 1);
    } catch (deleteError) {
      setError(deleteError.message || 'Could not delete this record.');
    }
  }

  async function handleSubmission(assignmentId) {
    const content = submissionText[assignmentId]?.trim();
    if (!content) {
      setError('Write your assignment response before submitting.');
      return;
    }
    setError('');
    setNotice('');

    try {
      const [{ db }, firestoreSdk] = await Promise.all([
        import('../firebase.js'),
        import('firebase/firestore'),
      ]);
      await firestoreSdk.setDoc(
        firestoreSdk.doc(db, 'assignments', assignmentId, 'submissions', user.uid),
        {
          content,
          submittedAt: firestoreSdk.serverTimestamp(),
          updatedAt: firestoreSdk.serverTimestamp(),
        },
        { merge: true },
      );
      setNotice('Assignment response submitted.');
      setReloadKey((current) => current + 1);
    } catch (submissionError) {
      setError(submissionError.message || 'Could not submit your response.');
    }
  }

  async function saveUserRole(item) {
    const role = roleChanges[item.id] ?? item.role;
    if (
      item.id === user.uid
      || role === item.role
      || !['student', 'teacher', 'admin'].includes(role)
    ) return;

    setError('');
    setNotice('');
    setSavingRoleId(item.id);

    try {
      const [{ db }, firestoreSdk] = await Promise.all([
        import('../firebase.js'),
        import('firebase/firestore'),
      ]);
      await firestoreSdk.updateDoc(
        firestoreSdk.doc(db, 'users', item.id),
        { role },
      );
      setRoleChanges((current) => {
        const next = { ...current };
        delete next[item.id];
        return next;
      });
      setNotice(`${displayName(item)} now has the ${role} portal role.`);
      setReloadKey((current) => current + 1);
    } catch (roleError) {
      setError(roleError.message || 'Could not update this account role.');
    } finally {
      setSavingRoleId('');
    }
  }

  function renderEditor() {
    if (!writable || module === 'users') return null;

    return (
      <form onSubmit={handleSave} className="mb-8 grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-2">
        <h2 className="text-lg font-bold text-slate-900 sm:col-span-2">
          {editingId ? `Edit ${moduleTitle}` : `Add ${moduleTitle.slice(0, -1)}`}
        </h2>

        {module === 'courses' && (
          <>
            <Field label="Course title">
              <input name="title" value={form.title} onChange={updateForm} required className="form-input" />
            </Field>
            <Field label="Course code">
              <input name="code" value={form.code} onChange={updateForm} required className="form-input" />
            </Field>
            <Field label="Teacher">
              <select name="teacherId" value={form.teacherId} onChange={updateForm} required className="form-input">
                <option value="">Select a teacher</option>
                {users.filter((entry) => entry.role === 'teacher').map((entry) => (
                  <option key={entry.id} value={entry.id}>{displayName(entry)}</option>
                ))}
              </select>
            </Field>
            <Field label="Description">
              <input name="description" value={form.description} onChange={updateForm} className="form-input" />
            </Field>
            <fieldset className="sm:col-span-2">
              <legend className="text-sm font-semibold text-slate-800">Enroll students</legend>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {users.filter((entry) => entry.role === 'student').map((entry) => (
                  <label key={entry.id} className="flex items-center gap-2 text-sm text-slate-700">
                    <input
                      type="checkbox"
                      checked={form.studentIds.includes(entry.id)}
                      onChange={(event) => setCourseStudents(
                        event.target.checked
                          ? [...form.studentIds, entry.id]
                          : form.studentIds.filter((id) => id !== entry.id),
                      )}
                    />
                    {displayName(entry)}{entry.studentId ? ` (${entry.studentId})` : ''}
                  </label>
                ))}
                {!users.some((entry) => entry.role === 'student') && (
                  <p className="text-sm text-slate-500">No student accounts are registered yet.</p>
                )}
              </div>
            </fieldset>
          </>
        )}

        {module === 'assignments' && (
          <>
            <Field label="Course">
              <select name="courseId" value={form.courseId} onChange={updateForm} required className="form-input">
                <option value="">Select a course</option>
                {courses.map((course) => <option key={course.id} value={course.id}>{course.title} ({course.code})</option>)}
              </select>
            </Field>
            <Field label="Due date">
              <input type="datetime-local" name="dueAt" value={form.dueAt} onChange={updateForm} className="form-input" />
            </Field>
            <Field label="Assignment title">
              <input name="title" value={form.title} onChange={updateForm} required className="form-input" />
            </Field>
            <Field label="Instructions">
              <input name="description" value={form.description} onChange={updateForm} required className="form-input" />
            </Field>
          </>
        )}

        {(module === 'grades' || module === 'attendance') && (
          <>
            <Field label="Course">
              <select name="courseId" value={form.courseId} onChange={updateForm} required className="form-input">
                <option value="">Select a course</option>
                {courses.map((course) => <option key={course.id} value={course.id}>{course.title} ({course.code})</option>)}
              </select>
            </Field>
            <Field label="Student">
              <select name="studentId" value={form.studentId} onChange={updateForm} required className="form-input">
                <option value="">Select a student</option>
                {courseStudents(selectedCourse).map((student) => (
                  <option key={student.uid} value={student.uid}>{displayName(student)}</option>
                ))}
              </select>
            </Field>
          </>
        )}

        {module === 'grades' && (
          <>
            <Field label="Score (0-100)">
              <input type="number" min="0" max="100" step="0.01" name="score" value={form.score} onChange={updateForm} required className="form-input" />
            </Field>
            <Field label="Feedback">
              <input name="feedback" value={form.feedback} onChange={updateForm} className="form-input" />
            </Field>
          </>
        )}

        {module === 'attendance' && (
          <>
            <Field label="Date">
              <input type="date" name="date" value={form.date} onChange={updateForm} required className="form-input" />
            </Field>
            <Field label="Status">
              <select name="status" value={form.status} onChange={updateForm} className="form-input">
                <option value="present">Present</option>
                <option value="absent">Absent</option>
                <option value="late">Late</option>
              </select>
            </Field>
          </>
        )}

        {module === 'schedule' && (
          <>
            <Field label="Course">
              <select name="courseId" value={form.courseId} onChange={updateForm} required className="form-input">
                <option value="">Select a course</option>
                {courses.map((course) => <option key={course.id} value={course.id}>{course.title} ({course.code})</option>)}
              </select>
            </Field>
            <Field label="Event title">
              <input name="title" value={form.title} onChange={updateForm} required className="form-input" />
            </Field>
            <Field label="Room">
              <input name="room" value={form.room} onChange={updateForm} className="form-input" />
            </Field>
            <Field label="Starts">
              <input type="datetime-local" name="startAt" value={form.startAt} onChange={updateForm} required className="form-input" />
            </Field>
            <Field label="Ends">
              <input type="datetime-local" name="endAt" value={form.endAt} onChange={updateForm} required className="form-input" />
            </Field>
          </>
        )}

        {module === 'notices' && (
          <>
            <Field label="Title">
              <input name="title" value={form.title} onChange={updateForm} required className="form-input" />
            </Field>
            <Field label="Message">
              <textarea name="body" value={form.body} onChange={updateForm} required rows="4" className="form-input sm:col-span-2" />
            </Field>
          </>
        )}

        <div className="flex gap-3 sm:col-span-2">
          <button type="submit" disabled={saving} className="rounded-lg bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800 disabled:opacity-60">
            {saving ? 'Saving…' : editingId ? 'Save changes' : 'Save'}
          </button>
          {editingId && (
            <button type="button" onClick={resetForm} className="rounded-lg border border-slate-300 px-5 py-3 font-semibold text-slate-700">
              Cancel
            </button>
          )}
        </div>
      </form>
    );
  }

  function renderStaffSetupInfo() {
    if (module !== 'users' || role !== 'admin') return null;
    return (
      <aside className="mb-8 rounded-2xl border border-blue-200 bg-blue-50 p-5 text-sm text-blue-950">
        <h2 className="font-bold">Free staff setup</h2>
        <p className="mt-1">
          Have the staff member create an account from the student registration page.
          Then assign Teacher or Admin from the role selector below. This avoids paid Cloud Functions.
        </p>
        <Link to="/student/register" className="mt-2 inline-block font-semibold underline">
          Open registration
        </Link>
      </aside>
    );
  }

  function renderItem(item) {
    if (module === 'users') {
      return (
        <div key={item.id} className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-semibold text-slate-900">{displayName(item)}</h3>
            <p className="text-sm text-slate-600">{item.email} · {item.role}</p>
          </div>
          {item.id === user.uid ? (
            <p className="text-sm text-slate-500">Your own portal role cannot be changed here.</p>
          ) : (
            <div className="flex items-center gap-2">
              <select
                aria-label={`Portal role for ${displayName(item)}`}
                value={roleChanges[item.id] ?? item.role}
                onChange={(event) => setRoleChanges((current) => ({
                  ...current,
                  [item.id]: event.target.value,
                }))}
                className="form-input"
              >
                <option value="student">Student</option>
                <option value="teacher">Teacher</option>
                <option value="admin">Admin</option>
              </select>
              <button
                type="button"
                onClick={() => saveUserRole(item)}
                disabled={
                  savingRoleId === item.id
                  || (roleChanges[item.id] ?? item.role) === item.role
                }
                className="rounded-lg bg-blue-700 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50"
              >
                {savingRoleId === item.id ? 'Saving…' : 'Save role'}
              </button>
            </div>
          )}
        </div>
      );
    }

    if (module === 'assignments' && role === 'student') {
      return (
        <div key={item.id} className="space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="font-semibold text-slate-900">{item.title}</h3>
              <p className="text-sm text-slate-600">{item.courseName} · Due {displayDate(item.dueAt)}</p>
              <p className="mt-1 text-sm text-slate-700">{item.description}</p>
            </div>
            {submissions[item.id]?.submittedAt && (
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">Submitted</span>
            )}
          </div>
          <textarea
            value={submissionText[item.id] ?? submissions[item.id]?.content ?? ''}
            onChange={(event) => setSubmissionText((current) => ({ ...current, [item.id]: event.target.value }))}
            rows="3"
            aria-label={`Response for ${item.title}`}
            placeholder="Write your response"
            className="form-input"
          />
          <button type="button" onClick={() => handleSubmission(item.id)} className="rounded-lg bg-blue-700 px-4 py-2 font-semibold text-white hover:bg-blue-800">
            Submit response
          </button>
        </div>
      );
    }

    let subtitle = '';
    if (module === 'courses') {
      subtitle = `${item.code || 'No code'} · Teacher: ${item.teacherName || 'Unassigned'} · ${item.studentIds?.length || 0} students`;
    } else if (module === 'assignments') {
      subtitle = `${item.courseName || 'Course'} · Due ${displayDate(item.dueAt)}`;
    } else if (module === 'grades') {
      subtitle = `${item.courseName || 'Course'} · ${item.studentName || item.studentId} · ${item.score}/100`;
    } else if (module === 'attendance') {
      subtitle = `${item.courseName || 'Course'} · ${item.studentName || item.studentId} · ${item.date} · ${item.status}`;
    } else if (module === 'schedule') {
      subtitle = `${item.courseName || 'Course'} · ${displayDate(item.startAt)}${item.room ? ` · ${item.room}` : ''}`;
    } else if (module === 'notices') {
      subtitle = item.body;
    }

    return (
      <div key={item.id} className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <div>
          <h3 className="font-semibold text-slate-900">{item.title || item.courseName || item.studentName || 'Record'}</h3>
          <p className="mt-1 whitespace-pre-wrap text-sm text-slate-600">{subtitle}</p>
          {module === 'grades' && item.feedback && <p className="mt-2 text-sm text-slate-700">Feedback: {item.feedback}</p>}
        </div>
        <div className="flex shrink-0 gap-3">
          {writable && !['users'].includes(module) && (
            <button type="button" onClick={() => beginEdit(item)} className="text-sm font-semibold text-blue-700 hover:underline">
              Edit
            </button>
          )}
          {canDelete && (
            <button type="button" onClick={() => handleDelete(item)} className="text-sm font-semibold text-red-700 hover:underline">
              Delete
            </button>
          )}
        </div>
      </div>
    );
  }

  if (!hasAccess) {
    return (
      <main className="mx-auto max-w-3xl px-5 py-16">
        <p role="alert" className="rounded-xl bg-amber-50 p-5 text-amber-900">This module is not available in your portal.</p>
        <Link to={moduleBackRoute(role)} className="mt-5 inline-block font-semibold text-blue-700 hover:underline">Back to dashboard</Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white px-5 py-4 sm:px-10">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link to={moduleBackRoute(role)} className="font-semibold text-blue-700 hover:underline">← Back to dashboard</Link>
          <span className="text-sm font-semibold capitalize text-slate-600">{role} portal</span>
        </div>
      </header>
      <section className="mx-auto max-w-7xl px-5 py-8 sm:px-10">
        <h1 className="text-3xl font-bold text-slate-950">{moduleTitle}</h1>
        <p className="mb-6 mt-2 text-slate-600">
          {module === 'users'
            ? 'Manage accounts and assign portal roles.'
            : module === 'reports'
              ? 'Summary of records available to your portal.'
              : 'View and manage records for your portal.'}
        </p>

        {error && <p role="alert" className="mb-5 rounded-lg bg-red-50 p-4 text-sm text-red-800">{error}</p>}
        {notice && <p role="status" className="mb-5 rounded-lg bg-emerald-50 p-4 text-sm text-emerald-800">{notice}</p>}

        {module === 'reports' ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Object.entries(reports).map(([key, count]) => (
              <article key={key} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-sm capitalize text-slate-500">{key.replace(/([A-Z])/g, ' $1')}</p>
                <p className="mt-2 text-3xl font-bold text-slate-900">{count}</p>
              </article>
            ))}
            {!loading && !Object.keys(reports).length && <p className="text-slate-600">No report data yet.</p>}
          </div>
        ) : (
          <>
            {renderStaffSetupInfo()}
            {renderEditor()}
            {loading ? (
              <p className="rounded-xl bg-white p-6 text-slate-600">Loading records…</p>
            ) : items.length ? (
              <div className="space-y-3">
                {items.map((item) => (
                  <article key={item.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    {renderItem(item)}
                  </article>
                ))}
              </div>
            ) : (
              <p className="rounded-xl border border-slate-200 bg-white p-6 text-slate-600">No records yet.</p>
            )}
          </>
        )}
      </section>
    </main>
  );
}
