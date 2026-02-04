import React, { useState, useEffect } from 'react';
import { 
  Calendar, 
  Save, 
  Activity, 
  FileText, 
  BookOpen, 
  Sparkles, 
  Loader2,
  Tag,
  Stethoscope,
  BrainCircuit,
  Building2,
  User,
  History,
  Pill,
  Cigarette,
  Microscope,
  ClipboardCheck,
  Info,
  X
} from 'lucide-react';
import { FormDataState, CaseLog } from '../types';
import { enhanceLearningPoint, suggestTags, generateDifferential } from '../services/geminiService';

interface CaseFormProps {
  onSubmit: (data: FormDataState) => void;
  initialData?: CaseLog;
  onCancel?: () => void;
}

const initialFormState: FormDataState = {
  date: new Date().toISOString().split('T')[0],
  rotation: '',
  supervisor: '',
  setting: 'Inpatient',
  patientAge: '',
  patientGender: 'Male',
  otherInfo: '',
  
  chiefComplaint: '',
  hpi: '',
  pmh: '',
  medications: '',
  
  socialSmoker: false,
  socialAlcohol: false,
  socialBetel: false,
  socialDrugs: false,
  socialNotes: '',
  
  familyHistory: '',
  ros: '',
  physicalExam: '',
  labData: '',

  diagnosis: '',
  differentialDiagnosis: '',
  procedure: '',
  complexity: 'Moderate',
  role: 'Observer',
  learningPoint: '',
  tags: ''
};

