"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { isDemo } from "@/lib/demo";
import { createClient } from "@/lib/supabase/client";

// Just the name. No rename option: names cannot be changed.
export default function Profile() {
  const [msg, setMsg] = useState(
    isDemo ? "Demo mode: connect Supabase to see your real profile." : "",
  );
  const [signedIn, setSignedIn] = useState(false);
  const [savedName, setSavedName] = useState("");
  const [banned, setBanned] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (isDemo) return;
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) { setMsg("Sign in first."); return; }
      setSignedIn(true);
      const { data: rows } = await supabase.rpc("my_profile");
      const profile = Array.isArray(rows) ? rows[0] : rows;
      if (profile?.display_name) setSavedName(profile.display_name);
      if (profile?.is_banned) setBanned(true);
    });
  }, []);

  async function signOut() {
    await createClient().auth.signOut();
    router.push("/");
  }

  return (
    <div className="mx-auto max-w-md">
      <h1 className="text-3xl font-semibold tracking-tight">Your profile</h1>
      {savedName && (
        <p className="mt-4 text-xl font-medium text-neutral-900">{savedName}</p>
      )}
      {banned && (
        <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
          Your account is banned.
        </p>
      )}
      {msg && <p className="mt-4 text-sm text-neutral-600">{msg}</p>}
      {signedIn && (
        <button onClick={signOut} className="mt-8 text-sm text-neutral-500 hover:text-neutral-900">
          Sign out
        </button>
      )}
    </div>
  );
}
