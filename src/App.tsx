import React, { useState } from 'react';
import { Plus, Trash2, Trophy, Calculator, ArrowLeft, Printer } from 'lucide-react';

const CLASSES = [
  'প্লে',
  'নার্সারী',
  'স্ট্যান্ডার্ড ওয়ান',
  'স্ট্যান্ডার্ড টু',
  'স্ট্যান্ডার্ড থ্রি',
  'স্ট্যান্ডার্ড ফোর',
  'স্ট্যান্ডার্ড ফাইভ'
];

type Student = {
  id: string;
  roll: string;
  marks: number | '';
  gpa: number | '';
};

type RankedStudent = Student & {
  rank: number;
  calculatedGradePoint: number;
};

export default function App() {
  const [selectedClass, setSelectedClass] = useState<string>(CLASSES[0]);
  const [students, setStudents] = useState<Student[]>(
    Array.from({ length: 20 }, (_, i) => ({
      id: crypto.randomUUID(),
      roll: (i + 1).toString(),
      marks: '',
      gpa: '',
    }))
  );
  const [results, setResults] = useState<RankedStudent[] | null>(null);

  const handleAddRow = () => {
    const nextRoll = (students.length + 1).toString();
    setStudents([...students, { id: crypto.randomUUID(), roll: nextRoll, marks: '', gpa: '' }]);
  };

  const handleRemoveRow = (id: string) => {
    if (students.length > 1) {
      setStudents(students.filter(s => s.id !== id));
    }
  };

  const handleChange = (id: string, field: keyof Student, value: string) => {
    setStudents(students.map(student => {
      if (student.id === id) {
        let parsedValue: string | number = value;
        if (field === 'marks' || field === 'gpa') {
          // Allow empty, otherwise parse as float
          parsedValue = value === '' ? '' : parseFloat(value);
          // Prevent NaN from being set directly
          if (Number.isNaN(parsedValue)) {
            parsedValue = '';
          }
        }
        return { ...student, [field]: parsedValue };
      }
      return student;
    }));
  };

  const getCalculatedGradePoint = (cls: string, gpa: number) => {
    switch (cls) {
      case 'প্লে':
      case 'নার্সারী':
        return (gpa - 2) / 4;
      case 'স্ট্যান্ডার্ড ওয়ান':
      case 'স্ট্যান্ডার্ড টু':
        return (gpa - 2) / 5;
      case 'স্ট্যান্ডার্ড থ্রি':
      case 'স্ট্যান্ডার্ড ফোর':
        return (gpa - 2) / 7;
      case 'স্ট্যান্ডার্ড ফাইভ':
        return gpa / 6;
      default:
        return 0;
    }
  };

  const handleGenerateResults = () => {
    // Filter out rows that are completely empty or missing required fields
    const validStudents = students.filter(s => 
      s.roll.trim() !== '' && s.marks !== '' && s.gpa !== ''
    );

    if (validStudents.length === 0) {
      alert("অনুগ্রহ করে অন্তত একজন শিক্ষার্থীর সঠিক তথ্য প্রদান করুন।");
      return;
    }

    // Add a random salt to cleanly resolve tie-breakers
    const withSalt = validStudents.map(s => ({
      ...s,
      randomSalt: Math.random(),
      calculatedGradePoint: getCalculatedGradePoint(selectedClass, Number(s.gpa))
    }));

    // Sorting logic:
    // 1. Highest GPA
    // 2. If GPA matches -> Highest Marks
    // 3. If both match -> Randomly place one after another
    const sorted = withSalt.sort((a, b) => {
      const gpaA = Number(a.gpa);
      const gpaB = Number(b.gpa);
      if (gpaB !== gpaA) return gpaB - gpaA;

      const marksA = Number(a.marks);
      const marksB = Number(b.marks);
      if (marksB !== marksA) return marksB - marksA;

      return a.randomSalt - b.randomSalt;
    });

    const ranked = sorted.map((s, index) => ({
      ...s,
      rank: index + 1
    }));

    setResults(ranked);
  };

  const handleReset = () => {
    setResults(null);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-black text-slate-100 font-sans p-4 sm:p-8 pb-24">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header Section */}
        <header className="bg-zinc-900 rounded-2xl shadow-sm border border-zinc-800 p-8 text-center space-y-6 print:bg-white print:border-none print:shadow-none print:p-0">
          <div className="inline-flex items-center justify-center mb-2">
            <img 
              src="https://files.catbox.moe/hnl0lv.jpg" 
              alt="Moghalgaon Little Star Academy Logo" 
              className="w-24 h-24 sm:w-28 sm:h-28 object-contain rounded-full shadow-lg border border-zinc-700/50"
              referrerPolicy="no-referrer"
            />
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white uppercase print:text-black">
            MLSA Result Generator
          </h1>

          <div className="max-w-xs mx-auto">
            {results === null ? (
              <div className="space-y-2 text-left">
                <label className="block text-sm font-semibold text-zinc-400 uppercase tracking-wider ml-1">
                  ক্লাস নির্বাচন করুন
                </label>
                <select 
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 text-zinc-100 text-lg rounded-xl focus:ring-blue-500 focus:border-blue-500 block p-3 outline-none transition-all"
                >
                  {CLASSES.map((cls) => (
                    <option key={cls} value={cls}>{cls}</option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="py-2 px-4 bg-blue-900/30 text-blue-300 font-semibold text-lg rounded-xl border border-blue-800/50 inline-block">
                শ্রেণী: {selectedClass}
              </div>
            )}
          </div>
        </header>

        {/* Input Form Section */}
        {results === null && (
          <div className="bg-zinc-900 rounded-2xl shadow-sm border border-zinc-800 overflow-hidden">
            <div className="p-4 sm:p-6 sm:pb-0 overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b-2 border-zinc-800">
                    <th className="pb-4 font-semibold text-zinc-400 px-2 min-w-[120px]">রোল নং</th>
                    <th className="pb-4 font-semibold text-zinc-400 px-2 min-w-[120px]">মোট মার্কস</th>
                    <th className="pb-4 font-semibold text-zinc-400 px-2 min-w-[150px]">মোট জিপিএ পয়েন্ট</th>
                    <th className="pb-4 w-12 text-center text-zinc-400 px-2">মুছুন</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800">
                  {students.map((student, index) => (
                    <tr key={student.id} className="hover:bg-zinc-800/50 transition-colors">
                      <td className="py-3 px-2 text-center">
                        <input
                          type="text"
                          value={student.roll}
                          onChange={(e) => handleChange(student.id, 'roll', e.target.value)}
                          placeholder={`রোল ${index + 1}`}
                          className="w-full bg-zinc-950 border border-zinc-800 text-zinc-100 placeholder:text-zinc-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 p-2.5 outline-none transition-all"
                        />
                      </td>
                      <td className="py-3 px-2">
                        <input
                          type="number"
                          value={student.marks === '' ? '' : student.marks}
                          onChange={(e) => handleChange(student.id, 'marks', e.target.value)}
                          placeholder="marks"
                          className="w-full bg-zinc-950 border border-zinc-800 text-zinc-100 placeholder:text-zinc-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 p-2.5 outline-none transition-all text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                        />
                      </td>
                      <td className="py-3 px-2">
                        <input
                          type="number"
                          step="0.01"
                          value={student.gpa === '' ? '' : student.gpa}
                          onChange={(e) => handleChange(student.id, 'gpa', e.target.value)}
                          placeholder="GPA"
                          className="w-full bg-zinc-950 border border-zinc-800 text-zinc-100 placeholder:text-zinc-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 p-2.5 outline-none transition-all text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                        />
                      </td>
                      <td className="py-3 px-2 rounded-r-lg text-center">
                        <button
                          onClick={() => handleRemoveRow(student.id)}
                          disabled={students.length === 1}
                          className="p-2.5 text-zinc-500 hover:text-red-400 hover:bg-red-950/50 disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-zinc-500 rounded-lg transition-all mx-auto block"
                          title="সারি মুছুন"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-4 sm:p-6 flex flex-col sm:flex-row gap-4 justify-between bg-zinc-950/50 border-t border-zinc-800">
              <button
                onClick={handleAddRow}
                className="flex items-center justify-center gap-2 py-3 px-6 text-zinc-300 bg-zinc-900 border border-zinc-700 rounded-xl hover:bg-zinc-800 hover:text-white transition-all font-medium shadow-sm"
              >
                <Plus className="w-5 h-5" />
                আরো স্টুডেন্ট যোগ করুন
              </button>

              <button
                onClick={handleGenerateResults}
                className="flex items-center justify-center gap-2 py-3 px-8 text-white bg-blue-600 rounded-xl hover:bg-blue-500 hover:shadow-md transition-all font-bold shadow-sm shadow-blue-900/20"
              >
                <Calculator className="w-5 h-5" />
                রেজাল্ট তৈরী করুন
              </button>
            </div>
          </div>
        )}

        {/* Results View Section */}
        {results !== null && (
          <div className="bg-zinc-900 rounded-2xl shadow-sm border border-zinc-800 overflow-hidden print:bg-white print:border-none print:shadow-none">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-zinc-950 border-b-2 border-zinc-800 print:border-black print:bg-transparent">
                    <th className="py-4 px-6 font-bold text-zinc-300 print:text-black">মেধা স্থান</th>
                    <th className="py-4 px-6 font-bold text-zinc-300 font-mono print:text-black">রোল নং</th>
                    <th className="py-4 px-6 font-bold text-zinc-300 text-center print:text-black">মোট মার্কস</th>
                    <th className="py-4 px-6 font-bold text-zinc-300 text-center print:text-black">মোট জিপিএ</th>
                    <th className="py-4 px-6 font-bold text-zinc-300 text-center print:text-black">গ্রেড পয়েন্ট</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800 print:divide-slate-300">
                  {results.map((student) => (
                    <tr 
                      key={student.id} 
                      className={`hover:bg-zinc-800/30 transition-colors ${
                        student.rank === 1 ? 'bg-amber-900/20' : 
                        student.rank === 2 ? 'bg-zinc-800/50' : 
                        student.rank === 3 ? 'bg-orange-900/20' : ''
                      }`}
                    >
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3 font-bold text-white print:text-black text-lg">
                          {student.rank === 1 && <span className="text-amber-500 print:hidden">🥇</span>}
                          {student.rank === 2 && <span className="text-slate-400 print:hidden">🥈</span>}
                          {student.rank === 3 && <span className="text-orange-500 print:hidden">🥉</span>}
                          {student.rank > 3 && <span className="w-6 hidden sm:inline-block print:hidden"></span>}
                          <span>{student.rank}</span>
                        </div>
                      </td>
                      <td className="py-4 px-6 font-mono font-medium text-zinc-300 print:text-black text-lg">
                        {student.roll}
                      </td>
                      <td className="py-4 px-6 font-semibold text-zinc-400 text-center print:text-black">
                        {student.marks}
                      </td>
                      <td className="py-4 px-6 font-bold text-blue-400 text-center print:text-black">
                        {student.gpa}
                      </td>
                      <td className="py-4 px-6 font-bold text-green-400 text-center print:text-black">
                        {student.calculatedGradePoint.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            <div className="p-6 flex flex-col sm:flex-row gap-4 justify-between bg-zinc-950/50 border-t border-zinc-800 print:hidden">
              <button
                onClick={handleReset}
                className="flex items-center justify-center gap-2 py-3 px-6 text-zinc-300 bg-zinc-900 border border-zinc-700 rounded-xl hover:bg-zinc-800 transition-all font-medium shadow-sm"
              >
                <ArrowLeft className="w-5 h-5" />
                তথ্য পরিবর্তন করুন
              </button>

              <button
                onClick={handlePrint}
                className="flex items-center justify-center gap-2 py-3 px-8 text-zinc-300 bg-zinc-900 border border-zinc-700 rounded-xl hover:bg-zinc-800 transition-all font-bold shadow-sm"
              >
                <Printer className="w-5 h-5" />
                প্রিন্ট করুন
              </button>
            </div>
          </div>
        )}
        
        {/* Glowing RGB Footer */}
        <footer className="mt-12 text-center print:hidden">
          <div className="inline-flex items-center gap-2 px-6 py-3 rounded-full font-extrabold text-white text-sm sm:text-base tracking-wide uppercase shadow-xl select-none animate-rgb-glow border border-white/20 transition-all hover:scale-105 duration-300">
            <span className="drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
              Developed by Lutfur Rahman
            </span>
          </div>
        </footer>

      </div>
    </div>
  );
}
