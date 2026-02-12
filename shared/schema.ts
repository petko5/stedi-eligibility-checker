import { z } from "zod";

export const eligibilityRequestSchema = z.object({
  memberId: z.string().min(1, "Member ID is required"),
  dateOfBirth: z.string().refine(
    (val) => val === "" || /^\d{4}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])$/.test(val),
    { message: "Date must be in YYYYMMDD format (e.g. 19900115)" }
  ).default(""),
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  npi: z.string().default("1999999984"),
  organizationName: z.string().default("ACME Health Services"),
  serviceTypeCodes: z.array(z.string()).default(["30"]),
  tradingPartnerServiceId: z.string().default("60054"),
});

export type EligibilityRequest = z.infer<typeof eligibilityRequestSchema>;

export interface BenefitInfo {
  code?: string;
  name?: string;
  coverageLevel?: string;
  coverageLevelCode?: string;
  serviceTypeCodes?: string[];
  serviceTypes?: string[];
  benefitAmount?: string;
  benefitPercent?: string;
  inPlanNetworkIndicator?: string;
  inPlanNetworkIndicatorCode?: string;
  timeQualifier?: string;
  timeQualifierCode?: string;
  additionalInformation?: { description: string }[];
  authOrCertIndicator?: string;
  planCoverage?: string;
  eligibilityAdditionalInformation?: {
    codeListQualifier?: string;
    codeListQualifierCode?: string;
    industry?: string;
    industryCode?: string;
  };
}

export interface PlanStatus {
  status?: string;
  statusCode?: string;
  serviceTypeCodes?: string[];
  planDetails?: string;
}

export interface SubscriberInfo {
  firstName?: string;
  lastName?: string;
  middleName?: string;
  memberId?: string;
  dateOfBirth?: string;
  gender?: string;
  entityIdentifier?: string;
  entityType?: string;
  groupNumber?: string;
  address?: {
    address1?: string;
    city?: string;
    state?: string;
    postalCode?: string;
  };
}

export interface PayerInfo {
  name?: string;
  entityIdentifier?: string;
  entityType?: string;
  federalTaxpayersIdNumber?: string;
  contactInformation?: {
    contacts?: {
      communicationMode?: string;
      communicationNumber?: string;
    }[];
  };
}

export interface PlanDateInformation {
  eligibilityBegin?: string;
  planBegin?: string;
  planEnd?: string;
}

export interface PlanInformation {
  groupDescription?: string;
  groupNumber?: string;
  priorIdNumber?: string;
}

export interface EligibilityResponse {
  benefitsInformation?: BenefitInfo[];
  controlNumber?: string;
  eligibilitySearchId?: string;
  errors?: any[];
  id?: string;
  meta?: {
    applicationMode?: string;
    outboundTraceId?: string;
    senderId?: string;
    submitterId?: string;
    traceId?: string;
  };
  payer?: PayerInfo;
  planDateInformation?: PlanDateInformation;
  planInformation?: PlanInformation;
  planStatus?: PlanStatus[];
  provider?: {
    entityIdentifier?: string;
    entityType?: string;
    npi?: string;
    providerName?: string;
  };
  subscriber?: SubscriberInfo;
  tradingPartnerServiceId?: string;
}

