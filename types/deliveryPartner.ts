export type OnboardingStatus =
  | 'pending_details'
  | 'submitted'
  | 'under_review'
  | 'approved'
  | 'rejected'
  | 'resubmission_required'
  | 'suspended';

export type PayoutAccountStatus = 'not_created' | 'created' | 'failed';

export interface PartnerRow {
  id: string;
  name: string | null;
  phone: string;
  city: string;
  region_id: string | null;
  vehicle_type: string;
  onboarding_status: OnboardingStatus;
  submitted_at: string | null;
  payout_account_status: PayoutAccountStatus;
}

export interface PartnerList {
  total: number;
  page: number;
  items: PartnerRow[];
  counts: Record<OnboardingStatus, number>;
}

export interface PartnerDetail {
  id: string;
  name: string | null;
  partner: string;
  city: string;
  region_id: string | null;
  onboarding_status: OnboardingStatus;
  submitted_at: string | null;
  rejection_reason: string | null;
  resubmission_documents: string[];
  resubmission_note: string | null;
  suspension_reason: string | null;
  selfie_photo: string | null;
  kyc_address: { address_line: string; city: string; state: string; pincode: string } | null;
  emergency_contact: { name: string; phone: string; relation?: string | null } | null;
  aadhaar_number: string | null;
  aadhaar_photo: string | null;
  pan_number: string | null;
  pan_photo: string | null;
  vehicle_type: string;
  vehicle_number: string;
  rc_photo: string | null;
  driving_license_number: string;
  driving_license: string | null;
  driving_license_back: string | null;
  driving_license_expiry: string | null;
  insurance_photo: string | null;
  vehicle_insurance_expiry: string | null;
  payout_account_status: PayoutAccountStatus;
  payout_account_error: string | null;
  missing_fields: string[];
  expired_fields: string[];
  bank: {
    account_holder_name: string;
    account_number: string;
    ifsc_code: string;
    bank_name: string;
    upi_id: string | null;
    is_verified: boolean;
  } | null;
}

export const STATUS_LABELS: Record<OnboardingStatus, string> = {
  pending_details: 'Pending details',
  submitted: 'Submitted',
  under_review: 'Under review',
  approved: 'Approved',
  rejected: 'Rejected',
  resubmission_required: 'Resubmission',
  suspended: 'Suspended',
};

// Fields an admin can send back to the rider - matches RESUBMITTABLE_FIELDS on the server.
export const RESUBMIT_FIELDS: { key: string; label: string }[] = [
  { key: 'selfie_photo', label: 'Selfie' },
  { key: 'kyc_address', label: 'Address' },
  { key: 'emergency_contact', label: 'Emergency contact' },
  { key: 'aadhaar_number', label: 'Aadhaar number' },
  { key: 'aadhaar_photo', label: 'Aadhaar photo' },
  { key: 'pan_number', label: 'PAN number' },
  { key: 'pan_photo', label: 'PAN photo' },
  { key: 'vehicle_type', label: 'Vehicle type' },
  { key: 'vehicle_number', label: 'Vehicle number' },
  { key: 'rc_photo', label: 'RC photo' },
  { key: 'driving_license_number', label: 'Licence number' },
  { key: 'driving_license', label: 'Licence front' },
  { key: 'driving_license_back', label: 'Licence back' },
  { key: 'driving_license_expiry', label: 'Licence expiry' },
  { key: 'insurance_photo', label: 'Insurance photo' },
  { key: 'vehicle_insurance_expiry', label: 'Insurance expiry' },
  { key: 'bank_details', label: 'Bank details' },
];
