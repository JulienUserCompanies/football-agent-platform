"use client";

import { useMemo, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Mode = "sign-in" | "sign-up";
type AccountType = "family" | "institutional" | "agent" | "player";

const ACCOUNT_TYPES: { value: AccountType; title: string; subtitle: string }[] = [
  {
    value: "institutional",
    title: "Institutional",
    subtitle: "Free. Club, academy, agency or compliance team — full roster access",
  },
  {
    value: "family",
    title: "Players and Family",
    subtitle: "Free, read-only — check an agent's licence status on a player's behalf",
  },
  {
    value: "player",
    title: "Player — get listed",
    subtitle:
      "18+ only. List yourself so agents and clubs can find you — free with a verified Transfermarkt profile, or $4.9/month",
  },
  {
    value: "agent",
    title: "Agent",
    subtitle: "Free. Post open positions and propose your own 18+ clients against other agents' requests",
  },
];

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();

  const [mode, setMode] = useState<Mode>("sign-up");
  const [step, setStep] = useState(0);
  const [accountType, setAccountType] = useState<AccountType>("institutional");
  const [orgName, setOrgName] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const needsOrgName = accountType === "institutional" || accountType === "agent";

  // The ordered list of steps for the current mode — account type and org
  // name are skipped entirely for sign-in, and org name is skipped for
  // account types that don't need it.
  const steps = useMemo(() => {
    if (mode === "sign-in") return ["email", "password"] as const;
    return [
      "accountType",
      ...(needsOrgName ? (["orgName"] as const) : []),
      "fullName",
      "email",
      "password",
      "review",
    ] as const;
  }, [mode, needsOrgName]);

  const current = steps[Math.min(step, steps.length - 1)];

  function switchMode(next: Mode) {
    setMode(next);
    setStep(0);
    setMessage(null);
  }

  function next() {
    setMessage(null);
    setStep((s) => Math.min(s + 1, steps.length - 1));
  }
  function back() {
    setMessage(null);
    setStep((s) => Math.max(s - 1, 0));
  }
  function onEnter(e: KeyboardEvent, canAdvance: boolean) {
    if (e.key === "Enter" && canAdvance) {
      e.preventDefault();
      next();
    }
  }

  async function handleSubmit() {
    setLoading(true);
    setMessage(null);

    if (mode === "sign-in") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      setLoading(false);
      if (error) return setMessage(error.message);
      router.push("/account");
      router.refresh();
      return;
    }

    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) {
      setLoading(false);
      return setMessage(error.message);
    }

    if (data.user) {
      const { error: profileError } = await supabase.from("profiles").insert({
        id: data.user.id,
        account_type: accountType,
        org_name: needsOrgName ? orgName : null,
      });
      if (profileError) {
        setLoading(false);
        return setMessage(profileError.message);
      }
    }

    setLoading(false);
    if (!data.session) {
      setMessage("Check your email to confirm your account before signing in.");
    } else {
      router.push(accountType === "player" ? "/players/join" : "/account");
      router.refresh();
    }
  }

  const selectedType = ACCOUNT_TYPES.find((t) => t.value === accountType);

  return (
    <div className="min-h-screen bg-bg">
      <div className="flex items-center justify-between gap-4 border-b border-line bg-white px-5 py-5.5 sm:px-8 lg:px-14">
        <Link href="/" className="flex items-center gap-2.5">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <rect width="24" height="24" rx="6" fill="var(--color-accent-dark)" />
          <text x="7.4" y="16.3" fontFamily="Inter, sans-serif" fontWeight="800" fontSize="10.5" fill="#fff" textAnchor="middle">T</text>
          <text x="16.4" y="16.3" fontFamily="Inter, sans-serif" fontWeight="800" fontSize="10.5" fill="var(--color-accent)" textAnchor="middle">F</text>
          </svg>
          <span className="font-display text-[17px] font-extrabold">
            Transfer<span className="text-accent-dark">Floor</span>
          </span>
        </Link>
        <button onClick={() => switchMode(mode === "sign-up" ? "sign-in" : "sign-up")} className="text-sm text-muted">
          {mode === "sign-up" ? (
            <>
              Already have an account? <span className="font-bold text-accent-dark">Sign in</span>
            </>
          ) : (
            <>
              Need an account? <span className="font-bold text-accent-dark">Sign up</span>
            </>
          )}
        </button>
      </div>

      <div className="flex justify-center px-6 py-14">
        <div className="w-full max-w-md">
          <div className="mb-7 text-center">
            <h1 className="mb-2 font-display text-2xl font-extrabold">
              {mode === "sign-up" ? "Create your account" : "Sign in"}
            </h1>
            <p className="text-sm text-muted">
              Institutional and agent accounts are free. Licence checks are
              free for everyone. Only player listings can involve a fee.
            </p>
          </div>

          <div className="rounded-2xl border border-line bg-white px-7 py-8">
            {/* progress */}
            <div className="mb-7 flex gap-1.5">
              {steps.map((s, i) => (
                <div key={s} className={`h-1 flex-1 rounded-full ${i <= step ? "bg-accent" : "bg-surface"}`} />
              ))}
            </div>

            {current === "accountType" && (
              <div>
                <div className="mb-4 text-[16px] font-extrabold text-ink">I&rsquo;m signing up as…</div>
                <div className="flex flex-col gap-2.5">
                  {ACCOUNT_TYPES.map((t) => (
                    <button
                      key={t.value}
                      type="button"
                      onClick={() => {
                        setAccountType(t.value);
                        next();
                      }}
                      className={`flex items-start gap-3 rounded-xl border-[1.5px] p-4 text-left ${
                        accountType === t.value ? "border-accent bg-accent-tint" : "border-line hover:border-accent"
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-4.5 w-4.5 flex-shrink-0 items-center justify-center rounded-full border-2 ${
                          accountType === t.value ? "border-accent" : "border-line"
                        }`}
                      >
                        {accountType === t.value && <span className="h-2 w-2 rounded-full bg-accent" />}
                      </span>
                      <span>
                        <span className="mb-0.5 block text-sm font-bold">{t.title}</span>
                        <span className="block text-[12.5px] text-muted">{t.subtitle}</span>
                      </span>
                    </button>
                  ))}
                </div>
                <div className="mt-4 flex gap-1.5 rounded-[9px] bg-accent-tint px-3 py-2.5 text-xs leading-relaxed text-accent-dark">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" className="mt-0.5 flex-shrink-0">
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 8h.01M11 11h1v6h1" />
                  </svg>
                  <span>
                    If you&rsquo;re signing up on behalf of a player under 18,
                    this account must be held by a parent or guardian — not
                    the player.
                  </span>
                </div>
              </div>
            )}

            {current === "orgName" && (
              <div>
                <div className="mb-4 text-[16px] font-extrabold text-ink">
                  {accountType === "agent" ? "What's your agency called?" : "What's your organisation called?"}
                </div>
                <input
                  autoFocus
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                  onKeyDown={(e) => onEnter(e, orgName.trim().length > 0)}
                  placeholder={accountType === "agent" ? "e.g. 16NinetyTwo Sports Management" : "e.g. Riverside FC Academy"}
                  className="w-full rounded-xl border border-line px-4 py-3 text-[14px] outline-none focus:border-accent"
                />
                {accountType === "agent" && (
                  <p className="mt-2 text-[12px] text-muted">
                    Enter it exactly as it appears on your client roster —
                    it&rsquo;s how we match which players are yours to propose.
                  </p>
                )}
                <StepNav onBack={back} onNext={next} nextDisabled={orgName.trim().length === 0} />
              </div>
            )}

            {current === "fullName" && (
              <div>
                <div className="mb-4 text-[16px] font-extrabold text-ink">What&rsquo;s your name?</div>
                <input
                  autoFocus
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  onKeyDown={(e) => onEnter(e, fullName.trim().length > 0)}
                  placeholder="Your full name"
                  className="w-full rounded-xl border border-line px-4 py-3 text-[14px] outline-none focus:border-accent"
                />
                <StepNav onBack={back} onNext={next} nextDisabled={fullName.trim().length === 0} />
              </div>
            )}

            {current === "email" && (
              <div>
                <div className="mb-4 text-[16px] font-extrabold text-ink">What&rsquo;s your email?</div>
                <input
                  autoFocus
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyDown={(e) => onEnter(e, /\S+@\S+\.\S+/.test(email))}
                  placeholder="you@organisation.com"
                  className="w-full rounded-xl border border-line px-4 py-3 text-[14px] outline-none focus:border-accent"
                />
                {mode === "sign-in" ? (
                  <div className="mt-5 flex justify-end">
                    <button
                      type="button"
                      onClick={next}
                      disabled={!/\S+@\S+\.\S+/.test(email)}
                      className="rounded-full bg-accent px-5 py-2.5 text-[13.5px] font-bold text-ink disabled:opacity-40"
                    >
                      Continue →
                    </button>
                  </div>
                ) : (
                  <StepNav onBack={back} onNext={next} nextDisabled={!/\S+@\S+\.\S+/.test(email)} />
                )}
              </div>
            )}

            {current === "password" && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (mode === "sign-in") handleSubmit();
                  else next();
                }}
              >
                <div className="mb-4 text-[16px] font-extrabold text-ink">
                  {mode === "sign-in" ? "And your password" : "Choose a password"}
                </div>
                <input
                  autoFocus
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full rounded-xl border border-line px-4 py-3 text-[14px] outline-none focus:border-accent"
                />
                {message && <p className="mt-3 text-[13px] text-red-600">{message}</p>}
                <div className="mt-5 flex items-center justify-between">
                  <button type="button" onClick={back} className="text-[13px] font-semibold text-muted hover:text-ink">
                    ← Back
                  </button>
                  {mode === "sign-in" ? (
                    <button
                      type="submit"
                      disabled={loading || password.length < 6}
                      className="rounded-full bg-accent px-5 py-2.5 text-[13.5px] font-bold text-ink disabled:opacity-50"
                    >
                      {loading ? "…" : "Sign in"}
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={password.length < 6}
                      className="rounded-full bg-accent px-5 py-2.5 text-[13.5px] font-bold text-ink disabled:opacity-40"
                    >
                      Review →
                    </button>
                  )}
                </div>
              </form>
            )}

            {current === "review" && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSubmit();
                }}
              >
                <div className="mb-4 text-[16px] font-extrabold text-ink">Review and create</div>
                <div className="flex flex-col gap-2.5 rounded-xl bg-surface px-4 py-3.5 text-[13.5px]">
                  <Row label="Account type" value={selectedType?.title ?? accountType} />
                  {needsOrgName && <Row label={accountType === "agent" ? "Agency" : "Organisation"} value={orgName} />}
                  <Row label="Name" value={fullName} />
                  <Row label="Email" value={email} />
                </div>
                {message && <p className="mt-3 text-[13px] text-red-600">{message}</p>}
                <div className="mt-5 flex items-center justify-between">
                  <button type="button" onClick={back} className="text-[13px] font-semibold text-muted hover:text-ink">
                    ← Back
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="rounded-full bg-accent px-5 py-2.5 text-[13.5px] font-bold text-ink disabled:opacity-50"
                  >
                    {loading ? "…" : "Create account"}
                  </button>
                </div>
              </form>
            )}
          </div>

          <p className="mt-4.5 text-center text-[12.5px] leading-relaxed text-muted">
            Agency rosters stay gated to institutional accounts — the only
            browsable players are 18+ players who listed themselves.
            TransferFloor never lists anyone under 18 or facilitates contact
            with a minor. Open positions are agent-to-agent only and never
            reveal a club&rsquo;s identity.
          </p>
        </div>
      </div>
    </div>
  );
}

function StepNav({
  onBack,
  onNext,
  nextDisabled,
}: {
  onBack: () => void;
  onNext: () => void;
  nextDisabled: boolean;
}) {
  return (
    <div className="mt-5 flex items-center justify-between">
      <button type="button" onClick={onBack} className="text-[13px] font-semibold text-muted hover:text-ink">
        ← Back
      </button>
      <button
        type="button"
        onClick={onNext}
        disabled={nextDisabled}
        className="rounded-full bg-accent px-5 py-2.5 text-[13.5px] font-bold text-ink disabled:opacity-40"
      >
        Continue →
      </button>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[11px] font-bold uppercase tracking-wide text-muted">{label}</div>
      <div className="text-ink">{value}</div>
    </div>
  );
}