export const CaseForm: React.FC<CaseFormProps> = ({ onSubmit, initialData, onCancel }) => {
  const [formData, setFormData] = useState<FormDataState>(initialFormState);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [isSuggestingTags, setIsSuggestingTags] = useState(false);
  const [isGeneratingDiff, setIsGeneratingDiff] = useState(false);
  const [suggestedDiff, setSuggestedDiff] = useState('');

  // Populate form if editing
  useEffect(() => {
    if (initialData) {
      // Destructure to separate id and timestamp from form data
      const { id, timestamp, ...rest } = initialData;
      setFormData(rest);
    } else {
      setFormData(initialFormState);
    }
  }, [initialData]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: checked
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
    if (!initialData) {
      setFormData(initialFormState);
      setSuggestedDiff('');
    }
  };

  const handleEnhance = async () => {
    if (!formData.learningPoint) return;
    setIsEnhancing(true);
    try {
      const enhanced = await enhanceLearningPoint(formData.diagnosis, formData.chiefComplaint, formData.learningPoint);
      setFormData(prev => ({ ...prev, learningPoint: enhanced }));
    } finally {
      setIsEnhancing(false);
    }
  };

  const handleSuggestTags = async () => {
    if (!formData.diagnosis && !formData.rotation) return;
    setIsSuggestingTags(true);
    try {
      const suggestions = await suggestTags(formData.diagnosis, formData.chiefComplaint, formData.rotation);
      const existingTags = formData.tags ? formData.tags.split(',').map(t => t.trim()) : [];
      const newTags = Array.from(new Set([...existingTags, ...suggestions])).join(', ');
      setFormData(prev => ({ ...prev, tags: newTags }));
    } finally {
      setIsSuggestingTags(false);
    }
  };

  const handleGenerateDifferential = async () => {
    if (!formData.patientAge || !formData.chiefComplaint) return;
    setIsGeneratingDiff(true);
    try {
      const diff = await generateDifferential(
        formData.patientAge, 
        formData.patientGender, 
        formData.chiefComplaint,
        formData.hpi
      );
      setSuggestedDiff(diff);
    } finally {
      setIsGeneratingDiff(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-md border border-slate-200 overflow-hidden animate-slideIn">
      <div className="bg-slate-50 border-b border-slate-200 p-4 flex justify-between items-center">
        <h2 className="font-semibold text-slate-700 flex items-center gap-2">
          <FileText className="h-5 w-5 text-blue-600" /> 
          {initialData ? 'Edit Case Log' : 'Log Full Admission / Encounter'}
        </h2>
        {initialData && onCancel && (
          <button onClick={onCancel} className="text-slate-400 hover:text-slate-600 transition-colors">
            <X className="h-5 w-5" />
          </button>
        )}
      </div>
      
      <form onSubmit={handleSubmit} className="p-6 space-y-8">
        
        {/* SECTION 1: Logistics & Demographics */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 pb-1 border-b border-slate-100">
            <User className="h-4 w-4 text-blue-500" /> Basic Data
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Date</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input 
                  required type="date" name="date" value={formData.date} onChange={handleInputChange}
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Rotation</label>
              <input 
                required type="text" name="rotation" placeholder="e.g. GI, Nephro" value={formData.rotation} onChange={handleInputChange}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Setting</label>
              <select 
                name="setting" value={formData.setting} onChange={handleInputChange}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              >
                <option value="Inpatient">Inpatient Ward</option>
                <option value="Outpatient">Outpatient Clinic</option>
                <option value="ER">Emergency Room</option>
                <option value="ICU">ICU / CCU</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Supervisor</label>
              <input 
                type="text" name="supervisor" placeholder="Attending Name" value={formData.supervisor} onChange={handleInputChange}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
             <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Age</label>
                <input type="number" name="patientAge" placeholder="Age" value={formData.patientAge} onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
             </div>
             <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Gender</label>
                <select name="patientGender" value={formData.patientGender} onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white">
                  <option>Male</option>
                  <option>Female</option>
                  <option>Other</option>
                </select>
             </div>
             <div className="space-y-1 md:col-span-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                  <Info className="h-3 w-3" /> Other Details
                </label>
                <input 
                  type="text" name="otherInfo" placeholder="e.g. Bed #, ID Number, Interpreter Used" value={formData.otherInfo} onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
             </div>
          </div>
        </div>

        {/* SECTION 2: Present Illness */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 pb-1 border-b border-slate-100">
            <History className="h-4 w-4 text-blue-500" /> Present Illness (HPI)
          </h3>
          <div className="space-y-3">
             <div className="space-y-1">
               <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Chief Complaint</label>
               <div className="flex gap-2">
                  <input required type="text" name="chiefComplaint" placeholder="e.g. Chest pain x 2 hours" value={formData.chiefComplaint} onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none font-medium" />
                  <button type="button" onClick={handleGenerateDifferential} disabled={isGeneratingDiff || !formData.chiefComplaint || !formData.patientAge}
                    className="bg-indigo-50 text-indigo-600 px-3 py-2 rounded-lg hover:bg-indigo-100 transition-colors whitespace-nowrap text-sm font-medium flex items-center gap-2"
                    title="Generate Differential">
                    {isGeneratingDiff ? <Loader2 className="h-4 w-4 animate-spin" /> : <BrainCircuit className="h-4 w-4" />}
                    AI DDx
                  </button>
               </div>
               {suggestedDiff && (
                <div className="mt-2 bg-indigo-50 border border-indigo-100 p-3 rounded-lg text-sm text-indigo-800 animate-fadeIn">
                  <span className="font-bold block text-xs uppercase tracking-wider mb-1 text-indigo-500">Suggested Differentials</span>
                  {suggestedDiff}
                </div>
              )}
             </div>
             <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">History of Present Illness</label>
                <textarea name="hpi" rows={4} placeholder="LQRST analysis, associated symptoms, relevant negatives..." value={formData.hpi} onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none" />
             </div>
          </div>
        </div>

        {/* SECTION 3: Past History & Meds */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 pb-1 border-b border-slate-100">
            <Pill className="h-4 w-4 text-blue-500" /> Past History & Medications
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Past Medical History</label>
                <textarea name="pmh" rows={3} placeholder="HTN, DM2, Previous surgeries..." value={formData.pmh} onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none" />
             </div>
             <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Medications</label>
                <textarea name="medications" rows={3} placeholder="Current home meds..." value={formData.medications} onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none" />
             </div>
             <div className="space-y-1 md:col-span-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Family History</label>
                <input type="text" name="familyHistory" placeholder="e.g. Father MI at 50, Mother Breast CA" value={formData.familyHistory} onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
             </div>
          </div>
        </div>

        {/* SECTION 4: Social History */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 pb-1 border-b border-slate-100">
            <Cigarette className="h-4 w-4 text-blue-500" /> Personal & Social History
          </h3>
          <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
            <div className="flex flex-wrap gap-6 mb-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" name="socialSmoker" checked={formData.socialSmoker} onChange={handleCheckboxChange} className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500" />
                <span className="text-sm font-medium text-slate-700">Cigarette Smoking</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" name="socialAlcohol" checked={formData.socialAlcohol} onChange={handleCheckboxChange} className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500" />
                <span className="text-sm font-medium text-slate-700">Alcohol</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" name="socialBetel" checked={formData.socialBetel} onChange={handleCheckboxChange} className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500" />
                <span className="text-sm font-medium text-slate-700">Betel Nut</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" name="socialDrugs" checked={formData.socialDrugs} onChange={handleCheckboxChange} className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500" />
                <span className="text-sm font-medium text-slate-700">Drug Abuse</span>
              </label>
            </div>
            <input 
              type="text" name="socialNotes" placeholder="Details (e.g., 1 PPD x 20 years, Social drinker only)" 
              value={formData.socialNotes} onChange={handleInputChange}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
            />
          </div>
        </div>

        {/* SECTION 5: Objective Data */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 pb-1 border-b border-slate-100">
            <Microscope className="h-4 w-4 text-blue-500" /> Objective Data (PE & Labs)
          </h3>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Review of Systems (ROS)</label>
                <textarea name="ros" rows={3} placeholder="Positive/Negative findings..." value={formData.ros} onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none" />
             </div>
             <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Physical Examination</label>
                <textarea name="physicalExam" rows={3} placeholder="VS, Gen, HEENT, CV, Resp, Abd..." value={formData.physicalExam} onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none" />
             </div>
             <div className="space-y-1 md:col-span-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Lab Data / Imaging</label>
                <textarea name="labData" rows={2} placeholder="Relevant labs (Hb, WBC, Cr, LFTs) or Imaging results" value={formData.labData} onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none" />
             </div>
          </div>
        </div>

        {/* SECTION 6: Assessment */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 pb-1 border-b border-slate-100">
            <ClipboardCheck className="h-4 w-4 text-blue-500" /> Assessment & Plan
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Diagnosis</label>
              <div className="relative">
                <Activity className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input required type="text" name="diagnosis" placeholder="Primary Diagnosis" value={formData.diagnosis} onChange={handleInputChange}
                  className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none font-semibold" />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Procedures (Optional)</label>
              <input type="text" name="procedure" placeholder="Any procedures performed?" value={formData.procedure} onChange={handleInputChange}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
               <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Complexity</label>
               <select name="complexity" value={formData.complexity} onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white">
                  <option value="Simple">Simple</option>
                  <option value="Moderate">Moderate</option>
                  <option value="Complex">Complex</option>
                </select>
            </div>
             <div className="space-y-1">
               <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Your Role</label>
               <select name="role" value={formData.role} onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white">
                  <option value="Observer">Observer</option>
                  <option value="Assistant">Assistant</option>
                  <option value="Performer">Performer</option>
                  <option value="Lead">Lead</option>
                </select>
            </div>
          </div>

          <div className="space-y-1 relative pt-2">
            <div className="flex justify-between items-center mb-1">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                <BookOpen className="h-3 w-3" /> Clinical Reasoning / Pearls
              </label>
              {formData.learningPoint.length > 5 && (
                 <button type="button" onClick={handleEnhance} disabled={isEnhancing}
                  className="text-xs flex items-center gap-1 text-purple-600 hover:text-purple-700 bg-purple-50 hover:bg-purple-100 px-2 py-1 rounded-md transition-colors">
                  {isEnhancing ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />}
                  AI Enhance
                </button>
              )}
            </div>
            <textarea name="learningPoint" rows={3} placeholder="Key learning points..." value={formData.learningPoint} onChange={handleInputChange}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none" />
          </div>

          <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Differential Diagnosis</label>
              <textarea 
                name="differentialDiagnosis" 
                rows={2} 
                placeholder="List other diagnoses considered..." 
                value={formData.differentialDiagnosis} 
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none" 
              />
          </div>

          <div className="space-y-1">
              <div className="flex justify-between items-center mb-1">
                 <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Tags</label>
                 <button type="button" onClick={handleSuggestTags} disabled={isSuggestingTags || (!formData.diagnosis && !formData.rotation)}
                    className="text-xs flex items-center gap-1 text-blue-600 hover:text-blue-700 disabled:text-slate-400 transition-colors">
                    {isSuggestingTags ? <Loader2 className="h-3 w-3 animate-spin" /> : <Tag className="h-3 w-3" />}
                    Suggest Tags
                  </button>
              </div>
              <input type="text" name="tags" placeholder="Comma separated tags" value={formData.tags} onChange={handleInputChange}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
          </div>
        </div>

        <div className="pt-2 flex gap-3">
          {initialData && onCancel && (
            <button 
              type="button" 
              onClick={onCancel}
              className="w-1/3 bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold py-3 rounded-lg shadow-sm transition-all"
            >
              Cancel
            </button>
          )}
          <button 
            type="submit" 
            className={`flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg shadow-md transition-all flex items-center justify-center gap-2 ${initialData ? 'w-2/3' : 'w-full'}`}
          >
            <Save className="h-5 w-5" /> {initialData ? 'Update Case Log' : 'Save Case Log'}
          </button>
        </div>
      </form>
    </div>
  );
};