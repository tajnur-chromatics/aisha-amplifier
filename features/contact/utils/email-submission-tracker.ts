const STORAGE_KEY = "aisha_submitted_emails";
const SUBMISSION_COOLDOWN_MS = 24 * 60 * 60 * 1000; // 24 hours

interface SubmissionRecord {
  email: string;
  timestamp: number;
}

/**
 * Gets all stored submission records, filtering out expired ones
 */
const getStoredSubmissions = (): SubmissionRecord[] => {
  if (typeof window === "undefined") return [];

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];

    const submissions: SubmissionRecord[] = JSON.parse(stored);
    const now = Date.now();

    // Filter out expired submissions
    return submissions.filter(
      (record) => now - record.timestamp < SUBMISSION_COOLDOWN_MS
    );
  } catch {
    return [];
  }
};

/**
 * Saves submission records to localStorage
 */
const saveSubmissions = (submissions: SubmissionRecord[]): void => {
  if (typeof window === "undefined") return;

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(submissions));
  } catch {
    // Ignore storage errors
  }
};

/**
 * Checks if an email was recently submitted
 * @returns Object with status and time remaining if duplicate
 */
export const checkEmailSubmission = (
  email: string
): { isDuplicate: boolean; hoursRemaining?: number } => {
  const normalizedEmail = email.toLowerCase().trim();
  const submissions = getStoredSubmissions();
  const existingSubmission = submissions.find(
    (record) => record.email === normalizedEmail
  );

  if (existingSubmission) {
    const timeElapsed = Date.now() - existingSubmission.timestamp;
    const timeRemaining = SUBMISSION_COOLDOWN_MS - timeElapsed;
    const hoursRemaining = Math.ceil(timeRemaining / (60 * 60 * 1000));

    return { isDuplicate: true, hoursRemaining };
  }

  return { isDuplicate: false };
};

/**
 * Records an email submission
 */
export const recordEmailSubmission = (email: string): void => {
  const normalizedEmail = email.toLowerCase().trim();
  const submissions = getStoredSubmissions();

  // Remove any existing record for this email
  const filteredSubmissions = submissions.filter(
    (record) => record.email !== normalizedEmail
  );

  // Add new record
  filteredSubmissions.push({
    email: normalizedEmail,
    timestamp: Date.now(),
  });

  saveSubmissions(filteredSubmissions);
};