"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { AuthLayout } from "@/components/forms/auth-layout";
import { TextField } from "@/components/forms/text-field";
import { PasswordField } from "@/components/forms/password-field";
import { SelectField } from "@/components/forms/select-field";
import { SegmentedControl } from "@/components/forms/segmented-control";
import { InlineAlert } from "@/components/forms/inline-alert";
import type { UserProfile } from "@/lib/auth/types";
import Link from "next/link";
import {normaliseNigerianMobile} from "@lib/validation/nigerian-phone";
import { createClient } from "@/lib/supabase/client";
import { useStatusToast} from "@components/ui/status-toast";

type GuardianRelationship =
  | "parent"
  | "legal_guardian"
  | "older_sibling"
  | "other";

function calculateAgeLagos(dateOfBirth: string): number | null {
  if (!dateOfBirth) {
    return null;
  }

  const birthDate = new Date(`${dateOfBirth}T00:00:00Z`);

  if (Number.isNaN(birthDate.getTime())) {
    return null;
  }

  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });

  const todayParts = formatter
    .format(new Date())
    .split("-")
    .map(Number);

  const birthParts = dateOfBirth.split("-").map(Number);

  const [todayYear, todayMonth, todayDay] = todayParts;
  const [birthYear, birthMonth, birthDay] = birthParts;


  let age = todayYear - birthYear;

  const hasBirthdayPassed =
    todayMonth > birthMonth ||
    (todayMonth === birthMonth && todayDay >= birthDay);

  if (!hasBirthdayPassed) {
    age -= 1;
  }

  return age;
}


//The function to ensure that only Nigeian users signUp

