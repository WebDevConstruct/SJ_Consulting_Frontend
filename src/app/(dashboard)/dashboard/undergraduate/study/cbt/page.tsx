"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import CBTPage from "@/components/CBT/CBTPage";
import { useStatusToast } from "@/components/ui/status-toast";
import { usePathname } from "next/navigation";
import type { StudentCourse, CoursePaymentRequest, PreviewSession} from "@/components/CBT/cbt-types";
import { useGlobalContext } from "../../../../../../../Context";

const UndergraduateCBTPage = () => {
  const pathname = usePathname();
 
  const router = useRouter();
  const {setPaymentRequest, paymentRequest} = useGlobalContext()
  const { showToast } = useStatusToast();
const { setPreviewSessionState,  setPreviewSessionOpen} = useGlobalContext();

const [startingPreview, setStartingPreview] = useState(false);

const handleTestCourse = async (course: StudentCourse) => {
  if (startingPreview) return;

  setStartingPreview(true);

  try {
    const response = await fetch("/api/student/cbt/preview", {
      method: "POST",
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        course_id: course.id,
      }),
    });

    const result = await response.json();
   

    if (!response.ok || result?.error) {
      showToast({
        kind: "info",
        title: "Preview unavailable",
        message: result?.error ? `${result.error}, Buy the course to have unlimited access to cbt courses 
        in solo and peer, and access to study materials.`
         : "Unable to start the free preview.",
      });
      return;
    }

    setPreviewSessionState(result as PreviewSession);
    setPreviewSessionOpen(true)
   // setPreviewRunnerOpen(true);
  } catch (error) {
    showToast({
      kind: "error",
      title: "Preview failed",
      message:
        error instanceof Error
          ? error.message
          : "Unable to start the free preview.",
    });
  } finally {
    setStartingPreview(false);
  }
};
  const handleStudyCourse = (course: StudentCourse) => {
    router.push(`/dashboard/undergraduate/study/cbt/${course.id}/study`);
  };

  const handleBuyCourse = async (course: StudentCourse) => {
    try {
      const response  = await fetch(`/api/student/cbt/payment`, {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          course_id: course.id,
        }),
      });
      if(response.ok && window !== undefined){
      setPaymentRequest(response as unknown as CoursePaymentRequest)      // window.location.reload()
 }

      //const result = await response.json();

      if (!response.ok) {
      showToast({
        kind: "error",
        title: "Payment Failed",
        message: `${course.course_code} purchase failed at this time..`,
      });
      }
if(response.ok && paymentRequest?.status === "pending_payment"){
      showToast({
        kind: "info",
        title: "Is the Payment Complete?",
        message: `Click on the button "I have made payment" for you to gain access.`,
      });
    }else if(response.ok && paymentRequest?.status === "receipt_sent"){
        showToast({
        kind: "info",
        title: "Receipt Sent!!",
        message: `Your payment is being reviewed.`,
      });
    }else if(response.ok && !paymentRequest?.status && paymentRequest === null){
     showToast({
        kind: "info",
        title: "Receipt Sent!!",
        message: `Your payment is being reviewed, you can contact SJ Eduhub.`,
      });
    }

      //router.refresh();
    } catch (error) {
      showToast({
        kind: "error",
        title: "Checkout failed",
        message:
          error instanceof Error
            ? error.message
            : "Unable to course payment.",
      });
    }
  };

  return (
    <CBTPage
      onStudyCourse={handleStudyCourse}
      onBuyCourse={handleBuyCourse}
      onTestCourse = {handleTestCourse}
    
    />
  );
};

export default UndergraduateCBTPage;