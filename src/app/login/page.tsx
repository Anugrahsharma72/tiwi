"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { isDemo } from "@/lib/demo";
import { createClient } from "@/lib/supabase/client";
// Tiwi is locked to the official 2026 batch list. The pattern check here
// is only for a fast, clear message: the real check is server-side
// (email_is_allowed + the auth trigger in supabase/allowed-students-2026.sql).
const BATCH_EMAIL = /^(iit|iec|iib|bde|bdi|bdb)2026\d{3}@iiita\.ac\.in$/;

export default function Login() {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [msg, setMsg] = useState("");
  const router = useRouter();

  useEffect(() => {
    const err = new URLSearchParams(location.search).get("error");
    if (err) setMsg("Email not valid.");
  }, []);

  async function sendCode(e: React.FormEvent) {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    if (!BATCH_EMAIL.test(cleanEmail)) {
      setMsg("Email not valid."); return;
    }
    if (isDemo) { setMsg("Demo mode: connect Supabase to enable real sign-in."); return; }
    // Reject emails that are not on the official list before sending a
    // code. If the check itself is unavailable, continue: the database
    // trigger still refuses off-list account creation.
    const { data: allowed, error: checkError } =
      await createClient().rpc("email_is_allowed", { check_email: cleanEmail });
    if (!checkError && allowed === false) {
      setMsg("Email not valid."); return;
    }
    const { error } = await createClient().auth.signInWithOtp({
      email: cleanEmail,
      options: { emailRedirectTo: `${location.origin}/auth/callback` },
    });
    if (error) {
      // "Email not valid." is only for a wrong/unlisted email. A failure
      // to send the code (rate limit, mail problem) must say so, or a
      // valid email looks rejected.
      const m = error.message.toLowerCase();
      if (m.includes("database") || m.includes("email not valid")) {
        setMsg("Email not valid.");
      } else if (m.includes("rate") || m.includes("too many") || m.includes("limit")) {
        setMsg("Too many attempts. Wait a few minutes and try again.");
      } else {
        setMsg("Could not send the code. Try again in a few minutes.");
      }
      return;
    }
    setSent(true);
    setMsg("Check your college inbox. Enter the 8-digit code from the email here.");
  }

  async function verifyCode(e: React.FormEvent) {
    e.preventDefault();
    const supabase = createClient();
    const { error } = await supabase.auth.verifyOtp({
      email: email.trim().toLowerCase(),
      token: code.trim(),
      type: "email",
    });
    if (error) {
      // A rejected email surfaces from the database trigger here;
      // never show that raw error.
      setMsg(/database|email/i.test(error.message) ? "Email not valid." : "Invalid code.");
      return;
    }
    const { data } = await supabase.rpc("my_profile");
    const profile = Array.isArray(data) ? data[0] : data;
    router.push(profile && !profile.name_set ? "/profile" : "/");
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-md">
      <h1 className="text-3xl font-semibold tracking-tight">Sign in</h1>
      <p className="mt-2 leading-7 text-neutral-600">Use your college email. We will send you an 8-digit sign-in code. Your email is never shown to anyone.</p>
      {!sent ? (
        <form onSubmit={sendCode} className="mt-8 space-y-4">
          <input type="email" required value={email} onChange={e=>setEmail(e.target.value)}
            className="w-full rounded-xl border border-neutral-300 px-4 py-3 outline-none focus:border-neutral-900" />
          <button className="w-full rounded-full bg-neutral-900 py-3 text-white hover:bg-neutral-700">Send sign-in code</button>
        </form>
      ) : (
        <form onSubmit={verifyCode} className="mt-8 space-y-4">
          <input required inputMode="numeric" autoComplete="one-time-code" maxLength={8}
            value={code} onChange={e=>setCode(e.target.value.replace(/\D/g,""))}
            placeholder="8-digit code"
            className="w-full rounded-xl border border-neutral-300 px-4 py-3 text-center text-2xl tracking-[0.4em] outline-none focus:border-neutral-900" />
          <button className="w-full rounded-full bg-neutral-900 py-3 text-white hover:bg-neutral-700">Sign in</button>
          <button type="button" onClick={()=>{setSent(false);setCode("");setMsg("");}}
            className="w-full text-sm text-neutral-500 hover:text-neutral-900">Use a different email or resend</button>
        </form>
      )}
      {msg && <p className="mt-4 text-sm text-neutral-600">{msg}</p>}
    </div>
  );
}
