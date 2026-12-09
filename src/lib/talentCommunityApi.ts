/**
 * Talent Community (Recruit Portal) client.
 *
 * Dev:  POST `/api/talent-community` (Vite proxy → Recruit Portal)
 * Prod: POST CloudFront/EC2 proxy (same stack as chatbot `/ask`)
 *
 * The proxy sends granulesindia.com to the production Recruit Portal and
 * every other site (test, localhost) to UAT. Keys stay on the server.
 * Never expose TALENT_API_KEY or TALENT_API_KEY_PROD as VITE_*.
 */

const DEFAULT_DEV_ENDPOINT = '/api/talent-community';
/** Same CloudFront distribution as the chatbot EC2 backend. */
const DEFAULT_PROD_ENDPOINT =
  'https://d33jq5pa6sscaw.cloudfront.net/api/talent-community';

export function resolveTalentCommunityEndpoint(): string {
  if (import.meta.env.DEV) {
    return DEFAULT_DEV_ENDPOINT;
  }

  const configured = (import.meta.env.VITE_TALENT_COMMUNITY_URL as string | undefined)?.trim();
  return configured || DEFAULT_PROD_ENDPOINT;
}

/** Letters in any language (including vowel signs), spaces, and . ' - */
export const FULL_NAME_PATTERN = /^[\p{L}\p{M} .'-]+$/u;
export const LOCATION_PATTERN = /^[A-Za-z0-9 .,'()/&-]+$/;
export const CAREER_INTEREST_PATTERN = LOCATION_PATTERN;

const MAX_RESUME_BYTES = 5 * 1024 * 1024;

export type TalentCommunityFields = {
  full_name: string;
  email: string;
  mobile_country: string;
  mobile: string;
  location: string;
  career_interest: string;
  consent: boolean;
  resume: File;
};

export type TalentFieldErrors = Partial<
  Record<
    | 'full_name'
    | 'email'
    | 'mobile_country'
    | 'mobile'
    | 'location'
    | 'career_interest'
    | 'consent'
    | 'resume'
    | '_form',
    string
  >
>;

export type TalentCommunitySuccess = {
  ok: true;
  status: 200 | 201;
  id: string;
  created: boolean;
};

export type TalentCommunityFailure = {
  ok: false;
  status: number;
  error: string;
  fields?: TalentFieldErrors;
};

export type TalentCommunityResult = TalentCommunitySuccess | TalentCommunityFailure;

/** Normalize dial codes like `+1-ca` or `91` → `+91` for the Recruit Portal API. */
export function normalizeMobileCountry(dialCode: string): string {
  const raw = (dialCode || '+91').trim();
  if (raw === '+other') return '+91';
  const withPlus = raw.match(/^\+\d+/);
  if (withPlus) return withPlus[0];
  const digits = raw.match(/^\d+/);
  return digits ? `+${digits[0]}` : '+91';
}

/** Strip spaces and dashes; keep digits only. */
export function normalizeMobile(mobile: string): string {
  return (mobile || '').replace(/[\s-]/g, '');
}

export function validateTalentCommunityFields(
  input: Omit<TalentCommunityFields, 'resume'> & { resume: File | null }
): TalentFieldErrors {
  const errors: TalentFieldErrors = {};
  const fullName = input.full_name.trim();
  const email = input.email.trim();
  const location = input.location.trim();
  const careerInterest = input.career_interest.trim();
  const mobileCountry = normalizeMobileCountry(input.mobile_country);
  const mobile = normalizeMobile(input.mobile);

  if (fullName.length < 2 || fullName.length > 100) {
    errors.full_name = 'Full name must be 2–100 characters.';
  } else if (!FULL_NAME_PATTERN.test(fullName)) {
    errors.full_name = 'Use letters, spaces, and . \' - only.';
  }

  if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Enter a valid email address.';
  }

  if (!mobile) {
    errors.mobile = 'Mobile number is required.';
  } else if (mobileCountry === '+91' && !/^[6-9]\d{9}$/.test(mobile)) {
    errors.mobile = 'For +91, enter a 10-digit number starting with 6, 7, 8, or 9.';
  } else if (!/^\d{6,14}$/.test(mobile)) {
    errors.mobile = 'Enter 6–14 digits.';
  }

  if (location.length < 2 || location.length > 150) {
    errors.location = 'Location must be 2–150 characters.';
  } else if (!LOCATION_PATTERN.test(location)) {
    errors.location = 'Location has invalid characters.';
  }

  if (careerInterest.length < 2 || careerInterest.length > 100) {
    errors.career_interest = 'Select a career interest.';
  } else if (!CAREER_INTEREST_PATTERN.test(careerInterest)) {
    errors.career_interest = 'Career interest has invalid characters.';
  }

  if (!input.consent) {
    errors.consent = 'Consent is required.';
  }

  if (!input.resume) {
    errors.resume = 'Upload a PDF resume (max 5 MB).';
  } else {
    const fileName = input.resume.name || '';
    const isPdf = fileName.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      errors.resume = 'Resume must be a PDF file.';
    } else if (fileName.length > 200) {
      errors.resume = 'Resume file name must be 200 characters or fewer.';
    } else if (input.resume.size > MAX_RESUME_BYTES) {
      errors.resume = 'Resume must be 5 MB or smaller.';
    }
  }

  return errors;
}

