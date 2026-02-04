export interface CaseLog {
  id: string;
  timestamp: string;
  date: string;
  rotation: string;
  supervisor: string;
  setting: 'Inpatient' | 'Outpatient' | 'ER' | 'ICU';
  
  // Basic Data
  patientAge: string;
  patientGender: 'Male' | 'Female' | 'Other';
  otherInfo: string; // New field for generic info
  
  // History
  chiefComplaint: string;
  hpi: string; // Present Illness
  pmh: string; // Past Medical History
  medications: string;
  
  // Social History
  socialSmoker: boolean;
  socialAlcohol: boolean;
  socialBetel: boolean;
  socialDrugs: boolean;
  socialNotes: string;
  
  familyHistory: string;
  
  // System & Exam
  ros: string; // Review of Systems
  physicalExam: string;
  labData: string;

  // Assessment & Plan
  diagnosis: string;
  differentialDiagnosis: string; // New field for DDx
  procedure: string;
  complexity: 'Simple' | 'Moderate' | 'Complex';
  role: 'Observer' | 'Assistant' | 'Performer' | 'Lead';
  learningPoint: string;
  tags: string;
}

export type FormDataState = Omit<CaseLog, 'id' | 'timestamp'>;

export interface StatsData {
  total: number;
  procedures: number;
  uniqueDiagnoses: number;
  rotationCounts: { name: string; value: number }[];
  roleCounts: { name: string; value: number }[];
  settingCounts: { name: string; value: number }[];
}