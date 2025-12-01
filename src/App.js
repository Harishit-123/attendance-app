import React, { useState, useEffect } from 'react';
import { 
  Plus, Trash2, Calendar, BarChart2, Check, X, Settings, Smile, Frown, Meh, 
  Award, Coffee, Clock, Beaker, Sun, ToggleRight, Upload, FileText, XCircle, 
  CalendarDays, Lock, ChevronLeft, ChevronRight, AlertCircle, Copy, Loader, 
  LogOut, User, Mail, Key, Edit, Save, Info 
} from 'lucide-react';

// --- Firebase Imports ---
import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  updateProfile
} from 'firebase/auth';
import { getFirestore, doc, setDoc, onSnapshot } from 'firebase/firestore';

// --- Safe Firebase Initialization ---
let app, auth, db;

try {
  const config = {
    apiKey: "AIzaSyBoJw7wfLMalo-vJDfJEczfy6bnnQhIuLU",
    authDomain: "attendance-app-313c7.firebaseapp.com",
    projectId: "attendance-app-313c7",
    storageBucket: "attendance-app-313c7.firebasestorage.app",
    messagingSenderId: "627733982420",
    appId: "1:627733982420:web:d5c961861dccb7f8911f41",
    measurementId: "G-TKL6CP8T5T"
  };

  // Initialize only if not already initialized
  app = getApps().length === 0 ? initializeApp(config) : getApp();
  auth = getAuth(app);
  db = getFirestore(app);
  
} catch (error) {
  console.error("Firebase Initialization Error:", error);
}

// Fixed App ID
const appId = 'attendance-tracker-v1';

// --- REUSABLE UI COMPONENTS ---

const Card = ({ children, className = "", onClick }) => (
  <div 
    onClick={onClick}
    className={`bg-white rounded-3xl shadow-sm border border-indigo-50 p-5 transition-all duration-300 hover:shadow-md ${className}`}
  >
    {children}
  </div>
);

const Button = ({ children, onClick, variant = 'primary', className = "", disabled = false, type="button" }) => {
  const base = "px-4 py-3 rounded-2xl font-bold transition-all active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed";
  const variants = {
    primary: "bg-indigo-500 text-white shadow-indigo-200 shadow-lg hover:bg-indigo-600",
    secondary: "bg-white text-indigo-500 border-2 border-indigo-100 hover:bg-indigo-50",
    danger: "bg-red-50 text-red-500 hover:bg-red-100",
    success: "bg-green-500 text-white shadow-green-200 shadow-lg hover:bg-green-600",
    ghost: "text-gray-400 hover:bg-gray-100 hover:text-gray-600"
  };
  
  return (
    <button type={type} disabled={disabled} onClick={onClick} className={`${base} ${variants[variant]} ${className}`}>
      {children}
    </button>
  );
};

const Modal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden animate-slide-up">
        <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
          <h3 className="font-bold text-gray-800">{title}</h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-full text-gray-500"><XCircle size={20}/></button>
        </div>
        <div className="p-6">
          {children}
        </div>
      </div>
    </div>
  );
};

// --- AUTH SCREEN ---

