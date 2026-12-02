import * as z from 'zod';

const phone10DigitRegex = /^\d{10}$/;

const optionalTenDigitPhone = z
  .string()
  .trim()
  .refine((val) => !val || phone10DigitRegex.test(val), {
    message: 'Phone number 10 digit ka hona chahiye',
  })
  .optional()
  .or(z.literal(''));

export const validateEmailRealtime = (value: string): string | null => {
  const trimmed = (value || '').trim();
  if (!trimmed) return 'Email address zaroori hai';
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)
    ? null
    : 'Sahi email address daalein (e.g. name@school.edu)';
};

export const validatePhoneRealtime = (value: string, required = false): string | null => {
  const trimmed = (value || '').trim();
  if (!trimmed) return required ? 'Phone number zaroori hai' : null;
  return phone10DigitRegex.test(trimmed) ? null : 'Phone number 10 digit ka hona chahiye';
};

export const validateRequiredMinRealtime = (
  value: string,
  min: number,
  label: string
): string | null => {
  const trimmed = (value || '').trim();
  if (!trimmed) return `${label} zaroori hai`;
  if (trimmed.length < min) return `${label} kam se kam ${min} characters ka hona chahiye`;
  return null;
};

export const PASSWORD_POLICY_HELP =
  'Password mein kam se kam 8 characters, 1 uppercase, 1 lowercase, 1 number aur 1 special character hona chahiye';

export const validateStrongPasswordRealtime = (value: string): string | null => {
  const pwd = value || '';
  if (pwd.length < 8) return 'Password kam se kam 8 characters ka hona chahiye';
  if (!/[A-Z]/.test(pwd)) return 'Kam se kam 1 uppercase letter (A-Z) zaroori hai';
  if (!/[a-z]/.test(pwd)) return 'Kam se kam 1 lowercase letter (a-z) zaroori hai';
  if (!/[0-9]/.test(pwd)) return 'Kam se kam 1 number (0-9) zaroori hai';
  if (!/[^A-Za-z0-9]/.test(pwd)) {
    return 'Kam se kam 1 special character (@, #, $, !, etc.) zaroori hai';
  }
  return null;
};

export const strongPasswordSchema = z
  .string()
  .refine((val) => validateStrongPasswordRealtime(val) === null, {
    message: PASSWORD_POLICY_HELP,
  });

export const studentSchema = z.object({
  firstName: z.string().trim().min(2, 'First name kam se kam 2 characters ka hona chahiye'),
  lastName: z.string().trim().min(2, 'Last name kam se kam 2 characters ka hona chahiye'),
  email: z.string().trim().email('Sahi email address daalein (e.g. name@school.edu)'),
  phone: optionalTenDigitPhone,
  rollNumber: z.string().trim().min(3, 'Roll number zaroori hai (kam se kam 3 characters)'),
  dob: z.string().min(1, 'Date of birth select karein'),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER']),
  classId: z.string().uuid('Kripya class select karein'),
  sectionId: z.string().uuid('Kripya section select karein'),
  password: strongPasswordSchema,

  parentId: z.string().optional(),
  // Parent details for new creation
  parentFirstName: z.string().optional().or(z.literal('')),
  parentLastName: z.string().optional().or(z.literal('')),
  parentEmail: z
    .string()
    .trim()
    .email('Parent ka sahi email address daalein')
    .optional()
    .or(z.literal('')),
  parentPhone: optionalTenDigitPhone,
  parentFatherName: z.string().optional().or(z.literal('')),
  parentMotherName: z.string().optional().or(z.literal('')),
  parentAddress: z.string().optional().or(z.literal('')),
  parentSecondaryPhone: optionalTenDigitPhone,
});

export type StudentSchema = z.infer<typeof studentSchema>;

export const teacherSchema = z.object({
  firstName: z.string().trim().min(2, 'First name kam se kam 2 characters ka hona chahiye'),
  lastName: z.string().trim().min(2, 'Last name kam se kam 2 characters ka hona chahiye'),
  email: z
    .string()
    .trim()
    .email('Sahi email address daalein (e.g. name@school.edu)')
    .optional()
    .or(z.literal('')),
  phone: optionalTenDigitPhone,
  department: z.string().min(1, 'Kripya department select karein'),
  designation: z.string().trim().min(2, 'Designation zaroori hai'),
  joiningDate: z.string().optional(),
  qualification: z.string().optional(),
  address: z.string().optional(),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER']).optional(),
});

export type TeacherSchema = z.infer<typeof teacherSchema>;

export const subjectSchema = z.object({
  name: z.string().trim().min(2, 'Subject name kam se kam 2 characters ka hona chahiye'),
  code: z.string().trim().min(2, 'Subject code kam se kam 2 characters ka hona chahiye'),
  description: z.string().optional(),
  credits: z.number().min(0, 'Credits 0 ya usse zyada hone chahiye').optional(),
});

export type SubjectSchema = z.infer<typeof subjectSchema>;

export const MAX_UPLOAD_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

export const ALLOWED_DOCUMENT_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'application/pdf',
] as const;

export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
] as const;

export function validateUploadFile(
  file: File,
  options?: { imagesOnly?: boolean },
): string | null {
  if (!file || file.size <= 0) {
    return 'Khali file upload nahi ki ja sakti.';
  }

  if (file.size > MAX_UPLOAD_FILE_SIZE_BYTES) {
    return 'File size 5MB se kam hona chahiye.';
  }

  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  const mime = (file.type || '').toLowerCase();

  if (options?.imagesOnly) {
    const validMime = ALLOWED_IMAGE_MIME_TYPES.includes(mime as any) || mime === 'image/jpg';
    const validExt = ['jpg', 'jpeg', 'png'].includes(ext);
    if (!validMime || !validExt) {
      return 'Sirf JPEG ya PNG image file hi upload karein.';
    }
    return null;
  }

  const validMime = ALLOWED_DOCUMENT_MIME_TYPES.includes(mime as any) || mime === 'image/jpg';
  const validExt = ['jpg', 'jpeg', 'png', 'pdf'].includes(ext);
  if (!validMime || !validExt) {
    return 'Sirf JPEG, PNG ya PDF file hi upload karein.';
  }

  return null;
}

export function validateStudentDatesRealtime(
  dob?: string,
  admissionDate?: string,
): { dobError: string | null; admissionDateError: string | null } {
  let dobError: string | null = null;
  let admissionDateError: string | null = null;

  const parsedDob = dob ? new Date(dob) : null;
  if (dob) {
    if (!parsedDob || Number.isNaN(parsedDob.getTime())) {
      dobError = 'Sahi Date of Birth chunein.';
    } else if (parsedDob >= new Date()) {
      dobError = 'Date of Birth aaj se pehle ki honi chahiye.';
    } else if (parsedDob.getFullYear() < 1900) {
      dobError = 'Date of Birth 1900 ke baad ki honi chahiye.';
    }
  }

  if (admissionDate) {
    const parsedAdm = new Date(admissionDate);
    if (Number.isNaN(parsedAdm.getTime())) {
      admissionDateError = 'Sahi Admission Date chunein.';
    } else if (parsedDob && !Number.isNaN(parsedDob.getTime()) && parsedAdm <= parsedDob) {
      admissionDateError = 'Admission date, Date of Birth (DOB) ke baad ki honi chahiye.';
    }
  }

  return { dobError, admissionDateError };
}
