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

  const handleDownloadPDFHtml = () => {
    if (!results) return;

    const htmlContent = `
<!DOCTYPE html>
<html lang="bn">
<head>
  <meta charset="UTF-8">
  <title>Result Sheet - ${selectedClass}</title>
  <style>
    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      margin: 40px;
      color: #1e293b;
      background-color: #ffffff;
    }
    .header {
      text-align: center;
      margin-bottom: 40px;
    }
    .logo {
      width: 100px;
      height: 100px;
      object-fit: contain;
      border-radius: 50%;
      margin-bottom: 15px;
      border: 2px solid #e2e8f0;
    }
    h1 {
      margin: 0;
      font-size: 26px;
      color: #0f172a;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .subtitle {
      margin: 8px 0 0;
      font-size: 18px;
      color: #2563eb;
      font-weight: 700;
    }
    .meta-info {
      margin-top: 12px;
      font-size: 13px;
      color: #64748b;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 25px;
    }
    th, td {
      border: 1px solid #cbd5e1;
      padding: 12px 16px;
      text-align: center;
      font-size: 14px;
    }
    th {
      background-color: #f1f5f9;
      color: #0f172a;
      font-weight: 700;
    }
    tr:nth-child(even) {
      background-color: #f8fafc;
    }
    .rank-1 { background-color: #fef3c7 !important; font-weight: bold; }
    .rank-2 { background-color: #f1f5f9 !important; font-weight: bold; }
    .rank-3 { background-color: #ffedd5 !important; font-weight: bold; }
    .footer {
      margin-top: 60px;
      text-align: center;
      font-size: 13px;
      color: #64748b;
      border-top: 1px solid #e2e8f0;
      padding-top: 20px;
    }
    @media print {
      body { margin: 20px; }
      .no-print { display: none; }
    }
  </style>
</head>
<body>
  <div class="header">
    <img src="https://files.catbox.moe/hnl0lv.jpg" alt="Logo" class="logo">
    <h1>Moghalgaon Little Star Academy</h1>
    <div class="subtitle">শ্রেণী: ${selectedClass} - পরীক্ষার মেধা তালিকা (Merit List)</div>
    <div class="meta-info">তৈরির তারিখ: ${new Date().toLocaleDateString('bn-BD')} | MLSA Result Generator</div>
  </div>

  <table>
    <thead>
      <tr>
        <th style="width: 15%">মেধা স্থান</th>
        <th style="width: 25%">রোল নং</th>
        <th style="width: 20%">মোট মার্কস</th>
        <th style="width: 20%">মোট জিপিএ</th>
        <th style="width: 20%">গণনাকৃত গ্রেড পয়েন্ট</th>
      </tr>
    </thead>
    <tbody>
      ${results.map(student => `
        <tr class="${student.rank === 1 ? 'rank-1' : student.rank === 2 ? 'rank-2' : student.rank === 3 ? 'rank-3' : ''}">
          <td style="font-weight: bold;">
            ${student.rank === 1 ? '🥇 ' : student.rank === 2 ? '🥈 ' : student.rank === 3 ? '🥉 ' : ''}${student.rank}
          </td>
          <td style="font-family: monospace; font-size: 16px;">${student.roll}</td>
          <td>${student.marks}</td>
          <td style="font-weight: bold; color: #1d4ed8;">${student.gpa}</td>
          <td style="font-weight: bold; color: #15803d;">${student.calculatedGradePoint.toFixed(2)}</td>
        </tr>
      `).join('')}
    </tbody>
  </table>

  <div class="footer">
    Developed by Lutfur Rahman | MLSA Result Generator
  </div>

  <script>
    // Prompt print automatically upon opening the document
    setTimeout(function() {
      window.print();
    }, 500);
  </script>
</body>
</html>
    `;

    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Result_${selectedClass}_MLSA.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-black text-slate-100 font-sans p-2 sm:p-8 pb-24">
      <div className="max-w-4xl mx-auto space-y-6 sm:space-y-8">
        
        {/* Header Section */}
        <header className="bg-zinc-900 rounded-2xl shadow-sm border border-zinc-800 p-4 sm:p-8 text-center space-y-4 sm:space-y-6 print:bg-white print:border-none print:shadow-none print:p-0">
          <div className="inline-flex items-center justify-center mb-1">
            <img 
              src="https://files.catbox.moe/hnl0lv.jpg" 
              alt="Moghalgaon Little Star Academy Logo" 
              className="w-20 h-20 sm:w-28 sm:h-28 object-contain rounded-full shadow-lg border border-zinc-700/50"
              referrerPolicy="no-referrer"
            />
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white uppercase print:text-black">
            MLSA Result Generator
          </h1>

          <div className="max-w-xs mx-auto">
            {results === null ? (
              <div className="space-y-2 text-left">
                <label className="block text-xs sm:text-sm font-semibold text-zinc-400 uppercase tracking-wider ml-1">
                  ক্লাস নির্বাচন করুন
                </label>
                <select 
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 text-zinc-100 text-base sm:text-lg rounded-xl focus:ring-blue-500 focus:border-blue-500 block p-2 sm:p-3 outline-none transition-all"
                >
                  {CLASSES.map((cls) => (
                    <option key={cls} value={cls}>{cls}</option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="py-1.5 px-3 sm:py-2 sm:px-4 bg-blue-900/30 text-blue-300 font-semibold text-sm sm:text-lg rounded-xl border border-blue-800/50 inline-block">
                শ্রেণী: {selectedClass}
              </div>
            )}
          </div>
        </header>

        {/* Input Form Section */}
        {results === null && (
          <div className="bg-zinc-900 rounded-2xl shadow-sm border border-zinc-800 overflow-hidden">
            <div className="p-2 sm:p-6 sm:pb-0 overflow-x-auto">
              <table className="w-full text-left border-collapse table-fixed sm:table-auto">
                <thead>
                  <tr className="border-b-2 border-zinc-800 text-xs sm:text-sm">
                    <th className="pb-3 font-semibold text-zinc-400 px-1 sm:px-2 w-[22%] sm:w-auto sm:min-w-[120px]">রোল</th>
                    <th className="pb-3 font-semibold text-zinc-400 px-1 sm:px-2 w-[39%] sm:w-auto sm:min-w-[120px] text-center">মোট মার্কস</th>
                    <th className="pb-3 font-semibold text-zinc-400 px-1 sm:px-2 w-[39%] sm:w-auto sm:min-w-[150px] text-center">মোট জিপিএ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800">
                  {students.map((student, index) => (
                    <tr key={student.id} className="hover:bg-zinc-800/50 transition-colors">
                      <td className="py-2 px-1 sm:px-2 text-center">
                        <input
                          type="text"
                          value={student.roll}
                          onChange={(e) => handleChange(student.id, 'roll', e.target.value)}
                          placeholder={`রোল`}
                          className="w-full bg-zinc-950 border border-zinc-800 text-zinc-100 placeholder:text-zinc-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 p-1.5 sm:p-2.5 text-xs sm:text-sm text-center outline-none transition-all"
                        />
                      </td>
                      <td className="py-2 px-1 sm:px-2">
                        <input
                          type="number"
                          value={student.marks === '' ? '' : student.marks}
                          onChange={(e) => handleChange(student.id, 'marks', e.target.value)}
                          placeholder="marks"
                          className="w-full bg-zinc-950 border border-zinc-800 text-zinc-100 placeholder:text-zinc-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 p-1.5 sm:p-2.5 text-xs sm:text-sm text-center outline-none transition-all [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                        />
                      </td>
                      <td className="py-2 px-1 sm:px-2">
                        <input
                          type="number"
                          step="0.01"
                          value={student.gpa === '' ? '' : student.gpa}
                          onChange={(e) => handleChange(student.id, 'gpa', e.target.value)}
                          placeholder="GPA"
                          className="w-full bg-zinc-950 border border-zinc-800 text-zinc-100 placeholder:text-zinc-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 p-1.5 sm:p-2.5 text-xs sm:text-sm text-center outline-none transition-all [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-3 sm:p-6 flex flex-col sm:flex-row gap-3 justify-between bg-zinc-950/50 border-t border-zinc-800">
              <button
                onClick={handleAddRow}
                className="flex items-center justify-center gap-2 py-2.5 px-4 sm:py-3 sm:px-6 text-zinc-300 bg-zinc-900 border border-zinc-700 rounded-xl hover:bg-zinc-800 hover:text-white transition-all text-sm font-medium shadow-sm"
              >
                <Plus className="w-4 h-4 sm:w-5 sm:h-5" />
                আরো স্টুডেন্ট যোগ করুন
              </button>

              <button
                onClick={handleGenerateResults}
                className="flex items-center justify-center gap-2 py-3 px-6 sm:px-8 text-white bg-blue-600 rounded-xl hover:bg-blue-500 hover:shadow-md transition-all text-sm sm:text-base font-bold shadow-sm shadow-blue-900/20"
              >
                <Calculator className="w-4 h-4 sm:w-5 sm:h-5" />
                রেজাল্ট তৈরী করুন
              </button>
            </div>
          </div>
        )}

        {/* Results View Section */}
        {results !== null && (
          <div className="bg-zinc-900 rounded-2xl shadow-sm border border-zinc-800 overflow-hidden print:bg-white print:border-none print:shadow-none">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse table-fixed sm:table-auto">
                <thead>
                  <tr className="bg-zinc-950 border-b-2 border-zinc-800 text-xs sm:text-sm print:border-black print:bg-transparent">
                    <th className="py-3 px-2 sm:py-4 sm:px-6 font-bold text-zinc-300 print:text-black w-[20%] sm:w-auto">মেধা স্থান</th>
                    <th className="py-3 px-2 sm:py-4 sm:px-6 font-bold text-zinc-300 font-mono print:text-black w-[20%] sm:w-auto">রোল নং</th>
                    <th className="py-3 px-2 sm:py-4 sm:px-6 font-bold text-zinc-300 text-center print:text-black w-[20%] sm:w-auto">মোট মার্কস</th>
                    <th className="py-3 px-2 sm:py-4 sm:px-6 font-bold text-zinc-300 text-center print:text-black w-[20%] sm:w-auto">মোট জিপিএ</th>
                    <th className="py-3 px-2 sm:py-4 sm:px-6 font-bold text-zinc-300 text-center print:text-black w-[20%] sm:w-auto">গ্রেড পয়েন্ট</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800 print:divide-slate-300 text-xs sm:text-sm">
                  {results.map((student) => (
                    <tr 
                      key={student.id} 
                      className={`hover:bg-zinc-800/30 transition-colors ${
                        student.rank === 1 ? 'bg-amber-900/20' : 
                        student.rank === 2 ? 'bg-zinc-800/50' : 
                        student.rank === 3 ? 'bg-orange-900/20' : ''
                      }`}
                    >
                      <td className="py-3 px-2 sm:py-4 sm:px-6">
                        <div className="flex items-center gap-1 sm:gap-3 font-bold text-white print:text-black text-sm sm:text-lg">
                          {student.rank === 1 && <span className="text-amber-500 print:hidden text-xs sm:text-xl">🥇</span>}
                          {student.rank === 2 && <span className="text-slate-400 print:hidden text-xs sm:text-xl">🥈</span>}
                          {student.rank === 3 && <span className="text-orange-500 print:hidden text-xs sm:text-xl">🥉</span>}
                          {student.rank > 3 && <span className="w-4 hidden sm:inline-block print:hidden"></span>}
                          <span>{student.rank}</span>
                        </div>
                      </td>
                      <td className="py-3 px-2 sm:py-4 sm:px-6 font-mono font-medium text-zinc-300 print:text-black text-sm sm:text-lg">
                        {student.roll}
                      </td>
                      <td className="py-3 px-2 sm:py-4 sm:px-6 font-semibold text-zinc-400 text-center print:text-black">
                        {student.marks}
                      </td>
                      <td className="py-3 px-2 sm:py-4 sm:px-6 font-bold text-blue-400 text-center print:text-black">
                        {student.gpa}
                      </td>
                      <td className="py-3 px-2 sm:py-4 sm:px-6 font-bold text-green-400 text-center print:text-black">
                        {student.calculatedGradePoint.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            <div className="p-4 sm:p-6 bg-zinc-950/50 border-t border-zinc-800 print:hidden space-y-4">
              <div className="flex flex-col sm:flex-row gap-4 justify-between">
                <button
                  onClick={handleReset}
                  className="flex items-center justify-center gap-2 py-3 px-6 text-zinc-300 bg-zinc-900 border border-zinc-700 rounded-xl hover:bg-zinc-800 transition-all text-sm font-medium shadow-sm duration-200"
                >
                  <ArrowLeft className="w-5 h-5" />
                  তথ্য পরিবর্তন করুন
                </button>

                <button
                  onClick={handleDownloadPDFHtml}
                  className="flex items-center justify-center gap-3 py-3 px-8 text-white bg-green-600 hover:bg-green-500 rounded-xl transition-all font-bold text-sm shadow-md duration-200 w-full sm:w-auto"
                >
                  <span>📥</span>
                  PDF ফাইল ডাউনলোড করুন
                </button>
              </div>
              <p className="text-xs text-zinc-500 text-center sm:text-right mt-2 font-medium">
                💡 <span className="font-bold text-green-400">"PDF ফাইল ডাউনলোড করুন"</span> বাটনে ক্লিক করে ফাইলটি ডাউনলোড করে ওপেন করলেই সুন্দর অফলাইন কালার সেট সহ প্রিন্ট বা PDF সেভ করার অপশন পেয়ে যাবেন।
              </p>
            </div>
          </div>
        )}
        
        {/* Glowing RGB Footer */}
        <footer className="mt-8 sm:mt-12 text-center print:hidden">
          <div className="inline-flex items-center gap-2 px-6 py-3 rounded-full font-extrabold text-white text-xs sm:text-sm tracking-wide uppercase shadow-xl select-none animate-rgb-glow border border-white/20 transition-all hover:scale-105 duration-300">
            <span className="drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
              Developed by Lutfur Rahman
            </span>
          </div>
        </footer>

      </div>
    </div>
  );
}