const AuthScreen = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState(''); 
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAuth = async (e) => {
    e.preventDefault();
    if (!auth) {
        setError("Firebase connection failed. Please refresh.");
        return;
    }
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        if (name) {
            await updateProfile(userCredential.user, { displayName: name });
        }
      }
    } catch (err) {
      console.error(err);
      let msg = "An error occurred.";
      if (err.code === 'auth/invalid-credential') msg = "Invalid email or password.";
      if (err.code === 'auth/email-already-in-use') msg = "Email already in use.";
      if (err.code === 'auth/weak-password') msg = "Password should be at least 6 characters.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-indigo-50 p-6 font-sans text-slate-600">
      <div className="bg-white p-8 rounded-3xl shadow-xl w-full max-w-md animate-fade-in-up border border-indigo-50">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-indigo-100 text-indigo-600 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-4">🎓</div>
          <h1 className="text-2xl font-bold text-gray-800">{isLogin ? 'Welcome Back!' : 'Create Account'}</h1>
          <p className="text-gray-500 text-sm mt-1">{isLogin ? 'Login to track your attendance' : 'Start your attendance journey'}</p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl flex items-center gap-2 animate-pulse">
            <AlertCircle size={16} />
            {error}
          </div>
        )}

        <form onSubmit={handleAuth} className="space-y-4">
          {!isLogin && (
            <div className="relative">
              <User className="absolute left-4 top-3.5 text-gray-400" size={20} />
              <input type="text" placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} className="w-full pl-12 pr-4 py-3 bg-gray-50 border-none rounded-xl outline-none focus:ring-2 focus:ring-indigo-200 transition-all placeholder:text-gray-400" required={!isLogin} />
            </div>
          )}
          <div className="relative">
            <Mail className="absolute left-4 top-3.5 text-gray-400" size={20} />
            <input type="email" placeholder="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full pl-12 pr-4 py-3 bg-gray-50 border-none rounded-xl outline-none focus:ring-2 focus:ring-indigo-200 transition-all placeholder:text-gray-400" required />
          </div>
          <div className="relative">
            <Key className="absolute left-4 top-3.5 text-gray-400" size={20} />
            <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full pl-12 pr-4 py-3 bg-gray-50 border-none rounded-xl outline-none focus:ring-2 focus:ring-indigo-200 transition-all placeholder:text-gray-400" required />
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? <Loader className="animate-spin" /> : (isLogin ? 'Sign In' : 'Sign Up')}
          </Button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-500">
            {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
            <button onClick={() => { setIsLogin(!isLogin); setError(''); }} className="text-indigo-600 font-bold hover:underline">
              {isLogin ? 'Sign Up' : 'Log In'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

// --- MAIN APP ---

export default function App() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [dataLoading, setDataLoading] = useState(false);
  
  const [activeTab, setActiveTab] = useState('dashboard');
  const [targetPercentage, setTargetPercentage] = useState(75);
  const [greeting, setGreeting] = useState('Hello!');
  
  const [showImportModal, setShowImportModal] = useState(false);
  const [showSubjectImportModal, setShowSubjectImportModal] = useState(false);
  const [importText, setImportText] = useState('');
  
  // Schedule Editing State
  const [isEditingSchedule, setIsEditingSchedule] = useState(false);
  
  const [dashboardDate, setDashboardDate] = useState(new Date());
  const [planningDay, setPlanningDay] = useState('Monday');
  const [semesterStartDate, setSemesterStartDate] = useState(new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString().split('T')[0]);

  const [history, setHistory] = useState({});
  const [subjects, setSubjects] = useState([]);
  const [schedule, setSchedule] = useState({
    'Monday': { 1: null, 2: null, 3: null, 4: null, 5: null, config: { end: '04:30', weight: 3 } }, 
    'Tuesday': { 1: null, 2: null, 3: null, 4: null, 5: null, config: { end: '04:30', weight: 3 } },
    'Wednesday': { 1: null, 2: null, 3: null, 4: null, 5: null, config: { end: '04:30', weight: 3 } },
    'Thursday': { 1: null, 2: null, 3: null, 4: null, 5: null, config: { end: '04:30', weight: 3 } },
    'Friday': { 1: null, 2: null, 3: null, 4: null, 5: null, config: { end: '04:30', weight: 3 } },
    'Saturday': { 1: null, 2: null, 3: null, 4: null, 5: null, config: { end: '04:30', weight: 3 } },
    'Sunday': { 1: null, 2: null, 3: null, 4: null, 5: null, config: { end: '04:30', weight: 3 } }
  });

  const baseTimeSlots = [
    { id: 1, label: '1st Period', time: '09:30 - 10:20', type: 'class' },
    { id: 2, label: '2nd Period', time: '10:20 - 11:10', type: 'class' },
    { id: 'break', label: 'Short Break', time: '11:10 - 11:20', type: 'break' },
    { id: 3, label: '3rd Period', time: '11:20 - 12:10', type: 'class' },
    { id: 4, label: '4th Period', time: '12:10 - 01:00', type: 'class' },
    { id: 'lunch', label: 'Lunch Break', time: '01:00 - 02:00', type: 'break' },
    { id: 5, label: 'Afternoon Lab', time: 'Dynamic', type: 'lab' },
  ];
  
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  // Auth & Data Sync Effects
  useEffect(() => {
    if (!auth) { setAuthLoading(false); return; }
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthLoading(false);
      if (u) setDataLoading(true);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user || !db) return;
    const mainDocRef = doc(db, 'artifacts', appId, 'users', user.uid, 'data', 'main');
    const unsubMain = onSnapshot(mainDocRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        if (data.subjects) setSubjects(data.subjects);
        if (data.schedule) setSchedule(data.schedule);
        if (data.semesterStartDate) setSemesterStartDate(data.semesterStartDate);
        if (data.targetPercentage) setTargetPercentage(data.targetPercentage);
      } else {
        saveMainData(subjects, schedule, semesterStartDate, targetPercentage);
      }
      setDataLoading(false);
    });
    const historyDocRef = doc(db, 'artifacts', appId, 'users', user.uid, 'data', 'history');
    const unsubHistory = onSnapshot(historyDocRef, (docSnap) => {
      if (docSnap.exists()) setHistory(docSnap.data().records || {});
    });
    return () => { unsubMain(); unsubHistory(); };
  }, [user]);

  const saveMainData = async (newSubjects, newSchedule, newStartDate, newTarget) => {
    if (!user || !db) return;
    try {
        const docRef = doc(db, 'artifacts', appId, 'users', user.uid, 'data', 'main');
        await setDoc(docRef, {
        subjects: newSubjects !== undefined ? newSubjects : subjects,
        schedule: newSchedule !== undefined ? newSchedule : schedule,
        semesterStartDate: newStartDate !== undefined ? newStartDate : semesterStartDate,
        targetPercentage: newTarget !== undefined ? newTarget : targetPercentage
        }, { merge: true });
    } catch (e) { console.error("Error saving data:", e); }
  };

  const saveHistoryData = async (newHistory) => {
    if (!user || !db) return;
    try {
        const docRef = doc(db, 'artifacts', appId, 'users', user.uid, 'data', 'history');
        await setDoc(docRef, { records: newHistory }, { merge: true });
    } catch (e) { console.error("Error saving history:", e); }
  };

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good Morning');
    else if (hour < 17) setGreeting('Good Afternoon');
    else setGreeting('Good Evening');
  }, []);

  // --- LOGIC: FULL RECALCULATION ---
  useEffect(() => {
    if (!semesterStartDate || !subjects.length) return;

    const start = new Date(semesterStartDate);
    const today = new Date();
    start.setHours(0,0,0,0); today.setHours(0,0,0,0);
    if (start > today) return;

    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const newTotals = {}; 
    const newAttended = {};
    
    subjects.forEach(s => {
        newTotals[s.id] = 0;
        newAttended[s.id] = 0;
    });

    // 1. Calc Totals
    let current = new Date(start);
    while (current <= today) {
      const dayIndex = current.getDay();
      const dayName = dayNames[dayIndex];
      const daySchedule = schedule[dayName];
      if (daySchedule) {
         [1, 2, 3, 4].forEach(slotId => {
            const subId = daySchedule[slotId];
            if (subId) newTotals[subId] = (newTotals[subId] || 0) + 1;
         });
         if (daySchedule[5]) {
            const subId = daySchedule[5];
            const weight = daySchedule.config?.weight || 3;
            newTotals[subId] = (newTotals[subId] || 0) + weight;
         }
      }
      current.setDate(current.getDate() + 1);
    }

    // 2. Calc Attended from History
    Object.keys(history).forEach(dateStr => {
        const historyDate = new Date(dateStr);
        historyDate.setHours(0,0,0,0);
        if (historyDate < start) return; 

        const dayRecords = history[dateStr];
        const dayName = dayNames[historyDate.getDay()];
        const daySchedule = schedule[dayName];

        if (dayRecords && daySchedule) {
            Object.keys(dayRecords).forEach(slotIdStr => {
                const slotId = parseInt(slotIdStr);
                const status = dayRecords[slotId];
                let subId = daySchedule[slotId];
                let weight = 1;
                if (slotId === 5) weight = daySchedule.config?.weight || 3;

                if (subId && status === 'present') {
                    newAttended[subId] = (newAttended[subId] || 0) + weight;
                }
            });
        }
    });

    const needsUpdate = subjects.some(s => s.total !== (newTotals[s.id] || 0) || s.attended !== (newAttended[s.id] || 0));
    if (needsUpdate) {
       const updatedSubjects = subjects.map(s => ({ 
           ...s, 
           total: newTotals[s.id] || 0,
           attended: newAttended[s.id] || 0
        }));
       setSubjects(updatedSubjects); 
    }
  }, [semesterStartDate, schedule, subjects.length, history, dataLoading]);

  // Helpers
  const getDateKey = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };
  const resetTime = (date) => { const d = new Date(date); d.setHours(0, 0, 0, 0); return d; };
  const getDayName = (date) => days[date.getDay() === 0 ? 6 : date.getDay() - 1];
  const getSubject = (id) => subjects.find(s => s.id === parseInt(id));
  const changeDashboardDate = (offset) => {
    const newDate = new Date(dashboardDate);
    newDate.setDate(newDate.getDate() + offset);
    const normalizedNew = resetTime(newDate);
    const normalizedStart = resetTime(new Date(semesterStartDate));
    const normalizedToday = resetTime(new Date());
    if (normalizedNew < normalizedStart) return;
    if (normalizedNew > normalizedToday) return;
    setDashboardDate(newDate);
  };

  const handleSignOut = async () => {
    try { await signOut(auth); setSubjects([]); setHistory({}); } catch (error) { console.error(error); }
  };

  const markAttendance = (slotId, subjectId, type, weight = 1) => {
    if (resetTime(dashboardDate) > resetTime(new Date())) return;
    const dateKey = getDateKey(dashboardDate);
    const currentDayHistory = history[dateKey] || {};
    const previousStatus = currentDayHistory[slotId]; 
    if (previousStatus === type) return;

    const newHistory = { ...history, [dateKey]: { ...currentDayHistory, [slotId]: type } };
    setHistory(newHistory);
    saveHistoryData(newHistory);
  };

  const parseAndImportSubjects = () => {
    const lines = importText.split('\n');
    let currentSubjects = [...subjects];
    let maxId = currentSubjects.length > 0 ? Math.max(...currentSubjects.map(s => s.id)) : 0;
    const colors = ['bg-orange-100 text-orange-600', 'bg-teal-100 text-teal-600', 'bg-indigo-100 text-indigo-600', 'bg-rose-100 text-rose-600'];
    lines.forEach(line => {
        if (!line.trim()) return;
        const delimiter = line.includes(':') ? ':' : (line.includes('-') ? '-' : ' ');
        const parts = line.split(delimiter);
        let code = parts[0].trim().toUpperCase();
        let name = parts.length > 1 ? parts.slice(1).join(delimiter).trim() : code;
        if (code.length < 2) return;
        if (!currentSubjects.find(s => s.code === code)) {
            maxId++;
            currentSubjects.push({ id: maxId, name, code, attended: 0, total: 0, color: colors[(maxId - 1) % colors.length] });
        }
    });
    setSubjects(currentSubjects);
    saveMainData(currentSubjects, undefined, undefined, undefined);
    setShowSubjectImportModal(false);
    setImportText('');
  };

  const parseAndImportSchedule = () => {
    const lines = importText.split('\n');
    const newSchedule = { ...schedule };
    let currentSubjects = [...subjects];
    let maxId = currentSubjects.length > 0 ? Math.max(...currentSubjects.map(s => s.id)) : 0;
    const colors = ['bg-orange-100 text-orange-600', 'bg-teal-100 text-teal-600', 'bg-indigo-100 text-indigo-600', 'bg-rose-100 text-rose-600'];
    lines.forEach(line => {
      if (!line.trim()) return;
      const parts = line.split(/[:|-]/);
      if (parts.length < 2) return;
      const dayStr = parts[0].trim().toLowerCase();
      const dayKey = Object.keys(schedule).find(d => d.toLowerCase().startsWith(dayStr.substring(0, 3)));
      if (!dayKey) return;
      const codes = parts[1].split(',').map(c => c.trim().toUpperCase());
      const daySlots = { ...newSchedule[dayKey] };
      codes.forEach((code, index) => {
        if (index >= 5) return; 
        const slotId = index + 1; 
        if (code === 'FREE' || code === 'LEISURE' || code === '') { daySlots[slotId] = null; } 
        else {
           let sub = currentSubjects.find(s => s.code === code || s.name.toUpperCase() === code);
           if (!sub) {
               maxId++;
               sub = { id: maxId, name: code, code, attended: 0, total: 0, color: colors[(maxId - 1) % colors.length] };
               currentSubjects.push(sub);
           }
           daySlots[slotId] = sub.id;
        }
      });
      newSchedule[dayKey] = daySlots;
    });
    setSubjects(currentSubjects);
    setSchedule(newSchedule);
    saveMainData(currentSubjects, newSchedule, undefined, undefined);
    setShowImportModal(false);
    setImportText('');
  };

  const addSubject = (name, code) => {
    if (!name.trim()) return;
    const newId = subjects.length > 0 ? Math.max(...subjects.map(s => s.id), 0) + 1 : 1;
    const colors = ['bg-orange-100 text-orange-600', 'bg-teal-100 text-teal-600', 'bg-indigo-100 text-indigo-600', 'bg-rose-100 text-rose-600'];
    const subjectCode = code.trim() ? code.trim().toUpperCase() : name.substring(0, 3).toUpperCase();
    const randomColor = colors[(newId - 1) % colors.length];
    const newSub = { id: newId, name, attended: 0, total: 0, color: randomColor, code: subjectCode };
    const newSubjects = [...subjects, newSub];
    setSubjects(newSubjects);
    saveMainData(newSubjects, undefined, undefined, undefined);
  };

  const assignSlot = (day, slotId, subjectId) => {
    const updatedSchedule = { ...schedule, [day]: { ...schedule[day], [slotId]: subjectId === "" ? null : parseInt(subjectId) } };
    setSchedule(updatedSchedule);
    saveMainData(undefined, updatedSchedule, undefined, undefined);
  };

  const toggleAfternoonConfig = (day) => {
    const currentConfig = schedule[day].config || { end: '04:30', weight: 3 };
    const newConfig = currentConfig.end === '04:30' ? { end: '03:40', weight: 2 } : { end: '04:30', weight: 3 };
    const updatedSchedule = { ...schedule, [day]: { ...schedule[day], config: newConfig } };
    setSchedule(updatedSchedule);
    saveMainData(undefined, updatedSchedule, undefined, undefined);
  };

  const removeSubject = (id) => {
    const newSubjects = subjects.filter(s => s.id !== id);
    const newSchedule = { ...schedule };
    Object.keys(newSchedule).forEach(day => {
      Object.keys(newSchedule[day]).forEach(slot => {
        if (newSchedule[day][slot] === id) newSchedule[day][slot] = null;
      });
    });
    setSubjects(newSubjects);
    setSchedule(newSchedule);
    saveMainData(newSubjects, newSchedule, undefined, undefined);
  };

  const overallAttended = subjects.reduce((acc, curr) => acc + curr.attended, 0);
  const overallTotal = subjects.reduce((acc, curr) => acc + curr.total, 0);
  const overallPct = overallTotal === 0 ? 0 : (overallAttended / overallTotal) * 100;
  const todayDateStr = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  const startDateFormatted = new Date(semesterStartDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  const dashboardDayName = getDayName(dashboardDate);

  const getMascotReaction = (percentage) => {
    if (percentage >= 90) return { icon: <Award size={32} />, text: "Superstar!", mood: "bg-yellow-100 text-yellow-600" };
    if (percentage >= targetPercentage) return { icon: <Smile size={32} />, text: "Great job!", mood: "bg-green-100 text-green-600" };
    if (percentage >= targetPercentage - 10) return { icon: <Meh size={32} />, text: "Careful...", mood: "bg-orange-100 text-orange-600" };
    return { icon: <Frown size={32} />, text: "Catch up!", mood: "bg-red-100 text-red-600" };
  };
  const mascot = getMascotReaction(overallPct);

  // --- RENDERERS ---

  const renderDashboard = () => (
    <div className="space-y-6 animate-fade-in-up">
      {/* Hero Stats */}
      <div className="bg-indigo-500 rounded-3xl p-6 text-white shadow-xl shadow-indigo-200 relative overflow-hidden">
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-white opacity-10 rounded-full"></div>
        <div className="relative z-10">
          <div className="flex justify-between items-start mb-4">
             <div>
                <p className="text-indigo-100 font-medium mb-1">{greeting} {user?.displayName ? user.displayName.split(' ')[0] : 'Student'}!</p>
                <h1 className="text-3xl font-bold">Your Status</h1>
             </div>
             <div className="bg-indigo-600/40 backdrop-blur-md px-3 py-1.5 rounded-2xl border border-indigo-400/30 flex items-center gap-2">
                <CalendarDays size={14} className="text-indigo-200" />
                <div className="flex flex-col">
                    <span className="text-[9px] text-indigo-200 uppercase font-bold leading-none">Semester Start</span>
                    <input 
                      type="date" 
                      value={semesterStartDate} 
                      onChange={(e) => { 
                          setSemesterStartDate(e.target.value); 
                          // HARD RESET LOGIC:
                          setHistory({});
                          saveHistoryData({}); 
                          saveMainData(undefined, undefined, e.target.value, undefined); 
                      }} 
                      className="bg-transparent border-none text-white text-xs font-bold p-0 focus:ring-0 w-24 cursor-pointer" 
                    />
                </div>
             </div>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 bg-indigo-600/30 p-2 pr-4 rounded-2xl w-fit backdrop-blur-sm">
               <div className={`p-2 rounded-xl bg-white text-indigo-600`}>{mascot.icon}</div>
               <div><p className="text-2xl font-bold leading-none">{overallPct.toFixed(2)}%</p><p className="text-xs text-indigo-100">Target: {targetPercentage}%</p></div>
            </div>
            <div className="relative w-20 h-20 flex items-center justify-center">
               <svg className="w-full h-full transform -rotate-90">
                 <circle cx="40" cy="40" r="32" stroke="currentColor" strokeWidth="6" fill="transparent" className="text-indigo-400 opacity-30" />
                 <circle cx="40" cy="40" r="32" stroke="currentColor" strokeWidth="6" fill="transparent" strokeDasharray={201} strokeDashoffset={201 - (201 * (overallPct || 0)) / 100} className="text-white transition-all duration-1000 ease-out" strokeLinecap="round" />
               </svg>
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-between items-center mb-4 px-2 bg-white p-3 rounded-2xl shadow-sm border border-gray-100">
          <button disabled={resetTime(dashboardDate).getTime() <= resetTime(semesterStartDate).getTime()} onClick={() => changeDashboardDate(-1)} className="p-2 rounded-xl hover:bg-gray-100 text-gray-500 disabled:opacity-30 disabled:cursor-not-allowed"><ChevronLeft size={20} /></button>
          <div className="flex flex-col items-center">
             <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-gray-800">{dashboardDayName}</h2>
                {getDateKey(dashboardDate) === getDateKey(new Date()) && <span className="text-[10px] font-bold bg-indigo-100 text-indigo-600 px-2 py-0.5 rounded-full">TODAY</span>}
             </div>
             <div className="flex items-center gap-2 text-sm text-gray-400 font-medium">
               <Calendar size={14} />
               <input type="date" min={semesterStartDate} max={getDateKey(new Date())} value={getDateKey(dashboardDate)} onChange={(e) => changeDashboardDate((new Date(e.target.value) - dashboardDate) / (1000 * 60 * 60 * 24))} className="bg-transparent border-none outline-none p-0 w-24 text-center cursor-pointer hover:text-indigo-500" />
             </div>
          </div>
          <button disabled={resetTime(dashboardDate).getTime() >= resetTime(new Date()).getTime()} onClick={() => changeDashboardDate(1)} className="p-2 rounded-xl hover:bg-gray-100 text-gray-500 disabled:opacity-30 disabled:cursor-not-allowed"><ChevronRight size={20} /></button>
      </div>

      <div className="space-y-3 relative">
          <div className="absolute left-6 top-4 bottom-4 w-0.5 bg-gray-200 z-0"></div>
          {baseTimeSlots.map((slot) => {
            const subId = schedule[dashboardDayName]?.[slot.id];
            const sub = getSubject(subId);
            const labConfig = schedule[dashboardDayName]?.config || { end: '04:30', weight: 3 };
            const status = history[getDateKey(dashboardDate)]?.[slot.id];
            
            if (slot.type === 'break') return <div key={slot.id} className="relative z-10 flex items-center gap-4 py-2 opacity-75"><div className="w-12 text-right text-xs font-bold text-gray-400">{slot.time.split('-')[0]}</div><div className="w-8 h-8 rounded-full bg-orange-100 border-2 border-white flex items-center justify-center text-orange-500 shadow-sm">{slot.id === 'lunch' ? '🍔' : <Coffee size={14} />}</div><div className="text-xs font-bold text-gray-400 uppercase tracking-wider bg-gray-50 px-3 py-1 rounded-full">{slot.label}</div></div>;

            if (slot.type === 'lab') {
                if (!sub) return <div key={slot.id} className="relative z-10 flex gap-4"><div className="w-12 pt-4 text-right"><span className="block text-xs font-bold text-gray-800">02:00</span></div><div className="flex-1 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-3xl p-4 border border-yellow-100 flex items-center gap-4 opacity-70"><div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-2xl shadow-sm"><Sun className="text-orange-400" /></div><div><h3 className="font-bold text-gray-700 text-lg">Leisure</h3><p className="text-xs text-gray-500">No labs.</p></div></div></div>;
                return (
                    <div key={slot.id} className="relative z-10 flex gap-4">
                        <div className="w-12 pt-4 text-right"><span className="block text-xs font-bold text-gray-800">02:00</span><span className="block text-[10px] text-gray-400">Lab</span></div>
                        <Card className={`relative flex-1 !p-4 border-teal-100 transition-colors ${status ? 'bg-white' : 'bg-teal-50'}`}>
                            {resetTime(dashboardDate) < resetTime(new Date()) && !status && <div className="absolute top-2 right-2"><span className="bg-orange-100 text-orange-600 text-[9px] font-bold px-2 py-1 rounded-full flex items-center gap-1 border border-orange-200"><AlertCircle size={9}/> Not Marked</span></div>}
                            <div className="flex items-center gap-3 mb-2"><div className={`w-auto min-w-[3rem] h-10 px-2 rounded-xl flex items-center justify-center text-[10px] sm:text-xs font-bold text-center ${sub.color}`}>{sub.code}</div><div className="flex-1 min-w-0"><h3 className="font-bold text-teal-900 truncate">{sub.name}</h3><p className="text-xs text-teal-600 font-medium">{labConfig.weight} Periods</p></div></div>
                            <div className="flex gap-2 mt-2"><button onClick={() => markAttendance(slot.id, sub.id, 'present', labConfig.weight)} className={`flex-1 py-2 rounded-xl text-sm font-bold shadow-sm transition-all ${status === 'present' ? 'bg-teal-600 text-white scale-95 ring-2 ring-teal-200' : 'bg-teal-500 text-white hover:bg-teal-600'}`}>Present</button><button onClick={() => markAttendance(slot.id, sub.id, 'absent', labConfig.weight)} className={`flex-1 py-2 rounded-xl text-sm font-bold border transition-all ${status === 'absent' ? 'bg-red-500 text-white border-red-500 scale-95 ring-2 ring-red-200' : 'bg-white text-red-500 border-red-100 hover:bg-red-50'}`}>Missed</button></div>
                        </Card>
                    </div>
                );
            }

            if (!sub) return <div key={slot.id} className="relative z-10 flex gap-4"><div className="w-12 pt-4 text-right"><span className="block text-xs font-bold text-gray-800">{slot.time.split('-')[0]}</span></div><div className="flex-1 border-2 border-dashed border-gray-200 rounded-3xl p-4 flex items-center gap-3 opacity-50"><div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center text-gray-400"><Clock size={20} /></div><span className="text-sm font-medium text-gray-400">Free Period</span></div></div>;

            return (
                <div key={slot.id} className="relative z-10 flex gap-4">
                    <div className="w-12 pt-4 text-right"><span className="block text-xs font-bold text-gray-800">{slot.time.split('-')[0]}</span></div>
                    <Card className={`relative flex-1 flex items-center justify-between !p-4 hover:scale-[1.01] transition-all ${status ? 'border-indigo-200 shadow-md' : ''}`}>
                        {resetTime(dashboardDate) < resetTime(new Date()) && !status && <div className="absolute top-1 right-2"><span className="bg-orange-100 text-orange-600 text-[9px] font-bold px-2 py-1 rounded-full flex items-center gap-1 border border-orange-200"><AlertCircle size={9}/> Not Marked</span></div>}
                        <div className="flex items-center gap-3 flex-1 min-w-0"><div className={`w-auto min-w-[3rem] h-10 px-2 rounded-xl flex items-center justify-center text-[10px] sm:text-xs font-bold text-center ${sub.color}`}>{sub.code}</div><div className="flex-1 min-w-0"><h3 className="font-bold text-gray-700 text-sm truncate">{sub.name}</h3><p className="text-xs text-gray-400">{slot.label}</p></div></div>
                        <div className="flex gap-2 ml-2 shrink-0"><button onClick={() => markAttendance(slot.id, sub.id, 'present', 1)} className={`w-9 h-9 rounded-lg flex items-center justify-center transition-all ${status === 'present' ? 'bg-green-500 text-white shadow-lg ring-2 ring-green-200 scale-90' : 'bg-green-50 text-green-500 hover:bg-green-500 hover:text-white'}`}><Check size={18} strokeWidth={3} /></button><button onClick={() => markAttendance(slot.id, sub.id, 'absent', 1)} className={`w-9 h-9 rounded-lg flex items-center justify-center transition-all ${status === 'absent' ? 'bg-red-500 text-white shadow-lg ring-2 ring-red-200 scale-90' : 'bg-red-50 text-red-500 hover:bg-red-500 hover:text-white'}`}><X size={18} strokeWidth={3} /></button></div>
                    </Card>
                </div>
            );
          })}
      </div>

      <div className="pt-4">
         <h2 className="text-xl font-bold text-gray-800 mb-4 px-2">Subject Breakdown</h2>
         <div className="grid grid-cols-2 gap-3">
            {subjects.map(sub => {
               const hasClasses = sub.total > 0;
               const subPct = hasClasses ? (sub.attended / sub.total) * 100 : 0;
               const isSafe = subPct >= targetPercentage;
               return (
                 <div key={sub.id} className="bg-white p-3 rounded-2xl border border-gray-100">
                    <div className="flex justify-between items-center mb-2">
                        <span className={`text-xs font-extrabold px-2 py-1 rounded bg-gray-100 text-gray-600`}>{sub.code}</span>
                        {hasClasses && <span className={`text-xs font-bold px-1.5 py-0.5 rounded ${isSafe ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>{subPct.toFixed(2)}%</span>}
                    </div>
                    <h3 className="font-bold text-gray-700 text-xs mb-1 truncate">{sub.name}</h3>
                    <div className="flex justify-between items-end mb-1"><span className="text-[10px] text-gray-400 font-medium">{sub.attended} / {sub.total} Classes</span></div>
                    {hasClasses && <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden"><div className={`h-full rounded-full ${isSafe ? 'bg-green-400' : 'bg-red-400'}`} style={{ width: `${subPct}%`}}></div></div>}
                 </div>
               )
            })}
         </div>
      </div>
    </div>
  );

  const renderSchedule = () => (
    <div className="space-y-6 animate-fade-in-up">
       <div className="text-center mb-6 flex justify-between items-center">
         <div>
            <h2 className="text-2xl font-bold text-gray-800 text-left">Weekly Planner</h2>
            <p className="text-gray-400 text-sm text-left">Configure your weekly classes</p>
         </div>
         <div className="flex gap-2">
            {!isEditingSchedule ? (
                <Button variant="secondary" onClick={() => setIsEditingSchedule(true)} className="px-3 py-2 rounded-xl text-sm"><Edit size={18} /> Edit Schedule</Button>
            ) : (
                <Button variant="success" onClick={() => setIsEditingSchedule(false)} className="px-3 py-2 rounded-xl text-sm"><Check size={18} /> Save Changes</Button>
            )}
            <Button variant="ghost" className="px-3 py-2 bg-indigo-50 text-indigo-600 rounded-xl text-sm" onClick={() => { setShowImportModal(true); setImportText(''); }}><Info size={18} /> Import Text</Button>
         </div>
       </div>

       <div className="flex overflow-x-auto gap-3 py-2 no-scrollbar px-2">
          {days.filter(d => d !== 'Sunday').map(day => (
            <button key={day} onClick={() => setPlanningDay(day)} className={`flex-shrink-0 px-5 py-3 rounded-2xl font-bold transition-all ${planningDay === day ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-200' : 'bg-white text-gray-400 hover:bg-gray-50'}`}>{day.substring(0, 3)}</button>
          ))}
       </div>
       <Card>
         <h3 className="font-bold text-gray-700 mb-6 flex items-center gap-2"><Calendar className="text-indigo-500" size={20}/>{planningDay}'s Timetable</h3>
         <div className="space-y-4">
           {baseTimeSlots.map(slot => {
             if (slot.type === 'break') return <div key={slot.id} className="flex items-center justify-center py-2 bg-orange-50 rounded-xl border border-orange-100 border-dashed"><Coffee size={16} className="text-orange-400 mr-2" /><span className="text-xs font-bold text-orange-400 uppercase tracking-widest">{slot.label} ({slot.time})</span></div>;
             
             const getSubjectName = (subId) => {
                 if (!subId) return "Free Period / Leisure";
                 const sub = subjects.find(s => s.id === parseInt(subId));
                 return sub ? `${sub.code} - ${sub.name}` : "Unknown Subject";
             };

             if (slot.type === 'lab') {
               return (
                <div key={slot.id} className="space-y-2">
                   <div className="flex items-center justify-between gap-4">
                     <div className="w-24 shrink-0"><p className="text-xs font-bold text-gray-500 uppercase">{slot.label}</p><p className="text-[10px] text-gray-400 font-medium">Starts 02:00</p></div>
                     <div className="flex-1 relative">
                        {isEditingSchedule ? (
                            <>
                                <select value={schedule[planningDay]?.[slot.id] || ""} onChange={(e) => assignSlot(planningDay, slot.id, e.target.value)} className="w-full bg-teal-50 border-none rounded-xl p-3 text-sm font-medium text-teal-800 focus:ring-2 focus:ring-teal-200 outline-none appearance-none cursor-pointer"><option value="">-- Leisure (No Lab) --</option>{subjects.map(s => <option key={s.id} value={s.id}>[{s.code}] {s.name}</option>)}</select>
                                <div className="absolute right-3 top-3.5 pointer-events-none text-teal-500"><Plus size={16} className="transform rotate-45" /></div>
                            </>
                        ) : (
                            <div className="w-full bg-teal-50/50 border border-teal-100 rounded-xl p-3 text-sm font-medium text-teal-800 flex items-center justify-between">
                                <span>{getSubjectName(schedule[planningDay]?.[slot.id])}</span>
                                {schedule[planningDay]?.config.end && <span className="text-[10px] bg-teal-100 px-2 py-1 rounded-full">Ends {schedule[planningDay].config.end}</span>}
                            </div>
                        )}
                     </div>
                   </div>
                   {isEditingSchedule && (
                       <div className="flex justify-end"><button onClick={() => toggleAfternoonConfig(planningDay)} className={`text-[10px] font-bold px-3 py-1.5 rounded-lg flex items-center gap-2 transition-all ${schedule[planningDay].config.end === '04:30' ? 'bg-indigo-100 text-indigo-600' : 'bg-gray-100 text-gray-500'}`}>{schedule[planningDay].config.end === '04:30' ? <><span>Ends 4:30 PM (3 Periods)</span> <ToggleRight size={14}/></> : <><span>Ends 3:40 PM (2 Periods)</span> <Clock size={14}/></>}</button></div>
                   )}
                </div>
               );
             }
             return (
               <div key={slot.id} className="flex items-center justify-between gap-4">
                 <div className="w-24 shrink-0"><p className="text-xs font-bold text-gray-500 uppercase">{slot.label}</p><p className="text-[10px] text-gray-400 font-medium">{slot.time}</p></div>
                 <div className="flex-1 relative">
                    {isEditingSchedule ? (
                        <>
                            <select value={schedule[planningDay]?.[slot.id] || ""} onChange={(e) => assignSlot(planningDay, slot.id, e.target.value)} className="w-full bg-gray-50 border-none rounded-xl p-3 text-sm font-medium text-gray-700 focus:ring-2 focus:ring-indigo-200 outline-none appearance-none cursor-pointer"><option value="">-- Free Period --</option>{subjects.map(s => <option key={s.id} value={s.id}>[{s.code}] {s.name}</option>)}</select>
                            <div className="absolute right-3 top-3.5 pointer-events-none text-gray-400"><Plus size={16} className="transform rotate-45" /></div>
                        </>
                    ) : (
                        <div className="w-full bg-gray-50 border border-gray-100 rounded-xl p-3 text-sm font-medium text-gray-600">
                            {getSubjectName(schedule[planningDay]?.[slot.id])}
                        </div>
                    )}
                 </div>
               </div>
             );
           })}
         </div>
       </Card>
    </div>
  );

  const renderSettings = () => (
    <div className="space-y-6 animate-fade-in-up">
       <div className="text-center mb-6"><h2 className="text-2xl font-bold text-gray-800">Settings</h2></div>
       <Card>
         <div className="mb-6">
           <label className="flex justify-between items-center mb-4"><span className="font-bold text-gray-700">Target Goal</span><span className="text-indigo-500 font-bold bg-indigo-50 px-3 py-1 rounded-lg">{targetPercentage}%</span></label>
           <input type="range" min="60" max="100" value={targetPercentage} onChange={(e) => { setTargetPercentage(parseInt(e.target.value)); saveMainData(undefined, undefined, undefined, parseInt(e.target.value)); }} className="w-full h-4 bg-gray-100 rounded-full appearance-none cursor-pointer accent-indigo-500"/>
         </div>
         
         <div className="border-t border-gray-100 pt-6">
           <div className="flex justify-between items-center mb-4"><h3 className="font-bold text-gray-700">Your Subjects</h3><Button variant="ghost" className="text-[10px] h-8 px-3 bg-indigo-50 text-indigo-600" onClick={() => { setShowSubjectImportModal(true); setImportText(''); }}><FileText size={14} /> Bulk Import</Button></div>
           <div className="space-y-3 mb-6">
             {subjects.map(sub => (
               <div key={sub.id} className="p-4 rounded-2xl bg-gray-50 border border-gray-100 hover:border-indigo-100 transition-colors flex items-center justify-between">
                 <div className="flex items-center gap-3">
                   <span className="text-xs font-bold bg-white p-2 rounded-xl shadow-sm min-w-[3rem] text-center">{sub.code}</span>
                   <span className="font-bold text-gray-600">{sub.name}</span>
                 </div>
                 <button onClick={() => removeSubject(sub.id)} className="text-gray-300 hover:text-red-400 p-2"><Trash2 size={16} /></button>
               </div>
             ))}
           </div>
           <div className="flex flex-col sm:flex-row gap-2">
             <input id="new-sub-name" placeholder="Subject Name" className="flex-1 bg-gray-50 border-none rounded-xl p-3 text-sm font-medium focus:ring-2 focus:ring-indigo-200 outline-none"/>
             <input id="new-sub-code" placeholder="Code (e.g. CS101)" className="w-full sm:w-32 bg-gray-50 border-none rounded-xl p-3 text-sm font-bold focus:ring-2 focus:ring-indigo-200 outline-none text-center uppercase" maxLength="6" />
             <Button onClick={() => { const name = document.getElementById('new-sub-name'); const code = document.getElementById('new-sub-code'); addSubject(name.value, code.value); name.value = ''; code.value = ''; }}>Add</Button>
           </div>
         </div>
       </Card>
    </div>
  );

  // --- RENDER RETURN ---
  if (authLoading) return <div className="min-h-screen flex items-center justify-center bg-indigo-50"><Loader className="animate-spin text-indigo-600" size={32} /></div>;
  if (!user) return <AuthScreen />;
  if (dataLoading) return <div className="min-h-screen flex items-center justify-center bg-indigo-50"><div className="flex flex-col items-center gap-2"><Loader className="animate-spin text-indigo-600" size={32} /><p className="text-indigo-600 text-sm font-medium animate-pulse">Syncing Data...</p></div></div>;

  return (
    <div className="min-h-screen bg-[#F0F4F8] font-sans text-slate-600 pb-24 md:pb-0 md:pl-28 selection:bg-indigo-100">
      <nav className="fixed bottom-6 left-6 right-6 md:top-6 md:left-6 md:right-auto md:bottom-6 w-auto md:w-20 bg-white/90 backdrop-blur-md border border-white/20 shadow-xl shadow-indigo-100/50 rounded-[2rem] z-50 flex md:flex-col justify-evenly items-center p-2 md:py-8">
        {[{ id: 'dashboard', icon: <BarChart2 size={24} />, label: 'Home' }, { id: 'schedule', icon: <Calendar size={24} />, label: 'Plan' }, { id: 'settings', icon: <Settings size={24} />, label: 'Config' }].map(item => (
          <button key={item.id} onClick={() => setActiveTab(item.id)} className={`relative p-4 rounded-2xl transition-all duration-300 group ${activeTab === item.id ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-200 -translate-y-1' : 'text-gray-400 hover:bg-indigo-50 hover:text-indigo-500'}`}>
            {item.icon}
            {activeTab === item.id && <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-400 rounded-full border-2 border-white"></span>}
          </button>
        ))}
      </nav>

      <main className="max-w-xl mx-auto p-6 md:py-10">
        {activeTab === 'dashboard' && renderDashboard()}
        {activeTab === 'schedule' && renderSchedule()}
        {activeTab === 'settings' && renderSettings()}
        {activeTab === 'settings' && (
            <div className="mt-8 text-center">
                <button onClick={handleSignOut} className="text-red-500 font-bold hover:bg-red-50 px-4 py-2 rounded-xl transition-colors flex items-center justify-center gap-2 mx-auto"><LogOut size={18} /> Sign Out</button>
                <p className="text-[10px] text-gray-300 mt-2">Logged in as {user.email}</p>
            </div>
        )}
      </main>

      <Modal isOpen={showImportModal} onClose={() => setShowImportModal(false)} title="Import Schedule">
        <div className="space-y-4">
          <div className="bg-blue-50 p-3 rounded-xl flex gap-3 items-start border border-blue-100">
            <div className="bg-blue-100 p-2 rounded-lg text-blue-600 mt-1"><Info size={16} /></div>
            <div><h4 className="text-xs font-bold text-blue-700">Quick Text Import</h4><p className="text-[10px] text-blue-600 leading-relaxed">Paste your timetable below. If you have an image, upload it to the chat and ask the AI to "Extract this as text for the app."</p></div>
          </div>
          <div className="bg-gray-100 p-2 rounded text-xs font-mono mb-2">Mon: MAT101, PHY102...</div>
          <textarea value={importText} onChange={(e) => setImportText(e.target.value)} placeholder="Paste here..." className="w-full h-40 p-3 bg-gray-50 rounded-xl text-sm font-mono border border-gray-200 focus:ring-2 focus:ring-indigo-200 outline-none" />
          <div className="flex gap-2"><Button variant="ghost" onClick={() => setShowImportModal(false)} className="flex-1">Cancel</Button><Button onClick={parseAndImportSchedule} className="flex-1">Import Schedule</Button></div>
        </div>
      </Modal>

      <Modal isOpen={showSubjectImportModal} onClose={() => setShowSubjectImportModal(false)} title="Bulk Import Subjects">
        <div className="space-y-4">
          <p className="text-sm text-gray-500">Paste your list of subjects. Use format: <br/><code className="bg-gray-100 px-1 rounded">CODE: Subject Name</code></p>
          <div className="bg-gray-100 p-2 rounded text-xs font-mono mb-2">MAT101: Engineering Mathematics<br/>PHY102: Applied Physics</div>
          <textarea value={importText} onChange={(e) => setImportText(e.target.value)} placeholder="Paste here..." className="w-full h-40 p-3 bg-gray-50 rounded-xl text-sm font-mono border border-gray-200 focus:ring-2 focus:ring-indigo-200 outline-none" />
          <div className="flex gap-2"><Button variant="ghost" onClick={() => setShowSubjectImportModal(false)} className="flex-1">Cancel</Button><Button onClick={parseAndImportSubjects} className="flex-1">Add Subjects</Button></div>
        </div>
      </Modal>

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fade-in-up { animation: fadeInUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        .animate-slide-up { animation: slideUp 0.3s ease-out forwards; }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        .animate-fade-in { animation: fadeIn 0.2s ease-out forwards; }
      `}</style>
    </div>
  );
}