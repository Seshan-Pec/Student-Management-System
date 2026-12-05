import { useMemo, useState } from 'react';
import { GraduationCap, Search, Pencil, Trash2, Users, UserPlus, X, Check } from 'lucide-react';

const emptyForm = { name: '', roll: '', email: '', course: '', year: '', phone: '' };
const initialStudents = [
  { id: 1, name: 'Aarav Kumar', roll: 'STU001', email: 'aarav@example.com', course: 'Information Technology', year: '2nd Year', phone: '9876543210' },
  { id: 2, name: 'Diya Sharma', roll: 'STU002', email: 'diya@example.com', course: 'Computer Science', year: '1st Year', phone: '9876543211' }
];

function StudentForm({ onSave, editing, onCancel }) {
  const [form, setForm] = useState(editing || emptyForm);
  const [errors, setErrors] = useState({});

  function update(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' });
  }

  function submit(e) {
    e.preventDefault();
    const next = {};
    if (!form.name.trim()) next.name = 'Enter student name';
    if (!form.roll.trim()) next.roll = 'Enter roll number';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = 'Enter a valid email';
    if (!form.course) next.course = 'Select a course';
    if (!form.year) next.year = 'Select year';
    if (!/^\d{10}$/.test(form.phone)) next.phone = 'Enter a 10-digit phone number';
    setErrors(next);
    if (Object.keys(next).length === 0) onSave(form);
  }

  return <form className="student-form" onSubmit={submit} noValidate>
    <div className="form-heading">
      <div><span className="eyebrow">{editing ? 'UPDATE RECORD' : 'NEW RECORD'}</span><h2>{editing ? 'Edit student' : 'Register a student'}</h2></div>
      {editing && <button type="button" className="icon-btn" onClick={onCancel} aria-label="Cancel editing"><X size={18}/></button>}
    </div>
    <div className="fields">
      <label>Full name<input name="name" value={form.name} onChange={update} placeholder="e.g. Priya Kumar"/>{errors.name && <small>{errors.name}</small>}</label>
      <label>Roll number<input name="roll" value={form.roll} onChange={update} placeholder="e.g. STU003"/>{errors.roll && <small>{errors.roll}</small>}</label>
      <label>Email address<input name="email" type="email" value={form.email} onChange={update} placeholder="student@example.com"/>{errors.email && <small>{errors.email}</small>}</label>
      <label>Phone number<input name="phone" value={form.phone} onChange={update} inputMode="numeric" maxLength="10" placeholder="10-digit number"/>{errors.phone && <small>{errors.phone}</small>}</label>
      <label>Course<select name="course" value={form.course} onChange={update}><option value="">Choose course</option><option>Information Technology</option><option>Computer Science</option><option>Electronics</option><option>Mechanical Engineering</option><option>Business Administration</option></select>{errors.course && <small>{errors.course}</small>}</label>
      <label>Academic year<select name="year" value={form.year} onChange={update}><option value="">Choose year</option><option>1st Year</option><option>2nd Year</option><option>3rd Year</option><option>4th Year</option></select>{errors.year && <small>{errors.year}</small>}</label>
    </div>
    <div className="form-actions">
      {editing && <button type="button" className="secondary-btn" onClick={onCancel}>Cancel</button>}
      <button className="primary-btn" type="submit"><Check size={17}/>{editing ? 'Save changes' : 'Add student'}</button>
    </div>
  </form>;
}

function StudentRow({ student, onEdit, onDelete }) {
  return <tr>
    <td><div className="student-name"><span className="avatar">{student.name.split(' ').map(n => n[0]).slice(0,2).join('').toUpperCase()}</span><div><strong>{student.name}</strong><small>{student.email}</small></div></div></td>
    <td><span className="roll">{student.roll}</span></td>
    <td>{student.course}</td><td>{student.year}</td><td>{student.phone}</td>
    <td><div className="row-actions"><button className="icon-btn edit" onClick={() => onEdit(student)} aria-label={`Edit ${student.name}`}><Pencil size={16}/></button><button className="icon-btn delete" onClick={() => onDelete(student.id)} aria-label={`Delete ${student.name}`}><Trash2 size={16}/></button></div></td>
  </tr>;
}

export default function App() {
  const [students, setStudents] = useState(() => {
    try { return JSON.parse(localStorage.getItem('students') || 'null') || initialStudents; }
    catch { return initialStudents; }
  });
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(null);
  const [notice, setNotice] = useState('');

  function persist(list) {
    setStudents(list);
    localStorage.setItem('students', JSON.stringify(list));
  }
  function saveStudent(data) {
    if (editing) {
      persist(students.map(s => s.id === editing.id ? { ...data, id: editing.id } : s));
      setEditing(null); setNotice('Student details updated.');
    } else {
      if (students.some(s => s.roll.toLowerCase() === data.roll.toLowerCase())) {
        setNotice('That roll number is already registered.'); return;
      }
      persist([{ ...data, id: Date.now() }, ...students]); setNotice('Student registered successfully.');
    }
    window.setTimeout(() => setNotice(''), 2800);
  }
  function removeStudent(id) {
    const student = students.find(s => s.id === id);
    if (window.confirm(`Delete ${student?.name || 'this student'}?`)) {
      persist(students.filter(s => s.id !== id));
      if (editing?.id === id) setEditing(null);
      setNotice('Student record deleted.');
      window.setTimeout(() => setNotice(''), 2800);
    }
  }
  const filtered = useMemo(() => students.filter(s =>
    [s.name, s.roll, s.email, s.course].some(v => v.toLowerCase().includes(query.toLowerCase()))
  ), [students, query]);

  return <main className="app-shell">
    <header className="topbar"><a className="brand" href="#"><span className="brand-icon"><GraduationCap size={23}/></span><span>Sesh's-<span className="brand-light">Desk</span></span></a><span className="top-label">STUDENT MANAGEMENT</span></header>
    <section className="intro"><div><span className="eyebrow">ADMINISTRATION / STUDENTS</span><h1>Student <em>directory</em></h1><p>Register, organize, and manage student records in one place.</p></div><div className="total-card"><span className="total-icon"><Users size={20}/></span><div><strong>{students.length}</strong><small>Registered students</small></div></div></section>
    {notice && <div className="notice" role="status">{notice}</div>}
    <section className="workspace">
      <aside className="form-panel"><StudentForm key={editing?.id || 'new'} editing={editing} onSave={saveStudent} onCancel={() => setEditing(null)}/></aside>
      <section className="directory-panel">
        <div className="directory-heading"><div><span className="eyebrow">RECORDS</span><h2>All students <span className="count">{filtered.length}</span></h2></div><div className="search-box"><Search size={17}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search students..."/>{query && <button onClick={() => setQuery('')} aria-label="Clear search"><X size={15}/></button>}</div></div>
        <div className="table-wrap">{filtered.length ? <table><thead><tr><th>STUDENT</th><th>ROLL NO.</th><th>COURSE</th><th>YEAR</th><th>PHONE</th><th>ACTIONS</th></tr></thead><tbody>{filtered.map(student => <StudentRow key={student.id} student={student} onEdit={setEditing} onDelete={removeStudent}/>)}</tbody></table> : <div className="empty"><UserPlus size={30}/><strong>No students found</strong><span>Try another search or register a new student.</span></div>}</div>
        <p className="table-foot">Student records are stored in this browser using local storage.</p>
      </section>
    </section>
    <footer>Sesh's-Desk <span>·</span> Student Registration & Management</footer>
  </main>;
}
