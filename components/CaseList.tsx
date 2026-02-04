import React, { useState } from 'react';
import { Trash2, User, ClipboardList, Activity, Building2, BrainCircuit, ChevronDown, ChevronUp, Pencil } from 'lucide-react';
import { CaseLog } from '../types';

interface CaseListProps {
  cases: CaseLog[];
  onDelete: (id: string) => void;
  onEdit: (log: CaseLog) => void;
  onNavigateToForm: () => void;
}

const CaseCard: React.FC<{ log: CaseLog; onDelete: (id: string) => void; onEdit: (log: CaseLog) => void }> = ({ log, onDelete, onEdit }) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 hover:shadow-md transition-shadow relative group">
      <div className="flex justify-between items-start mb-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full uppercase tracking-wide border border-blue-100">
            {log.rotation}
          </span>
          <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2 py-1 rounded-full border border-slate-200 flex items-center gap-1">
            <Building2 className="h-3 w-3" /> {log.setting || 'Inpatient'}
          </span>
          <span className="text-xs text-slate-400 ml-1 font-medium hidden sm:inline">
            {new Date(log.date).toLocaleDateString(undefined, { dateStyle: 'medium' })}
          </span>
        </div>
        <div className="flex gap-1">
          <button 
            onClick={() => onEdit(log)}
            className="text-slate-300 hover:text-blue-500 transition-colors p-1 hover:bg-blue-50 rounded-full"
            title="Edit Log"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button 
            onClick={() => onDelete(log.id)}
            className="text-slate-300 hover:text-red-500 transition-colors p-1 hover:bg-red-50 rounded-full"
            title="Delete Log"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mb-3">
        <div className="md:col-span-8 space-y-2">
          <div>
            <div className="flex items-center gap-2 text-slate-500 text-xs uppercase tracking-wider font-semibold mb-0.5">
               <BrainCircuit className="h-3 w-3" /> Presenting Complaint
            </div>
            <h3 className="text-base font-medium text-slate-900">{log.chiefComplaint || 'No complaint recorded'}</h3>
          </div>
          
          <div>
             <div className="flex items-center gap-2 text-slate-500 text-xs uppercase tracking-wider font-semibold mb-0.5">
               <Activity className="h-3 w-3" /> Diagnosis
            </div>
            <div className="text-lg font-bold text-slate-800 leading-tight">
              {log.diagnosis}
              {log.complexity && (
                <span className={`ml-2 text-[10px] px-1.5 py-0.5 rounded border align-middle ${
                  log.complexity === 'Simple' ? 'bg-green-50 text-green-700 border-green-200' :
                  log.complexity === 'Moderate' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' :
                  'bg-red-50 text-red-700 border-red-200'
                }`}>
                  {log.complexity}
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="md:col-span-4 flex flex-col items-start md:items-end text-sm text-slate-600 space-y-1">
          <div className="flex items-center gap-2">
              <User className="h-3 w-3 text-slate-400" />
              <span>{log.patientAge}yo {log.patientGender}</span>
          </div>
          {log.otherInfo && (
            <div className="text-xs text-slate-500 italic max-w-[150px] md:text-right truncate">
              {log.otherInfo}
            </div>
          )}
            <div className="flex items-center gap-2">
              <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                log.role === 'Observer' ? 'bg-gray-100 text-gray-600 border border-gray-200' :
                log.role === 'Assistant' ? 'bg-indigo-50 text-indigo-600 border border-indigo-100' :
                'bg-emerald-50 text-emerald-700 border border-emerald-100'
              }`}>
                {log.role}
              </span>
          </div>
        </div>
      </div>

      {log.learningPoint && (
        <div className="bg-slate-50 border-l-4 border-blue-400 p-3 rounded-r-md mt-4">
           <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-1">Clinical Pearl</p>
          <p className="text-sm text-slate-700 italic leading-relaxed">"{log.learningPoint}"</p>
        </div>
      )}
      
      {/* Expandable Section for Full History */}
      <div className="mt-4 pt-2 border-t border-slate-100">
        <button 
          onClick={() => setExpanded(!expanded)}
          className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 transition-colors"
        >
          {expanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
          {expanded ? 'Hide Details' : 'View Full History & Exam'}
        </button>
        
        {expanded && (
          <div className="mt-4 grid grid-cols-1 gap-6 text-sm text-slate-700 animate-fadeIn">
            {(log.hpi || log.pmh || log.medications) && (
              <div className="space-y-2">
                <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider bg-slate-100 p-1 rounded">History</h4>
                {log.hpi && <p><span className="font-semibold text-slate-600">HPI:</span> {log.hpi}</p>}
                {log.pmh && <p><span className="font-semibold text-slate-600">PMH:</span> {log.pmh}</p>}
                {log.medications && <p><span className="font-semibold text-slate-600">Meds:</span> {log.medications}</p>}
                {log.familyHistory && <p><span className="font-semibold text-slate-600">Family Hx:</span> {log.familyHistory}</p>}
              </div>
            )}
            
            {(log.socialSmoker || log.socialAlcohol || log.socialBetel || log.socialDrugs || log.socialNotes) && (
              <div className="space-y-2">
                <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider bg-slate-100 p-1 rounded">Social History</h4>
                <div className="flex gap-2 flex-wrap">
                  {log.socialSmoker && <span className="px-2 py-0.5 bg-red-50 text-red-700 text-xs rounded border border-red-100">Smoker</span>}
                  {log.socialAlcohol && <span className="px-2 py-0.5 bg-amber-50 text-amber-700 text-xs rounded border border-amber-100">Alcohol</span>}
                  {log.socialBetel && <span className="px-2 py-0.5 bg-orange-50 text-orange-700 text-xs rounded border border-orange-100">Betel Nut</span>}
                  {log.socialDrugs && <span className="px-2 py-0.5 bg-slate-800 text-white text-xs rounded">Drugs</span>}
                </div>
                {log.socialNotes && <p className="italic text-slate-500">{log.socialNotes}</p>}
              </div>
            )}

            {(log.ros || log.physicalExam || log.labData) && (
              <div className="space-y-2">
                <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider bg-slate-100 p-1 rounded">Objective</h4>
                {log.ros && <p><span className="font-semibold text-slate-600">ROS:</span> {log.ros}</p>}
                {log.physicalExam && <p><span className="font-semibold text-slate-600">PE:</span> {log.physicalExam}</p>}
                {log.labData && <p><span className="font-semibold text-slate-600">Labs:</span> {log.labData}</p>}
              </div>
            )}

            {log.differentialDiagnosis && (
              <div className="space-y-2">
                 <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider bg-slate-100 p-1 rounded">Differential Diagnosis</h4>
                 <p className="whitespace-pre-wrap">{log.differentialDiagnosis}</p>
              </div>
            )}
          </div>
        )}
      </div>

      {log.tags && (
        <div className="mt-4 flex flex-wrap gap-2 pt-2 border-t border-slate-50">
          {log.tags.split(',').map((tag, i) => (
            <span key={i} className="text-[10px] bg-slate-50 text-slate-500 px-2 py-0.5 rounded border border-slate-200 hover:bg-slate-100 transition-colors cursor-default">
              #{tag.trim()}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

export const CaseList: React.FC<CaseListProps> = ({ cases, onDelete, onEdit, onNavigateToForm }) => {
  if (cases.length === 0) {
    return (
      <div className="text-center py-16 text-slate-400 bg-white rounded-xl border border-slate-200 border-dashed animate-fadeIn">
        <div className="bg-slate-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
          <ClipboardList className="h-10 w-10 text-slate-300" />
        </div>
        <h3 className="text-lg font-medium text-slate-700">No cases logged yet</h3>
        <p className="text-sm text-slate-500 mb-6 max-w-xs mx-auto">Start building your medical portfolio by logging your first clinical encounter.</p>
        <button 
          onClick={onNavigateToForm} 
          className="text-white bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          Create first entry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-fadeIn">
      {cases.map((log) => (
        <CaseCard key={log.id} log={log} onDelete={onDelete} onEdit={onEdit} />
      ))}
    </div>
  );
};