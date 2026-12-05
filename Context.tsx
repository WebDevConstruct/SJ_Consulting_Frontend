"use client"
import {createContext, useState, useContext, useEffect} from "react";
import {StartedSession,} from "@lib/study/cbt-api";
import { PreviewSession } from "@components/CBT/cbt-types"
import { SessionNotification } from "@/components/SessionResultPopUp";
import {usermetadata} from "@/types/UserTypes";
import {createClient} from "@lib/supabase/client";
import { useRouter} from "next/navigation";
import type { Course } from "@/app/(dashboard)/dashboard/undergraduate/study/materials/page";

export interface signUpStateType{
         codeSent : boolean,
        otpSent : boolean,
        otpVerified: boolean,
        emailVerified : boolean
}

export type CoursePaymentStatus =
  | "pending_payment"
  | "payment_claimed"
  | "receipt_sent"
  | "approved"
  | "rejected"
  | "cancelled"
  | "expired";
type CoursePaymentRequest = {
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
 
type CourseResponse = {
  course?: {
    id: string;
    course_code: string;
    course_title: string;
    access_status: "locked" | "unlocked";
  };
  multiplayer_available?: boolean;
  error?: string;
};
const supabase = createClient()
type contextTypes = {
    signUpState : signUpStateType,
    setSignUpState : React.Dispatch<React.SetStateAction<signUpStateType>>,
    OtpValues : string,
    setOtpValues : React.Dispatch<React.SetStateAction<string>>,
    showCookie : boolean,
    setShowCookie : React.Dispatch<React.SetStateAction<boolean>>,
    accountCompletionState : boolean,
    setAccountCompletionState : React.Dispatch<React.SetStateAction<boolean>>
    accountCompleteSuccess : boolean,
    setAccountCompleteSuccess : React.Dispatch<React.SetStateAction<boolean>>,
    facultyValue : string,
    setFacultyValue : React.Dispatch<React.SetStateAction<string>>,
    collegeValue : string,
    courseId : string,
    setCourseId : React.Dispatch<React.SetStateAction<string>>,
    setCollegeValue : React.Dispatch<React.SetStateAction<string>>,
    departmentValue : string,
    activeSession : StartedSession  & {status : string}| null,
    setActiveSession : React.Dispatch<React.SetStateAction<StartedSession  & {status  : string}| null>>,
    setDepartmentValue : React.Dispatch<React.SetStateAction<string>>,
    acceptedSession ?: StartedSession & {status : string},
    setAcceptedSession : React.Dispatch<React.SetStateAction<StartedSession & {status : string}> >,
    recipientSession : StartedSession & {status : string} | null,
    setRecipientSession : React.Dispatch<React.SetStateAction<StartedSession & {status : string} > >,
    notification : SessionNotification | null,
    setNotification : React.Dispatch<React.SetStateAction<SessionNotification | null>>,
    userAuthInfo : usermetadata | null,
    setUserAuthInfo : React.Dispatch<React.SetStateAction<usermetadata | null>>,
    course : CourseResponse["course"] | null,
    setCourse : React.Dispatch<React.SetStateAction<CourseResponse["course"] | null>>,
    paymentRequest : CoursePaymentRequest | null,
    setPaymentRequest : React.Dispatch<React.SetStateAction<CoursePaymentRequest | null>>,
    previewSessionState : PreviewSession | null,
    setPreviewSessionState : React.Dispatch<React.SetStateAction<PreviewSession | null>>,
    previewSessionOpen : boolean,
    setPreviewSessionOpen : React.Dispatch<React.SetStateAction<boolean>>,
    selectedCourse : Course | null,
    setSelectedCourse : React.Dispatch<React.SetStateAction<Course | null>>,
    getCourse : boolean,
    setGetCourse : React.Dispatch<React.SetStateAction<boolean>>,
    accessChoiceOpen :  boolean,
    setAccessChoiceOpen :  React.Dispatch<React.SetStateAction<boolean>>,
}
const contextTree : React.Context<contextTypes> = createContext({} as contextTypes);
export const useGlobalContext =()=> useContext(contextTree);

export const ContextProvider = ({children}: {children ?: React.ReactNode})=> {
   const [showCookie, setShowCookie] = useState<boolean>(false);
      const [accountCompletionState,  setAccountCompletionState] = useState<boolean>(false);
      const [facultyValue, setFacultyValue] = useState<string>("")
       const [collegeValue, setCollegeValue] = useState<string>("");
        const [departmentValue, setDepartmentValue] = useState<string>("");
    const [signUpState, setSignUpState] = useState({
        codeSent : false,
        otpSent : false,
        otpVerified : false,
        emailVerified : false
    });
    const [OtpValues, setOtpValues] = useState("");
    const [accountCompleteSuccess, setAccountCompleteSuccess] = useState(false);
    const [userAuthInfo, setUserAuthInfo] = useState<usermetadata | null>({} as usermetadata)
     const [activeSession, setActiveSession] = useState<StartedSession & {status : string} | null>({ 
        session_id: "",
      kind: "peer",
      mode: "exam",
      track_type: "subject",
      submit_deadline : "",
      subjectId : "",
      question_count: 0,
      duration_seconds: 0,
      questions: [],
      status : "pending"
    } )
    const [previewSessionState, setPreviewSessionState] = useState<PreviewSession | null>(null);
      const [previewSessionOpen, setPreviewSessionOpen] = useState<boolean>(false);
      const [accessChoiceOpen, setAccessChoiceOpen] = useState<boolean>(false)
    const [acceptedSession, setAcceptedSession] = useState<StartedSession & {status : string}>( { 
        session_id: "",
      kind: "peer",
      mode: "exam",
      track_type: "subject",
      submit_deadline : "",
      subjectId : "",
      question_count: 0,
      duration_seconds: 0,
      questions: [],
      status : "pending"
    } 
    );
    //Course Response for CBT
   const [course, setCourse] = useState<CourseResponse["course"] | null>()
      const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
      const [getCourse, setGetCourse] = useState<boolean>(false)
    const [recipientSession, setRecipientSession] = useState<StartedSession & {status : string}>({ 
        session_id: "",
      kind: "peer",
      mode: "exam",
      track_type: "subject",
      submit_deadline : "",
      subjectId : "",
      question_count: 0,
      duration_seconds: 0,
      questions: [],
      status : "pending"
    })
    const [notification, setNotification] = useState<SessionNotification | null>(null);
    const [courseId, setCourseId] = useState<string>("");
    const [paymentRequest, setPaymentRequest] = useState<CoursePaymentRequest | null>(null);
    const router = useRouter();
    const UpdateUserInfo = async()=> {
    await supabase.auth.getUser()
    .then((response)=> {
      if(response?.data?.user){
        setUserAuthInfo(response?.data?.user?.user_metadata as unknown as usermetadata)
      }
    }).catch((error)=> {
   alert("User Error")
    router?.replace("/signin")
    })
        
    
}
useEffect(()=> {
   UpdateUserInfo()
},[])
    const hold ={
        signUpState, 
        setSignUpState,
        OtpValues,
        setOtpValues,
        accountCompletionState,
        setAccountCompletionState,
        showCookie, setShowCookie,
        facultyValue, setFacultyValue,
        collegeValue, setCollegeValue,
        departmentValue, setDepartmentValue,
        accountCompleteSuccess, setAccountCompleteSuccess,
        acceptedSession, setAcceptedSession,
        recipientSession, setRecipientSession,
        notification, setNotification,
        courseId, setCourseId,
        userAuthInfo, setUserAuthInfo,
        activeSession, setActiveSession,
         paymentRequest, setPaymentRequest,
         previewSessionState, setPreviewSessionState,
         previewSessionOpen, setPreviewSessionOpen,
         selectedCourse, setSelectedCourse,
         getCourse, setGetCourse,
         accessChoiceOpen, setAccessChoiceOpen,
         course, setCourse
           
    }
    return (
        <contextTree.Provider value={hold}>
            {children}
        </contextTree.Provider>
    )
}