export const SERVICE_TYPE_CODE_MAP: Record<string, string> = {
  "1": "Medical Care",
  "2": "Surgical",
  "3": "Consultation",
  "4": "Diagnostic X-Ray",
  "5": "Diagnostic Lab",
  "6": "Radiation Therapy",
  "7": "Anesthesia",
  "8": "Surgical Assistance",
  "10": "Blood Charges",
  "11": "Used Durable Medical Equipment",
  "12": "Durable Medical Equipment Purchase",
  "14": "Renal Supplies in the Home",
  "15": "Alternate Method Dialysis",
  "16": "Chronic Renal Disease Equipment",
  "17": "Pre-Admission Testing",
  "18": "Durable Medical Equipment Rental",
  "20": "Second Surgical Opinion",
  "21": "Third Surgical Opinion",
  "22": "Social Work",
  "23": "Clinical Care",
  "24": "Diagnostic Dental",
  "25": "Periodontics",
  "26": "Prosthodontics",
  "27": "Crowns",
  "28": "Dental Accident",
  "30": "Health Benefit Plan Coverage",
  "32": "Plan Waiting Period",
  "33": "Chiropractic",
  "34": "Chiropractic Office Visits",
  "35": "Dental Care",
  "36": "Dental Crowns",
  "37": "Dental Accident",
  "38": "Orthodontics",
  "39": "Prosthodontics",
  "40": "Oral Surgery",
  "41": "Routine (Preventive) Dental",
  "42": "Home Health Care",
  "43": "Home Health Prescriptions",
  "44": "Home Health Visits",
  "45": "Hospice",
  "46": "Respite Care",
  "47": "Hospital",
  "48": "Hospital - Inpatient",
  "49": "Hospital - Room and Board",
  "50": "Hospital - Outpatient",
  "51": "Hospital - Emergency Accident",
  "52": "Hospital - Emergency Medical",
  "53": "Hospital - Ambulatory Surgical",
  "54": "Long Term Care",
  "55": "Major Medical",
  "56": "Medically Related Transportation",
  "57": "Air Transportation",
  "58": "Cabulance",
  "59": "Licensed Ambulance",
  "60": "General Benefits",
  "61": "In-vitro Fertilization",
  "62": "MRI/CAT Scan",
  "63": "Donor Procedures",
  "64": "Acupuncture",
  "65": "Newborn Care",
  "66": "Pathology",
  "67": "Smoking Cessation",
  "68": "Well Baby Care",
  "69": "Maternity",
  "70": "Transplants",
  "71": "Audiology Exam",
  "72": "Inhalation Therapy",
  "73": "Diagnostic Medical",
  "74": "Private Duty Nursing",
  "75": "Prosthetic Device",
  "76": "Dialysis",
  "77": "Otological Exam",
  "78": "Chemotherapy",
  "79": "Allergy Testing",
  "80": "Immunizations",
  "81": "Routine Physical",
  "82": "Family Planning",
  "83": "Infertility",
  "84": "Abortion",
  "85": "AIDS",
  "86": "Emergency Services",
  "87": "Cancer",
  "88": "Pharmacy",
  "89": "Free Standing Prescription Drug",
  "90": "Mail Order Prescription Drug",
  "91": "Brand Name Prescription Drug",
  "92": "Generic Prescription Drug",
  "93": "Podiatry",
  "94": "Podiatry - Office Visits",
  "95": "Podiatry - Nursing Home Visits",
  "96": "Professional (Physician) Visit - Office",
  "97": "Professional (Physician) Visit - Inpatient",
  "98": "Professional (Physician) Visit - Outpatient",
  "99": "Prior Authorization",
  "A0": "Combined Professional-Technical",
  "A1": "Gynecological",
  "A2": "Obstetrical",
  "A3": "Inpatient (Hospital)",
  "A4": "Psychiatric",
  "A5": "Psychiatric - Room and Board",
  "A6": "Psychotherapy",
  "A7": "Psychiatric - Inpatient",
  "A8": "Psychiatric - Outpatient",
  "A9": "Rehabilitation",
  "AB": "Rehabilitation - Inpatient",
  "AC": "Rehabilitation - Outpatient",
  "AD": "Occupational Therapy",
  "AE": "Physical Medicine",
  "AF": "Speech Therapy",
  "AG": "Skilled Nursing Care",
  "AH": "Skilled Nursing Care - Room and Board",
  "AI": "Substance Abuse",
  "AJ": "Alcoholism",
  "AK": "Drug Addiction",
  "AL": "Vision (Optometry)",
  "AM": "Frames",
  "AN": "Routine Exam (Vision)",
  "AO": "Lenses",
  "AQ": "Non-Medically Necessary Physical",
  "AR": "Experimental Drug Therapy",
  "BA": "Independent Medical Evaluation",
  "BB": "Partial Hospitalization (Psychiatric)",
  "BC": "Day Care (Psychiatric)",
  "BD": "Cognitive Therapy",
  "BE": "Massage Therapy",
  "BF": "Pulmonary Rehabilitation",
  "BG": "Cardiac Rehabilitation",
  "BH": "Pediatric",
  "BI": "Nursery",
  "BJ": "Skin",
  "BK": "Orthopedic",
  "BL": "Cardiac",
  "BM": "Lymphatic",
  "BN": "Gastrointestinal",
  "BP": "Endocrine",
  "BQ": "Neurology",
  "BR": "Eye",
  "BS": "Invasive Procedures",
  "BT": "Gynecological - Obstetric",
  "BU": "Obstetrical - Gynecological",
  "BV": "Specialist",
  "BW": "Preventive",
  "BX": "Hospice - Medical",
  "BY": "Blood Charges Outpatient",
  "CA": "Private Room",
  "CB": "Coverage Basis",
  "MH": "Mental Health",
  "UC": "Urgent Care",
};

export const BENEFIT_CODE_MAP: Record<string, string> = {
  "1": "Active Coverage",
  "2": "Active - Full Risk Capitation",
  "3": "Active - Services Capitated",
  "4": "Active - Services Capitated to Primary Care Physician",
  "5": "Active - Pending Investigation",
  "6": "Inactive",
  "7": "Inactive - Pending Eligibility Update",
  "8": "Inactive - Pending Investigation",
  "A": "Co-Insurance",
  "B": "Co-Payment",
  "C": "Deductible",
  "CB": "Coverage Basis",
  "D": "Benefit Description",
  "E": "Exclusions",
  "F": "Limitations",
  "G": "Out of Pocket (Stop Loss)",
  "H": "Unlimited",
  "I": "Non-Covered",
  "J": "Cost Containment",
  "K": "Reserve",
  "L": "Primary Care Provider",
  "M": "Pre-existing Condition",
  "MC": "Managed Care Coordinator",
  "N": "Services Restricted to Following Provider",
  "O": "Not Deemed a Medical Necessity",
  "P": "Benefit Disclaimer",
  "Q": "Second Surgical Opinion Required",
  "R": "Other or Additional Payor",
  "S": "Prior Year(s) History",
  "T": "Card(s) Reported Lost/Stolen",
  "U": "Contact Following Entity for Eligibility or Benefit Information",
  "V": "Cannot Process",
  "W": "Other Source of Data",
  "X": "Health Care Facility",
  "Y": "Spend Down",
};
