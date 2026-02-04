import React, { useState, useEffect, useMemo } from 'react';
import { 
  ClipboardList, 
  Download, 
  Plus, 
  LayoutDashboard 
} from 'lucide-react';
import { CaseLog, FormDataState, StatsData } from './types';
import { CaseForm } from './components/CaseForm';
import { CaseList } from './components/CaseList';
import { StatsDashboard } from './components/StatsDashboard';

export default function App() {
  const [cases, setCases] = useState<CaseLog[]>([]);
  const [activeTab, setActiveTab] = useState<'form' | 'list' | 'stats'>('form');
  const [editingCase, setEditingCase] = useState<CaseLog | null>(null);

  // Load from local storage
  useEffect(() => {
    const savedCases = localStorage.getItem('medStudentCases');
    if (savedCases) {
      try {
        setCases(JSON.parse(savedCases));
      } catch (e) {
        console.error("Failed to parse cases", e);
      }
    }
  }, []);

  // Save to local storage
  useEffect(() => {
    localStorage.setItem('medStudentCases', JSON.stringify(cases));
  }, [cases]);

  const handleSaveCase = (formData: FormDataState) => {
    if (editingCase) {
      // Update existing case
      const updatedCase: CaseLog = {
        ...formData,
        id: editingCase.id,
        timestamp: editingCase.timestamp // Keep original timestamp or update if desired
      };
      
      setCases(cases.map(c => c.id === editingCase.id ? updatedCase : c));
      setEditingCase(null);
    } else {
      // Create new case
      const newCase: CaseLog = {
        ...formData,
        id: Date.now().toString(),
        timestamp: new Date().toLocaleString()
      };
      setCases([newCase, ...cases]);
    }
    
    setActiveTab('list');
  };

  const handleEditCase = (caseLog: CaseLog) => {
    setEditingCase(caseLog);
    setActiveTab('form');
  };

  const handleCancelEdit = () => {
    setEditingCase(null);
    setActiveTab('list');
  };

  const handleDeleteCase = (id: string) => {
    if (window.confirm('Are you sure you want to delete this log?')) {
      setCases(cases.filter(c => c.id !== id));
      if (editingCase?.id === id) {
        setEditingCase(null);
      }
    }
  };

  const handleTabChange = (tab: 'form' | 'list' | 'stats') => {
    if (tab === 'form') {
      // If clicking "New Entry" explicitly, clear any editing state
      setEditingCase(null);
    }
    setActiveTab(tab);
  };

  const downloadCSV = () => {
    if (cases.length === 0) {
      alert("No cases to export!");
      return;
    }

    const headers = [
      "Date", "Rotation", "Setting", "Supervisor", 
      "Age", "Gender", "Other Details",
      "Chief Complaint", "HPI", "PMH", "Meds", "Social Hx", "Family Hx",
      "ROS", "Physical Exam", "Labs",
      "Diagnosis", "Differential Diagnosis", "Complexity", "Interventions", "Role", "Clinical Pearl", "Tags"
    ];

    const csvContent = [
      headers.join(","),
      ...cases.map(c => {
        // Format Social History string
        const socialParts = [];
        if (c.socialSmoker) socialParts.push("Smoker");
        if (c.socialAlcohol) socialParts.push("Alcohol");
        if (c.socialBetel) socialParts.push("Betel Nut");
        if (c.socialDrugs) socialParts.push("Drugs");
        if (c.socialNotes) socialParts.push(`(${c.socialNotes})`);
        const socialString = socialParts.join(" ");

        return [
          c.date,
          `"${c.rotation}"`,
          c.setting || 'Inpatient',
          `"${c.supervisor}"`,
          c.patientAge,
          c.patientGender,
          `"${(c.otherInfo || '').replace(/"/g, '""')}"`,
          `"${c.chiefComplaint || ''}"`,
          `"${(c.hpi || '').replace(/"/g, '""')}"`,
          `"${(c.pmh || '').replace(/"/g, '""')}"`,
          `"${(c.medications || '').replace(/"/g, '""')}"`,
          `"${socialString.replace(/"/g, '""')}"`,
          `"${(c.familyHistory || '').replace(/"/g, '""')}"`,
          `"${(c.ros || '').replace(/"/g, '""')}"`,
          `"${(c.physicalExam || '').replace(/"/g, '""')}"`,
          `"${(c.labData || '').replace(/"/g, '""')}"`,
          `"${c.diagnosis}"`,
          `"${(c.differentialDiagnosis || '').replace(/"/g, '""')}"`,
          c.complexity || 'Moderate',
          `"${c.procedure || ''}"`,
          c.role,
          `"${(c.learningPoint || '').replace(/"/g, '""')}"`,
          `"${c.tags}"`
        ].join(",");
      })
    ].join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `medlog_IM_export_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Compute stats
  const stats: StatsData = useMemo(() => {
    const total = cases.length;
    const procedures = cases.filter(c => c.procedure && c.procedure.trim() !== '').length;
    const uniqueDiagnoses = new Set(cases.map(c => c.diagnosis.trim().toLowerCase())).size;

    // Aggregate for charts
    const rotMap = new Map<string, number>();
    cases.forEach(c => {
      const rot = c.rotation || 'Unknown';
      rotMap.set(rot, (rotMap.get(rot) || 0) + 1);
    });
    const rotationCounts = Array.from(rotMap.entries()).map(([name, value]) => ({ name, value }));

    const roleMap = new Map<string, number>();
    cases.forEach(c => {
      const r = c.role;
      roleMap.set(r, (roleMap.get(r) || 0) + 1);
    });
    const roleCounts = Array.from(roleMap.entries()).map(([name, value]) => ({ name, value }));
    
    const settingMap = new Map<string, number>();
    cases.forEach(c => {
      const s = c.setting || 'Inpatient';
      settingMap.set(s, (settingMap.get(s) || 0) + 1);
    });
    const settingCounts = Array.from(settingMap.entries()).map(([name, value]) => ({ name, value }));


    return { total, procedures, uniqueDiagnoses, rotationCounts, roleCounts, settingCounts };
  }, [cases]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-blue-100 selection:text-blue-900">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-5xl mx-auto px-4 py-3 flex justify-between items-center">
          <div className="flex items-center gap-2.5">
            <div className="bg-blue-600 text-white p-1.5 rounded-lg shadow-sm">
              <ClipboardList className="h-5 w-5" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">MedLog <span className="text-blue-600">IM</span></h1>
          </div>
          <button 
            onClick={downloadCSV}
            className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-600 px-3 py-1.5 rounded-full transition-colors font-medium text-xs border border-slate-200"
          >
            <Download className="h-3.5 w-3.5" /> Export CSV
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-4 md:p-8 space-y-6">
        
        {/* Navigation Tabs */}
        <div className="flex p-1 bg-slate-100 rounded-xl w-full md:w-fit border border-slate-200">
          <button 
            onClick={() => handleTabChange('form')}
            className={`flex-1 md:flex-none px-6 py-2 rounded-lg font-medium text-sm flex items-center justify-center gap-2 transition-all duration-200 ${
              activeTab === 'form' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <Plus className="h-4 w-4" /> {editingCase ? 'Edit Entry' : 'New Entry'}
          </button>
          <button 
            onClick={() => handleTabChange('list')}
            className={`flex-1 md:flex-none px-6 py-2 rounded-lg font-medium text-sm flex items-center justify-center gap-2 transition-all duration-200 ${
              activeTab === 'list' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <ClipboardList className="h-4 w-4" /> Logs
            {cases.length > 0 && <span className="bg-slate-200 text-slate-600 text-[10px] px-1.5 py-0.5 rounded-full ml-1">{cases.length}</span>}
          </button>
          <button 
            onClick={() => handleTabChange('stats')}
            className={`flex-1 md:flex-none px-6 py-2 rounded-lg font-medium text-sm flex items-center justify-center gap-2 transition-all duration-200 ${
              activeTab === 'stats' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <LayoutDashboard className="h-4 w-4" /> Analytics
          </button>
        </div>

        {/* Content Area */}
        <div className="transition-all duration-300">
          {activeTab === 'form' && (
            <CaseForm 
              onSubmit={handleSaveCase} 
              initialData={editingCase || undefined}
              onCancel={editingCase ? handleCancelEdit : undefined}
            />
          )}
          {activeTab === 'list' && (
            <CaseList 
              cases={cases} 
              onDelete={handleDeleteCase} 
              onEdit={handleEditCase}
              onNavigateToForm={() => handleTabChange('form')} 
            />
          )}
          {activeTab === 'stats' && <StatsDashboard stats={stats} />}
        </div>
      </main>
    </div>
  );
}