export async function submitTalentCommunity(
  fields: TalentCommunityFields
): Promise<TalentCommunityResult> {
  const clientErrors = validateTalentCommunityFields(fields);
  if (Object.keys(clientErrors).length > 0) {
    return {
      ok: false,
      status: 400,
      error: 'Validation failed',
      fields: clientErrors,
    };
  }

  const fd = new FormData();
  fd.append('full_name', fields.full_name.trim());
  fd.append('email', fields.email.trim().toLowerCase());
  fd.append('mobile_country', normalizeMobileCountry(fields.mobile_country));
  fd.append('mobile', normalizeMobile(fields.mobile));
  fd.append('location', fields.location.trim());
  fd.append('career_interest', fields.career_interest.trim());
  fd.append('consent', 'true');
  fd.append('resume', fields.resume, fields.resume.name);

  const endpoint = resolveTalentCommunityEndpoint();

  let res: Response;
  try {
    res = await fetch(endpoint, {
      method: 'POST',
      body: fd,
      // Do not set Content-Type — browser sets multipart boundary
    });
  } catch {
    return {
      ok: false,
      status: 0,
      error: 'Network error. Please try again.',
      fields: { _form: 'Network error. Please try again.' },
    };
  }

  let body: any = null;
  try {
    body = await res.json();
  } catch {
    body = null;
  }

  if (res.status === 201 || res.status === 200) {
    return {
      ok: true,
      status: res.status as 200 | 201,
      id: String(body?.id ?? ''),
      created: Boolean(body?.created ?? res.status === 201),
    };
  }

  if (res.status === 400) {
    const fields: TalentFieldErrors = {};
    if (body?.fields && typeof body.fields === 'object') {
      for (const [key, value] of Object.entries(body.fields)) {
        fields[key as keyof TalentFieldErrors] = String(value);
      }
    }
    return {
      ok: false,
      status: 400,
      error: String(body?.error || 'Validation failed'),
      fields: Object.keys(fields).length ? fields : { _form: String(body?.error || 'Validation failed') },
    };
  }

  if (res.status === 401) {
    return {
      ok: false,
      status: 401,
      error: 'Unable to submit right now. Please try again later.',
      fields: { _form: 'Unable to submit right now. Please try again later.' },
    };
  }

  return {
    ok: false,
    status: res.status,
    error: String(body?.error || 'Could not save. Please try again.'),
    fields: { _form: String(body?.error || 'Could not save. Please try again.') },
  };
}