export function SignUpForm() {
  const router = useRouter();
const { showToast } = useStatusToast()
  const [profile, setProfile] = useState<UserProfile>("aspirant");
  const [email, setEmail] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [phone, setPhone] = useState("");
  const [username, setUsername] = useState("");
  const [fullname, setFullname] = useState("");
  const [password, setPassword] = useState("");
  const [checkBoxTicked, setCheckBoxTicked] = useState(false)
  const [guardianFullName, setGuardianFullName] = useState("");
  const [guardianWhatsApp, setGuardianWhatsApp] = useState("");
  const [guardianEmail, setGuardianEmail] = useState("");
  const [guardianRelationship, setGuardianRelationship] =
    useState<GuardianRelationship>("parent");
  const [phoneError, setPhoneError] = useState("")
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [consentUrl, setConsentUrl] = useState<string | null>(null);

  const age = calculateAgeLagos(dateOfBirth);
  const isMinor = age !== null && age < 18;
  const isUnder13 = age !== null && age < 13;

  async function handleDetailsSubmit(event: FormEvent<HTMLFormElement>) {
    const normalisedPhone = normaliseNigerianMobile(phone);

if (!normalisedPhone) {
  setPhoneError(
    "Enter a valid Nigerian mobile number in local or +234 format.",
  );
  return;
}
    event.preventDefault();

    setError(null);
    setSuccessMessage(null);
    setConsentUrl(null);
    setSubmitting(true);

    const supabase =  createClient();

    try {
      if (!fullname.trim()) {
        setError("Please enter your full name.");
        return;
      }

      if (!dateOfBirth) {
        setError("Please enter your date of birth.");
        return;
      }

      if (age === null) {
        setError("Please enter a valid date of birth.");
        return;
      }

      if (isUnder13) {
        setError(
          "You must be at least 13 years old to create an account. Users under 18 require guardian consent."
        );
        return;
      }

      if (!phone.trim()) {
        setError("Please enter your phone number.");
        return;
      }

      if (!/^[a-zA-Z0-9_]{3,20}$/.test(username.trim())) {
        setError(
          "Username must be 3–20 characters using letters, numbers, and underscores."
        );
        return;
      }

      if (!email.trim()) {
        setError("Please enter your email address.");
        return;
      }

      if (password.length < 8) {
        setError("Password must be at least 8 characters.");
        return;
      }

      if (isMinor) {
        if (!guardianFullName.trim()) {
          setError("Please enter your guardian's full name.");
          return;
        }

        if (!guardianWhatsApp.trim()) {
          setError("Please enter your guardian's WhatsApp number.");
          return;
        }

        if (!guardianRelationship) {
          setError("Please select your relationship to your guardian.");
          return;
        }
        if(checkBoxTicked === false ){
          setError("Accept the terms and conditions of the application before you submit")
          return;
        }
      }

      const { data, error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/confirm?next=/signin`,
          data: {
            phone: normalisedPhone.trim(),
            username: username.trim(),
            full_name: fullname.trim(),
            date_of_birth: dateOfBirth,
            account_verification : {},
            age,
            user_type: profile,
            guardian_full_name: isMinor ? guardianFullName.trim() : "",
            guardian_whatsapp: isMinor ? guardianWhatsApp.trim() : "",
            guardian_email: isMinor ? guardianEmail.trim() : "",
            guardian_relationship: isMinor ? guardianRelationship : "",
            is_minor: isMinor,
            is_checked_box : checkBoxTicked
          },
        },
      });
      
if(data.user){
  showToast({
    kind : "success",
    message : "Kindly Check your email to verify your account.",
    title : "Account Created Successfully"
  })
}

      if (signUpError) {
       
       console.log(signUpError)
    console.error("AUTH_SIGNUP_ERROR", {
      status: signUpError.status,
      code: signUpError.code,
      message: signUpError.message,
      details: (error as any).details,
      hint: (error as any).hint,
    });

 setError(
          signUpError.message === "User already registered"
            ? "An account with this email already exists. Please sign in instead."
            : signUpError.message || "Unable to create your account."
        );

        return;
      }

      if (!data.user) {
        setError("Account creation failed. Please try again.");
        return;
      }

      if (!isMinor) {
        setSuccessMessage(
          "Account created successfully. Please check your email to confirm your account."
        );

        
      }

      if (data.session) {
       const { error: consentError } = await supabase.rpc(
  "create_guardian_consent_link"
);


        if (consentError ) {
          setSuccessMessage(
            "Account created. Please sign in after confirming your email to generate your guardian consent link."
          );

          return;
        }

      //  setConsentUrl(consentData.consent_url);
        setSuccessMessage(
          "Account created. Share the guardian consent link with your parent or legal guardian. Full access will be granted after they approve."
        );
 
      }
     
router.push("/signin");
        router.refresh();
        return;
    
     
    } catch {
      setError("Unable to create your account. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Provide your details to create your SJ EduHub account."
      footerText="Already have an account?"
      footerLinkHref="/signin"
      footerLinkLabel="Sign in"
    >
      <AnimatePresence mode="wait">
        <motion.form
          key="signup"
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 16 }}
          transition={{ duration: 0.3 }}
          onSubmit={handleDetailsSubmit}
          className="flex flex-col gap-5"
        >
          {error ? <InlineAlert tone="error">{error}</InlineAlert> : null}

          {successMessage ? (
            <InlineAlert tone="success">{successMessage}</InlineAlert>
          ) : null}

          {consentUrl ? (
            <div className="rounded-sm border border-gold-400/40 bg-gold-metal-soft p-4">
              <p className="text-sm font-medium">
                Guardian consent link
              </p>

              <p className="mt-1 text-[13px] leading-relaxed text-current/70">
                Share this secure link with your parent or legal guardian. It
                expires in 48 hours.
              </p>

              <a
                href={consentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 block break-all text-[13px] font-medium underline"
              >
                {consentUrl}
              </a>
            </div>
          ) : null}

          <TextField
            value={fullname}
            onChange={(event) => setFullname(event.target.value)}
            label="Full name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="e.g. Feranmi Adebayo"
            required
          />

          <div className="grid grid-cols-2 gap-4">
            <TextField
              value={dateOfBirth}
              onChange={(event) => setDateOfBirth(event.target.value)}
              label="Date of birth"
              name="date_of_birth"
              type="date"
              max={new Date().toISOString().split("T")[0]}
              required
            />

          <div>
  <TextField
    value={phone}
    onChange={(event) => {
      setPhone(event.target.value);
      setPhoneError("");
    }}
    label="Nigerian mobile number"
    name="phone"
    type="tel"
    autoComplete="tel"
    placeholder="0803 123 4567 or +234 803 123 4567"
    required
  />

  {phoneError ? (
    <p
      role="alert"
      className="mt-2 text-xs leading-5 text-red-600 dark:text-red-400"
    >
      {phoneError}
    </p>
  ) : (
    <p className="mt-2 text-xs leading-5 text-current/55">
      Enter a Nigerian mobile number.
    </p>
  )}
</div>
          </div>

          {age !== null ? (
            <p className="text-[13px] text-current/60">
              Calculated age: <strong>{age}</strong>
            </p>
          ) : null}

          {isUnder13 ? (
            <InlineAlert tone="error">
              You must be at least 13 years old to create an account. Users
              under 18 require guardian consent.
            </InlineAlert>
          ) : null}

          {isMinor && !isUnder13 ? (
            <div className="rounded-sm border border-amber-300 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-950/30">
              <p className="text-sm font-medium text-amber-800 dark:text-amber-300">
                Guardian consent required
              </p>

              <p className="mt-1 text-[13px] leading-relaxed text-amber-700 dark:text-amber-400/80">
                Because you are under 18, we need your parent or legal
                guardian’s details. Your account will be created, but full
                access will remain locked until your guardian approves consent.
              </p>
            </div>
          ) : null}

          {isMinor && !isUnder13 ? (
            <>
              <TextField
                value={guardianFullName}
                onChange={(event) => setGuardianFullName(event.target.value)}
                label="Guardian full name"
                name="guardian_full_name"
                type="text"
                autoComplete="name"
                placeholder="e.g. Mrs. Adebayo"
                required
              />

              <TextField
                value={guardianWhatsApp}
                onChange={(event) => setGuardianWhatsApp(event.target.value)}
                label="Guardian WhatsApp number"
                name="guardian_whatsapp"
                type="tel"
                autoComplete="tel"
                placeholder="+234 801 234 5678"
                required
              />

              <TextField
                value={guardianEmail}
                onChange={(event) => setGuardianEmail(event.target.value)}
                label="Guardian email"
                name="guardian_email"
                type="email"
                autoComplete="email"
                placeholder="Optional"
              />

              <SelectField
                label="Relationship to student"
                name="guardian_relationship"
                value={guardianRelationship}
                onChange={(event) =>
                  setGuardianRelationship(
                    event.target.value as GuardianRelationship
                  )
                }
                options={[
                  { value: "parent", label: "Parent" },
                  { value: "legal_guardian", label: "Legal guardian" },
                  { value: "older_sibling", label: "Older sibling" },
                  { value: "other", label: "Other guardian" },
                ]}
                required
              />
            </>
          ) : null}

          <TextField
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            label="Username"
            name="username"
            type="text"
            autoComplete="username"
            placeholder="feranmi_a"
            pattern="[a-zA-Z0-9_]{3,20}"
            hint="3–20 characters: letters, numbers and underscores only."
            required
          />

          <TextField
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            label="Email address"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            required
          />

          <PasswordField
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            label="Password"
            name="password"
            autoComplete="new-password"
            placeholder="At least 8 characters"
            required
            minLength={8}
          />

          <SegmentedControl
            label="I am a"
            name="user_profile"
            value={profile}
            onChange={(value) => setProfile(value as UserProfile)}
            options={[
              { value: "aspirant", label: "JAMB aspirant" },
              { value: "undergraduate", label: "UNILAG undergraduate" },
            ]}
          />
   <div className="flex items-center justify-start gap-10">
   <input onClick={()=> {
    if(checkBoxTicked === false){
    setCheckBoxTicked(true);
    }else{
      setCheckBoxTicked(false)
    }
   }}
    type ="checkbox" className="w-10 h-10 border border-gold-100"/>
   <p className="text-[14px] font-medium leading-[18px]">
    You agree to the {" "}
    <Link className="text-gold-400" href="/terms">{" "} Terms and condition</Link> {" "}and  {" "}
    <Link href="/privacy-policy" className="text-gold-400">the Privacy policy {" "} </Link> {" "} of this service.
   </p>
   </div>
          <button
          // disabled
            type="submit"
           disabled={submitting || isUnder13 || checkBoxTicked === false}
            className="focus-gold mt-2 rounded-sm border border-gold-400 bg-gold-metal-soft px-6 py-3.5 text-[14.5px] font-semibold text-ink shadow-gold transition-transform hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100"
          >
            {submitting ? "Creating account…" : "Create account"}
          </button>
        </motion.form>
      </AnimatePresence>
    </AuthLayout>
  );
}