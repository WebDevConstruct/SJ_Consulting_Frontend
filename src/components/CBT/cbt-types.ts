export type CBTSessionMode = "solo" | "peer" | "multiplayer";

export type MultiplayerInvitationStatus =
  | "invited"
  | "accepted"
  | "active"
  | "disconnected"
  | "completed"
  | "forfeited"
  | null;

export type StudentCourse = {
  id: string;
  course_code: string;
  offering_id : string | null;
  faculty_name : string | null;
  college_name : string | null;
  department_name : string | null;
  short_description : string | null;
  course_title: string;
  objective: string | null;
  level: string;
  price_amount: number | null;
  price_currency: string;
  access_status: "locked" | "unlocked";
  payment_status?: CoursePaymentStatus | null;
  payment_request_id?: string | null;
};

export type MultiplayerSessionNotification = {
  id: string;
  course_id: string;
  title: string;
  host_name: string;
  starts_at: string | null;
  invitation_status: MultiplayerInvitationStatus;
};

export type StudentCBTCoursesResponse = {
  student: {
    id: string;
    full_name: string;
    current_college: string | null;
    current_faculty: string | null;
    current_department: string | null;
    current_level: string | null;
  } | null;
  courses: StudentCourse[];
  multiplayer_session: MultiplayerSessionNotification | null;
  error?: string;
};

export type CoursePaymentStatus =
  | "pending_payment"
  | "payment_claimed"
  | "receipt_sent"
  | "approved"
  | "rejected"
  | "cancelled"
  | "expired";

export type CoursePaymentRequest = {
  id: string;
  course_id: string;
  status: CoursePaymentStatus;
  amount: number;
  currency: string;
  claimed_at: string | null;
  receipt_sent_at: string | null;
  approved_at: string | null;
  rejected_at: string | null;
  expires_at: string | null;
  admin_note: string | null;
  created_at: string;
  updated_at: string;
};

export type CoursePaymentStateResponse = {
  course_id: string;
  payment_request: CoursePaymentRequest | null;
  access_status: "locked" | "unlocked";
};

export type StartCoursePaymentResponse = {
  success: true;
  payment_request: CoursePaymentRequest;
};

//THESE ARE THE TYPES FOR THE TEST COURSE FOR UNPAID USERS



export type PreviewSession = {
  course_id: string;
  course_code: string;
  course_title: string;
  preview_token: string;
  questions: PreviewQuestion[];
  questions_remaining_today: number;
  expires_at: string;
};

export type PreviewSubmissionResult = {
  correct: number;
  total: number;
  score_percent: number;
  questions_remaining_today: number;
};

export type PreviewQuestionOption = {
  label: string;
  text: string;
};

export type PreviewQuestion = {
  id: string;
  question_text: string;
  options: PreviewQuestionOption[];
};

export type StartCoursePreviewResponse = {
  course_id: string;
  preview_token: string;
  preview_token_id: string;
  expires_at: string;
  questions: PreviewQuestion[];
  questions_returned: number;
  questions_remaining: number;
  daily_limit: number;
};

export type StartCoursePreviewErrorResponse = {
  error: string;
  questions_remaining?: number;
  daily_limit?: number;
};

export type StartCoursePreviewResult =
  | StartCoursePreviewResponse
  | StartCoursePreviewErrorResponse;

export type PreviewAnswer = {
  question_id: string;
  selected_option: string;
};

export type PreviewResponseItem = {
  question_id: string;
  selected_option: string | null;
  is_correct: boolean;
};

export type SubmitCoursePreviewResponse = {
  submission_id: string;
  course_id: string;
  total_questions: number;
  correct_answers: number;
  score_percentage: number;
  responses: PreviewResponseItem[];
};

export type SubmitCoursePreviewErrorResponse = {
  error: string;
};

export type SubmitCoursePreviewResult =
  | SubmitCoursePreviewResponse
  | SubmitCoursePreviewErrorResponse;