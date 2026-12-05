"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  BookOpenText,
  ChevronRight,
  Loader2,
  Lock
} from "lucide-react";
import { useStatusToast} from "@components/ui/status-toast";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import { useGlobalContext } from "../../../../../../../Context";

export type Course = {
  id: string;
  course_title: string;
  course_code: string;
  short_description: string | null;
};
type AccountVerification = {
  current_college?: string | null;
  current_faculty?: string | null;
  current_department?: string | null;
  current_level?: string | null;
};
type CourseTopic = {
  id: string;
  course_id: string;
  title: string;
  summary: string;
  content: string;
  position: number;
  document_title: string | null;
  document_url: string | null;
};

export default function StudyMaterialsPage() {
  const supabase = createClient();
  const router = useRouter();
  const {showToast} = useStatusToast()
  const [isLoading, setIsLoading] = useState(true);
  const [courses, setCourses] = useState<Course[]>([]);
  const { selectedCourse, setSelectedCourse, setGetCourse} = useGlobalContext()
  const [topics, setTopics] = useState<CourseTopic[]>([]);
  const [selectedTopic, setSelectedTopic] = useState<CourseTopic | null>(null);
  const [isLoadingTopics, setIsLoadingTopics] = useState(false);


  // const CheckCourseAccess = useCallback(async(userId : string, course : Course)=>  {


  //    const { data: accessRows, error: accessError } =
  //     await supabase
  //       .from("course_access")
  //       .select("course_id, padlock")
  //       .eq("user_id", userId )
  //        .eq("padlock", false)
  //       .eq("course_id", course.id)
  //       .maybeSingle()
    
  //       if (accessError ) {
  //     console.error(
  //       "Failed to load accessible courses:",
  //       accessError,
  //     );
  //     //setCourses([]);
  //     return;
  //   }


  //      if(!accessRows?.course_id){
      
  //     showToast({
  //       kind : "info",
  //       title : "Course Access Information",
  //       message : "Ensure you have paid for atleast one course before accessing the material"
  //     })
  //   }
  //   if(accessRows?.course_id){
  //    setUserCourseAccess(true)
  //   }

      

  

  // },[router, supabase])
const loadCourses = useCallback(async () => {
  setIsLoading(true);

  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.replace("/sign-in");
      return;
    }

    const verification = (user.user_metadata?.account_verification ??
      {}) as AccountVerification;

    const faculty = verification.current_faculty?.trim();
    const department = verification.current_department?.trim();
    const level = verification.current_level?.trim();

    if (!faculty || !department || !level) {
      setCourses([]);
      return;
    }

    // 1. Find offerings that match the student's faculty,
    // department, and level.
    const { data: eligibleOfferings, error: offeringsError } =
      await supabase
        .from("course_offerings")
        .select("course_id")
        .eq("is_active", true)
        .ilike("faculty_name", faculty)
        .ilike("department_name", department)
        .ilike("level", level);

    if (offeringsError) {
      console.error(
        "Failed to load eligible course offerings:",
        offeringsError,
      );
      setCourses([]);
      return;
    }

    const eligibleCourseIds = (eligibleOfferings ?? [])
      .map((offering) => offering.course_id)
      .filter((courseId): courseId is string =>
        Boolean(courseId),
      );

    if (eligibleCourseIds.length === 0) {
      setCourses([]);
      return;
    }

    

    // 3. Load only published courses that are both eligible
    // and fully unlocked.
   
    const { data, error } = await supabase
      .from("courses")
      .select(
        "id, course_title, course_code, short_description",
      )
      .eq("status", "published")
      .in("id", eligibleCourseIds)
      .order("course_title", { ascending: true });

    if (error) {
      console.error("Failed to load courses:", error);
      setCourses([]);
      return;
    }
    if(data?.length < 1){
      showToast({
        kind : "info",
        title : "Course Access Information",
        message : "Ensure you have paid for atleast one course before accessing the material"
      })
    }
 

    setCourses((data ?? []) as unknown as Course[]);

  } catch (error) {
    console.error(
      "Unexpected course loading error:",
      error,
    );
    setCourses([]);
  } finally {
    setIsLoading(false);
  }
}, [router, supabase]);
 
  const loadTopics = useCallback(async (course: Course) => {
       setSelectedCourse(course);
    setSelectedTopic(null);
    setIsLoadingTopics(true);

    try {
 const {
      data: { user },
    } = await supabase.auth.getUser();
// 2. Find courses the student has fully unlocked.
    // RLS should ensure the student can only read their own rows.
    const { data: accessRows, error: accessError } =
      await supabase
        .from("course_access")
        .select("course_id")
        .eq("user_id", user?.id)
         .eq("padlock", false)
        .eq("course_id", course.id)
    
        if (accessError ) {
      console.error(
        "Failed to load accessible courses:",
        accessError,
      );
      //setCourses([]);
      return;
    }


       if(!accessRows?.[0]?.course_id){
      showToast({
        kind : "info",
        title : "Course Access Information",
        message : "Ensure you have paid for atleast one course before accessing the material"
      })
    }

      

    const accessibleCourseIds = (accessRows ?? [])
      .map((accessRow) => accessRow.course_id)
      .filter((courseId): courseId is string =>
        Boolean(courseId),
      );

    if (accessibleCourseIds.length === 0) {
     // setCourses([]);
      return;
    }




      const { data, error } = await supabase
        .from("course_topics")
        .select(`id,
     course_id,
     title,
     summary,
     content,
     position,
     document_title,
     document_url`)
        .in("course_id", accessibleCourseIds)
        .eq("is_published", true)
        .order("position", { ascending: true });

      if (error) {
        console.error("Failed to load course topics:", error);
        setTopics([]);
        return;
      }


      if(data?.length < 1){
     showToast({
      kind : "info",
      title : "Course Payment Required",
      message : "For you access the service, you need to pay for the course"
     })
     return; 
      }
  
      setTopics((data ?? []) as CourseTopic[]);
    } catch (error) {
      console.error("Unexpected topic loading error:", error);
      setTopics([]);
    } finally {
      setIsLoadingTopics(false);
    }
  }, [supabase]);

  useEffect(() => {
 const runAction = ()=> {
loadCourses();
 }  
 runAction(); 
  }, [loadCourses]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-paper px-6 dark:bg-ink">
        <Loader2 className="h-8 w-8 animate-spin text-gold-500 dark:text-gold-300" />
      </div>
    );
  }

  if (selectedTopic) {
    return (
      <div className="min-h-screen bg-paper px-5 py-8 dark:bg-ink md:px-10 md:py-12">
        <div className="mx-auto w-full max-w-3xl">
          <button
            type="button"
            onClick={() => setSelectedTopic(null)}
            className="focus-gold flex items-center gap-2 text-[13.5px] font-medium text-current/70 hover:text-gold-500"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to course outline
          </button>

          <div className="mt-8">
            <p className="text-[12px] font-medium uppercase tracking-wide text-current/45">
              {selectedCourse?.course_code}
            </p>

            <h1 className="mt-2 font-display text-[28px] leading-tight sm:text-[32px]">
              {selectedTopic.title}
            </h1>

            <div className="mt-6 rounded-sm border border-gold-400/40 bg-gold-400/5 p-5">
              <h2 className="font-display text-[16px]">Topic summary</h2>

              <p className="mt-2 whitespace-pre-wrap text-[14px] leading-relaxed text-current/75">
                {selectedTopic.summary}
              </p>
            </div>

            <article className="mt-8 rounded-sm border border-paper-line bg-paper-soft p-6 dark:border-ink-line dark:bg-ink-surface">
              <h2 className="font-display text-[18px]">Study notes</h2>

              <p className="mt-4 whitespace-pre-wrap text-[14.5px] leading-relaxed text-current/75">
                {selectedTopic.content}
              </p>
              {selectedTopic.document_url ? (
  <a
    href={selectedTopic.document_url}
    target="_blank"
    rel="noopener noreferrer"
    className="focus-gold mt-8 inline-flex items-center gap-2 rounded-sm border border-gold-400 bg-gold-metal-soft px-5 py-3 text-[14px] font-semibold text-ink shadow-gold"
  >
    <BookOpenText className="h-4 w-4" />
    {selectedTopic.document_title || "Open full document"}
  </a>
) : null}
            </article>
          </div>
        </div>
      </div>
    );
  }

  if (selectedCourse) {
    return (
      <div className="min-h-screen bg-paper px-5 py-8 dark:bg-ink md:px-10 md:py-12">
        <div className="mx-auto w-full max-w-3xl">
          <button
            type="button"
            onClick={() => {
              setSelectedCourse(null);
              setTopics([]);
            }}
            className="focus-gold flex items-center gap-2 text-[13.5px] font-medium text-current/70 hover:text-gold-500"
          >
           
            <ArrowLeft className="h-4 w-4" />
            Back to courses
          </button>

          <div className="mt-8">
            <p className="text-[12px] font-medium uppercase tracking-wide text-current/45">
              {selectedCourse.course_code}
            </p>

            <h1 className="mt-2 font-display text-[28px] leading-tight sm:text-[32px]">
              {selectedCourse.course_title}
            </h1>

            {selectedCourse.short_description ? (
              <p className="mt-3 text-[14.5px] leading-relaxed text-current/65">
                {selectedCourse.short_description}
              </p>
            ) : null}
          </div>

          <div className="mt-10">
            <h2 className="font-display text-[20px]">Course outline</h2>

            {isLoadingTopics ? (
              <div className="mt-6 flex items-center gap-3 text-current/60">
                <Loader2 className="h-5 w-5 animate-spin text-gold-500 dark:text-gold-300" />
                <span className="text-[13.5px]">Loading topics...</span>
              </div>
            ) : topics.length === 0 ? (
              <div className="flex justify-center flex-col items-center mt-6 rounded-sm border border-paper-line bg-paper-soft gap-6 px-6 py-10 text-center dark:border-ink-line dark:bg-ink-surface">
                <Lock className=" h-20 w-20 text-gold-500 dark:text-gold-300" />
                <p className="mt-3 text-[14px] text-current/60">
                  Unlock the course to have full premium access to {selectedCourse?.course_code}.
                </p>
                <Link onClick={()=> {
                  setGetCourse(true)
                }}href="/dashboard/undergraduate/study/cbt"
                className=" focus-gold flex justify-center items-center w-full rounded-sm border text-center self-center
             border-gold-400 bg-gold-metal-soft px-5 py-6 ">
                        <p  className="text-[14px] font-semibold text-ink">
                  Get Now
                  </p>
                </Link>
              </div>
            ) : (
              <div className="mt-6 flex flex-col gap-3">
                {topics.map((topic, index) => (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => setSelectedTopic(topic)}
                    className="focus-gold group flex w-full items-center justify-between gap-4 rounded-sm border border-paper-line bg-paper-soft px-5 py-4 text-left transition-colors hover:border-gold-400/50 dark:border-ink-line dark:bg-ink-surface"
                  >
                    <div className="min-w-0">
                      <p className="text-[12px] font-medium uppercase tracking-wide text-current/45">
                        Topic {index + 1}
                      </p>

                      <h3 className="mt-1 truncate font-display text-[17px]">
                        {topic.title}
                      </h3>

                      <p className="mt-1.5 line-clamp-2 text-[13.5px] leading-relaxed text-current/60">
                        {topic.summary}
                      </p>
                    </div>

                    <ChevronRight className="h-5 w-5 flex-shrink-0
                     text-current/40 transition-transform group-hover:translate-x-1 group-hover:text-gold-500" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper px-5 py-8 dark:bg-ink md:px-10 md:py-12">
      <div className="mx-auto w-full max-w-3xl">
        <button
          type="button"
          onClick={() => router.push("/dashboard/undergraduate/study")}
          className="focus-gold flex items-center gap-2 text-[13.5px] font-medium text-current/70 hover:text-gold-500"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Study
        </button>

        <div className="mt-8">
          <h1 className="font-display text-[28px] leading-tight sm:text-[32px]">
            Study materials
          </h1>

          <p className="mt-3 text-[14.5px] leading-relaxed text-current/65">
            Select a registered course to view its outline and topic notes.
          </p>
        </div>

        <div className="mt-10 flex flex-col gap-3">
          {courses.length === 0 ? (
            <div className="rounded-sm border border-paper-line bg-paper-soft p-6 text-center dark:border-ink-line dark:bg-ink-surface">
              <BookOpenText className="mx-auto h-7 w-7 text-gold-500 dark:text-gold-300" />
              <p className="mt-3 text-[14px] text-current/60">
                No courses are available yet.
              </p>
            </div>
          ) : (
            courses.map((course) => (
              <button
                key={course.id}
                type="button"
                onClick={() => loadTopics(course)}
                className="focus-gold group flex w-full items-center justify-between gap-4 rounded-sm border border-paper-line bg-paper-soft px-5 py-5 text-left transition-colors hover:border-gold-400/50 dark:border-ink-line dark:bg-ink-surface"
              >
                <div className="min-w-0">
                  <p className="text-[12px] font-medium uppercase tracking-wide text-current/45">
                    {course.course_code}
                  </p>

                  <h2 className="mt-1 truncate font-display text-[18px]">
                    {course.course_title}
                  </h2>

                  {course.short_description ? (
                    <p className="mt-1.5 line-clamp-2 text-[13.5px] leading-relaxed text-current/60">
                      {course.short_description}
                    </p>
                  ) : null}
                </div>
   
  
                <ChevronRight className="h-5 w-5 flex-shrink-0 text-current/40 
                transition-transform group-hover:translate-x-1 group-hover:text-gold-500" />
   

   
   
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}