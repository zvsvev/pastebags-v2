"use client";

import { useState, useEffect } from "react";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { PublicKey } from "@solana/web3.js";
import { Copy, Clock, Award, Loader2 } from "lucide-react";
import { shortenAddress } from "@/lib/solana";

const TASKS = [
  { id: "like_rt_announcement", type: "claim", title: "Like & RT Announcement", points: 1000, desc: "Like and retweet the official PasteBags WIN TOGETHER announcement.", frequency: "Once" },
  { id: "follow_pastebags", type: "claim", title: "Follow @PasteBags", points: 500, desc: "Follow the official PasteBags account on X.", frequency: "Once" },
  { id: "follow_cpcxrypto", type: "claim", title: "Follow @cpcxrypto", points: 500, desc: "Follow @cpcxrypto on X.", frequency: "Once" },
  { id: "quote_rt_latest", type: "submit", title: "Like & Quote RT Latest Post", points: 1000, desc: "Like and quote RT the latest daily post from @PasteBags.", frequency: "Daily" },
  { id: "creative_post", type: "submit", title: "Creative X Post", points: "1K-2K", desc: "Create a creative post including $PASTE and @PasteBags. 1K points normal, 2K points if you have X Premium (Blue Check).", frequency: "Daily" },
  { id: "create_paste", type: "submit", title: "Create Paste & Share", points: 1000, desc: "Create a paste on pastebags.com and share the link on X.", frequency: "Daily" },
  { id: "provide_feedback", type: "submit", title: "Provide Honest Feedback", points: 1000, desc: "Experience PasteBags and tell us what you think! We welcome all honest feedback—both the good and the bad—to help us improve. (Min. 100 chars)", frequency: "Once" }
];

export default function WinTogetherPage() {
  const { connection } = useConnection();
  const { publicKey } = useWallet();
  const [activeTab, setActiveTab] = useState<"leaderboard" | "tasks" | "completed">("leaderboard");
  
  // State
  const [registered, setRegistered] = useState(false);
  const [xUsername, setXUsername] = useState("");
  const [refCodeInput, setRefCodeInput] = useState("");
  const [myReferralCode, setMyReferralCode] = useState("");
  const [loadingReg, setLoadingReg] = useState(false);
  
  const [leaderboard, setLeaderboard] = useState<(Record<string, unknown> & { rank: number, wallet: string, xUsername: string, points: number })[]>([]);
  const [myRank, setMyRank] = useState<(Record<string, unknown> & { rank: number, wallet: string, xUsername: string, points: number }) | null>(null);
  const [totalParticipants, setTotalParticipants] = useState(0);
  
  const [submittingTask, setSubmittingTask] = useState<string | null>(null);
  const [taskLinks, setTaskLinks] = useState<Record<string, string>>({});
  
  const [completedTasks, setCompletedTasks] = useState<{type: string, completedAt: string, status?: string}[]>([]);
  const [pointsHistory, setPointsHistory] = useState<{taskType: string, points: number, createdAt: string}[]>([]);
  const [timeLeft, setTimeLeft] = useState("");
  const [pasteBalance, setPasteBalance] = useState<number | null>(null);

  const isAdmin = publicKey?.toString() === process.env.NEXT_PUBLIC_ADMIN_WALLET;

  useEffect(() => {
    if (typeof window !== "undefined") {
      const ref = new URLSearchParams(window.location.search).get("ref");
      if (ref) setRefCodeInput(ref);
    }
  }, []);


  useEffect(() => {
    // 23:59 UTC Countdown
    const timer = setInterval(() => {
        const now = new Date();
        const tomorrow = new Date(now);
        tomorrow.setUTCHours(23, 59, 0, 0);
        if (now.getUTCHours() === 23 && now.getUTCMinutes() === 59) {
            tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
        }
        
        const diff = tomorrow.getTime() - now.getTime();
        const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
        const mins = Math.floor((diff / 1000 / 60) % 60);
        const secs = Math.floor((diff / 1000) % 60);
        
        setTimeLeft(`${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
      fetchLeaderboard();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [publicKey]);

  useEffect(() => {
      if (!publicKey) return;
      const getBalance = async () => {
          try {
              const PASTE_MINT = new PublicKey(process.env.NEXT_PUBLIC_PASTE_MINT || "G1B77Bq3sV85kS241T2CMeiFfveV8P3GgN2t2y8ypump");
              const tokenAccounts = await connection.getParsedTokenAccountsByOwner(publicKey, { mint: PASTE_MINT });
              if (tokenAccounts.value.length > 0) {
                  const amount = tokenAccounts.value[0].account.data.parsed.info.tokenAmount.uiAmountString;
                  setPasteBalance(Number(amount));
              } else {
                  setPasteBalance(0);
              }
          } catch (e) {
              console.error("Balance fetch error:", e);
          }
      };
      getBalance();
  }, [publicKey, connection]);

  const fetchLeaderboard = async () => {
      let url = "/api/event/leaderboard";
      if (publicKey) url += `?wallet=${publicKey.toString()}`;
      
      try {
          const res = await fetch(url);
          const data = await res.json();
          setLeaderboard(data.top10 || []);
          setMyRank(data.userPosition);
          setTotalParticipants(data.totalParticipants);
          
          if (data.userPosition) {
              setRegistered(true);
              setXUsername(data.userPosition.xUsername || "");
              if (data.userPosition.referralCode) setMyReferralCode(data.userPosition.referralCode);
          }
          if (data.completedTasks) {
              setCompletedTasks(data.completedTasks);
          }
          if (data.userPointsHistory) {
              setPointsHistory(data.userPointsHistory);
          }
      } catch {}
  };

  const handleRegister = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!publicKey) return alert("Connect wallet first!");
      if (!xUsername.trim()) return alert("X Username is required");
      
      setLoadingReg(true);
      try {
          const res = await fetch("/api/event/register", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                  wallet: publicKey.toString(),
                  xUsername: xUsername.trim(),
                  referralCode: refCodeInput.trim() || undefined
              })
          });
          const data = await res.json();
          if (res.ok) {
              setRegistered(true);
              setMyReferralCode(data.referral_code);
              fetchLeaderboard();
          } else {
              alert(data.error);
          }
      } catch {
          alert("Registration failed");
      }
      setLoadingReg(false);
  };

  const handleTaskAction = async (task: typeof TASKS[0]) => {
      if (!registered || !publicKey) return alert("Please register for the event first!");
      
      setSubmittingTask(task.id);
      try {
          const isSubmit = task.type === "submit";
          const link = taskLinks[task.id];
          
          if (isSubmit && (!link || !link.includes("x.com") && !link.includes("twitter.com"))) {
              alert("Please provide a valid X post link");
              setSubmittingTask(null);
              return;
          }

          const endpoint = isSubmit ? "/api/event/submit-task" : "/api/event/claim-task";
          const body = isSubmit 
            ? { wallet: publicKey.toString(), taskType: task.id, proofLink: link }
            : { wallet: publicKey.toString(), taskType: task.id };

          const res = await fetch(endpoint, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(body)
          });
          const data = await res.json();
          
          if (res.ok) {
              alert("Task submitted successfully! Pending review.");
              if (isSubmit) setTaskLinks(prev => ({ ...prev, [task.id]: "" }));
              fetchLeaderboard(); // refresh completion state
          } else {
              alert(data.error || "Failed to submit task");
          }
      } catch {
          alert("An error occurred");
      }
      setSubmittingTask(null);
  };

  return (
    <div className="win-layout" style={{ maxWidth: 1000, margin: "0 auto", padding: "60px 24px 80px" }}>
      {/* Hero */}
      <div style={{ textAlign: "center", marginBottom: 64 }}>
        <h1 style={{ fontSize: "clamp(2.5rem, 6vw, 4.5rem)", fontWeight: 900, fontFamily: "Nunito, sans-serif", letterSpacing: "-0.04em", lineHeight: 1.1, marginBottom: 16 }}>
          WIN <span style={{ color: "var(--accent)" }}>TOGETHER</span>
        </h1>
        <p style={{ fontSize: 18, color: "var(--text-secondary)", fontWeight: 600, maxWidth: 600, margin: "0 auto 24px" }}>
          Earn points by holding $PASTE, surviving the daily snapshot, and completing social tasks. The top 10 and 10 random participants share 50% of the hackathon prize!
        </p>

        {/* Snapshot Timer */}
        <div style={{ display: "inline-flex", alignItems: "center", gap: 12, background: "var(--bg-elevated)", padding: "12px 24px", borderRadius: 100, border: "1px solid var(--border-subtle)" }}>
            <Clock size={20} color="var(--accent)" />
            <span style={{ fontSize: 16, fontWeight: 700, color: "var(--text-primary)" }}>
                Next Holder Snapshot: <span style={{ fontFamily: "monospace", fontSize: 18, marginLeft: 8 }}>{timeLeft}</span>
            </span>
        </div>
      </div>



      {/* Main Content Tabs */}
      <div style={{ display: "flex", gap: 8, marginBottom: 32, borderBottom: "1px solid var(--border-subtle)", paddingBottom: 16 }}>
          <button 
            onClick={() => setActiveTab("leaderboard")}
            className={activeTab === "leaderboard" ? "btn-primary" : "btn-ghost"}
            style={{ padding: "0 24px", height: 40, borderRadius: 100 }}
          >
            Leaderboard
          </button>
          <button 
            onClick={() => setActiveTab("tasks")}
            className={activeTab === "tasks" ? "btn-primary" : "btn-ghost"}
            style={{ padding: "0 24px", height: 40, borderRadius: 100 }}
          >
            Earn Points
          </button>
          <button 
            onClick={() => setActiveTab("completed")}
            className={activeTab === "completed" ? "btn-primary" : "btn-ghost"}
            style={{ padding: "0 24px", height: 40, borderRadius: 100 }}
          >
            Completed
          </button>
          
          {isAdmin && (
            <a href="/admin" className="btn-ghost" style={{ marginLeft: "auto", padding: "0 24px", height: 40, borderRadius: 100, display: "flex", alignItems: "center" }}>
                Admin Panel
            </a>
          )}
      </div>

      {activeTab === "leaderboard" && (
        <>
          <div className="card" style={{ padding: 32 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
                  <h2 style={{ fontSize: 24, fontWeight: 800 }}>Top Hunters</h2>
                  <div style={{ fontSize: 14, fontWeight: 600, color: "var(--text-muted)" }}>{totalParticipants} Total Participants</div>
              </div>

              {leaderboard.length === 0 ? (
                  <div style={{ padding: 48, textAlign: "center", color: "var(--text-muted)", fontWeight: 600 }}>No participants yet. Be the first!</div>
              ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                      {leaderboard.map((user) => (
                          <div key={user.wallet} style={{ 
                              display: "flex", alignItems: "center", padding: "16px 20px", 
                              background: user.wallet === publicKey?.toString() ? "var(--accent-muted)" : "var(--bg-primary)",
                              borderRadius: 12, border: user.wallet === publicKey?.toString() ? "1px solid var(--accent)" : "1px solid var(--border-subtle)"
                          }}>
                              <div style={{ width: 40, fontSize: 18, fontWeight: 900, color: user.rank <= 3 ? "var(--accent)" : "var(--text-muted)" }}>#{user.rank}</div>
                              <div style={{ flex: 1 }}>
                                  <div style={{ fontWeight: 700, fontSize: 16 }}>@{user.xUsername}</div>
                                  <div style={{ fontSize: 13, color: "var(--text-muted)", fontFamily: "monospace" }}>{shortenAddress(user.wallet)}</div>
                              </div>
                              <div style={{ fontSize: 20, fontWeight: 800, color: "var(--text-primary)" }}>
                                  {user.points.toLocaleString()} <span style={{ fontSize: 14, color: "var(--text-muted)", fontWeight: 600 }}>pts</span>
                              </div>
                          </div>
                      ))}

                      {myRank && myRank.rank > 10 && (
                          <>
                              <div style={{ textAlign: "center", color: "var(--text-muted)", margin: "8px 0" }}>•••</div>
                              <div style={{ 
                                  display: "flex", alignItems: "center", padding: "16px 20px", 
                                  background: "var(--accent-muted)",
                                  borderRadius: 12, border: "1px solid var(--accent)"
                              }}>
                                  <div style={{ width: 40, fontSize: 18, fontWeight: 900, color: "var(--text-muted)" }}>#{myRank.rank}</div>
                                  <div style={{ flex: 1 }}>
                                      <div style={{ fontWeight: 700, fontSize: 16 }}>@{myRank.xUsername} (You)</div>
                                      <div style={{ fontSize: 13, color: "var(--text-muted)", fontFamily: "monospace" }}>{shortenAddress(myRank.wallet)}</div>
                                  </div>
                                  <div style={{ fontSize: 20, fontWeight: 800, color: "var(--text-primary)" }}>
                                      {myRank.points.toLocaleString()} <span style={{ fontSize: 14, color: "var(--text-muted)", fontWeight: 600 }}>pts</span>
                                  </div>
                              </div>
                          </>
                      )}
                  </div>
              )}
          </div>
          
          {/* Moved Prize Distribution */}
          <div style={{ marginTop: 64 }}>
              <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 24, textAlign: "center" }}>Prize Distribution</h2>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 16 }}>
                  {[
                      { label: "1st Place", value: "15%" },
                      { label: "2nd Place", value: "7%" },
                      { label: "3rd Place", value: "4%" },
                      { label: "4th - 10th", value: "2% each" },
                      { label: "10 Random", value: "1% each" }
                  ].map(p => (
                      <div key={p.label} className="card" style={{ padding: 20, textAlign: "center", background: p.label === "1st Place" ? "var(--accent-muted)" : "var(--bg-elevated)" }}>
                          <div style={{ fontSize: 13, fontWeight: 700, color: "var(--text-muted)", marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.05em" }}>{p.label}</div>
                          <div style={{ fontSize: 24, fontWeight: 900, color: p.label.includes("1st") ? "var(--accent)" : "var(--text-primary)" }}>{p.value}</div>
                      </div>
                  ))}
              </div>
          </div>
        </>
      )}

      {activeTab === "tasks" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 32 }}>
              
              {!publicKey ? (
                   <div className="card" style={{ padding: 48, textAlign: "center" }}>
                      <Award size={48} color="var(--accent)" style={{ margin: "0 auto 24px" }} />
                      <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 16 }}>Connect Wallet to Participate</h2>
                      <p style={{ color: "var(--text-secondary)", marginBottom: 32 }}>You must connect a Solana wallet to register for the hackathon event.</p>
                      {/* Note: In a real implementation we'd use WalletMultiButton here, but we rely on Navbar for now */}
                      <p style={{ fontWeight: 700, color: "var(--text-primary)" }}>Use the &quot;Connect Wallet&quot; button in the top right.</p>
                   </div>
              ) : !registered ? (
                  <div className="card" style={{ padding: 40, maxWidth: 600, margin: "0 auto" }}>
                      <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 8 }}>Register for WIN TOGETHER</h2>
                      <p style={{ color: "var(--text-secondary)", marginBottom: 32 }}>Bind your X account to start earning points. No permissions needed.</p>
                      
                      <form onSubmit={handleRegister} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                          <div>
                              <label style={{ display: "block", fontSize: 14, fontWeight: 700, marginBottom: 8 }}>X Username (without @)</label>
                              <input 
                                  type="text" 
                                  placeholder="pastebags" 
                                  value={xUsername} 
                                  onChange={e => setXUsername(e.target.value)}
                                  className="input" 
                                  style={{ width: "100%", padding: "12px 16px" }} 
                                  required 
                              />
                          </div>
                          <div>
                              <label style={{ display: "block", fontSize: 14, fontWeight: 700, marginBottom: 8 }}>Referral Code (Optional)</label>
                              <input 
                                  type="text" 
                                  placeholder="ABCDEF" 
                                  value={refCodeInput} 
                                  onChange={e => setRefCodeInput(e.target.value)}
                                  className="input" 
                                  style={{ width: "100%", padding: "12px 16px" }} 
                              />
                          </div>
                          <button type="submit" disabled={loadingReg} className="btn-primary" style={{ height: 48, fontSize: 16, marginTop: 12 }}>
                              {loadingReg ? <Loader2 size={20} className="animate-spin" /> : "Complete Registration"}
                          </button>
                      </form>
                  </div>
              ) : (
                  <>
                      {/* Snapshot Task Helper */}
                      <div className="card" style={{ padding: 32, background: "linear-gradient(to right, var(--bg-elevated), var(--accent-muted))" }}>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 24 }}>
                              <div>
                                  <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
                                      <h3 style={{ fontSize: 20, fontWeight: 800 }}>Hold $PASTE</h3>
                                      <span style={{ fontSize: 12, fontWeight: 700, background: "var(--accent)", color: "white", padding: "4px 8px", borderRadius: 100 }}>DAILY AUTO</span>
                                  </div>
                                  <p style={{ color: "var(--text-secondary)", maxWidth: 500, lineHeight: 1.6, marginBottom: 16 }}>
                                      You earn 1,000 pts for every 1M $PASTE you hold at the 23:59 UTC daily snapshot. Multipliers apply (e.g. 2M $PASTE = 2,000 pts).
                                  </p>
                                  {pasteBalance !== null && (
                                      <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "var(--bg-primary)", padding: "8px 16px", borderRadius: 8, border: "1px solid var(--border-subtle)" }}>
                                          <span style={{ fontSize: 13, fontWeight: 700, color: "var(--text-muted)" }}>Your Balance:</span>
                                          <span style={{ fontSize: 16, fontWeight: 900, color: "var(--text-primary)" }}>{pasteBalance.toLocaleString(undefined, { maximumFractionDigits: 0 })} <span style={{ color: "var(--accent)" }}>$PASTE</span></span>
                                          <span style={{ fontSize: 13, fontWeight: 600, color: "var(--text-secondary)", marginLeft: 8 }}>(est. +{Math.floor(pasteBalance / 1000000) * 1000} pts today)</span>
                                      </div>
                                  )}
                              </div>
                              <div style={{ textAlign: "right" }}>
                                  <div style={{ fontSize: 14, fontWeight: 600, color: "var(--text-muted)", marginBottom: 4 }}>Time until next snapshot</div>
                                  <div style={{ fontSize: 24, fontWeight: 800, fontFamily: "monospace" }}>{timeLeft}</div>
                              </div>
                          </div>
                      </div>

                      {/* Referral Banner */}
                      <div className="card" style={{ padding: 32, border: "1px dashed var(--border-subtle)" }}>
                          <h3 style={{ fontSize: 20, fontWeight: 800, marginBottom: 12 }}>Invite Friends</h3>
                          <p style={{ color: "var(--text-secondary)", marginBottom: 24 }}>
                              Share your referral code. Get 1,000 pts when they complete a task, and a 2,000 pt bonus if they hold $PASTE!
                          </p>
                          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                              <div style={{ background: "var(--bg-primary)", padding: "12px 24px", borderRadius: 8, fontSize: 24, fontWeight: 900, letterSpacing: "0.1em" }}>
                                  {myReferralCode || "ABCDEF"}
                              </div>
                              <button onClick={() => {
                                  navigator.clipboard.writeText(`Join the PasteBags Win Together Event! Use my code: (${myReferralCode || "ABCDEF"}) https://win.pastebags.com`);
                                  alert("Copied invite text!");
                              }} className="btn-ghost" style={{ padding: "0 20px", height: 48, borderRadius: 8, display: "flex", gap: 8, alignItems: "center" }}>
                                  <Copy size={18} /> Copy Invite
                              </button>
                              <a href={`https://x.com/intent/tweet?text=${encodeURIComponent(`Join the PasteBags Win Together Event! Use my code: (${myReferralCode || "ABCDEF"})\n\nhttps://win.pastebags.com/?ref=${myReferralCode || "ABCDEF"}`)}`} target="_blank" rel="noopener noreferrer" className="btn-primary" style={{ padding: "0 20px", height: 48, borderRadius: 8, display: "flex", gap: 8, alignItems: "center" }}>
                                  Share on X
                              </a>
                          </div>
                      </div>

                      {/* Manual Tasks List */}
                      <div>
                          <h3 style={{ fontSize: 20, fontWeight: 800, marginTop: 16, marginBottom: 8 }}>Tasks</h3>
                          <div style={{ fontSize: 13, fontWeight: 600, color: "var(--accent)", background: "var(--accent-muted)", padding: "8px 16px", borderRadius: 8, marginBottom: 24, display: "inline-block" }}>
                              All manual submissions are reviewed and points are awarded within 24 hours.
                          </div>
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 24 }}>
                          {TASKS.map(task => {
                              const today = new Date().toISOString().split("T")[0];
                              const sub = completedTasks.find(c => c.type === task.id);
                              const isCompleted = sub && (task.frequency === "Once" || sub.completedAt.startsWith(today));

                              if (task.frequency === "Once" && isCompleted) return null;

                              return (
                                  <div key={task.id} className="card" style={{ padding: 24, display: "flex", flexDirection: "column" }}>
                                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
                                          <h4 style={{ fontSize: 18, fontWeight: 800, paddingRight: 16 }}>{task.title}</h4>
                                          <span style={{ fontSize: 13, fontWeight: 700, color: "var(--accent)", background: "var(--accent-muted)", padding: "4px 8px", borderRadius: 100, whiteSpace: "nowrap" }}>
                                              +{task.points} pts
                                          </span>
                                      </div>
                                      
                                      <p style={{ fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.6, marginBottom: 24, flex: 1 }}>
                                          {task.desc}
                                      </p>

                                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, marginTop: "auto" }}>
                                          <span style={{ fontSize: 13, fontWeight: 700, color: "var(--text-muted)", background: "var(--bg-primary)", padding: "4px 8px", borderRadius: 4 }}>
                                              {task.frequency}
                                          </span>

                                          {isCompleted ? (
                                              <div style={{ fontSize: 13, fontWeight: 700, color: "var(--text-muted)", background: "var(--bg-primary)", padding: "8px 12px", borderRadius: 8 }}>
                                                  Resets in <span style={{ fontFamily: "monospace", color: "var(--text-primary)" }}>{timeLeft}</span>
                                              </div>
                                          ) : task.type === "claim" ? (
                                              <button 
                                                  onClick={() => handleTaskAction(task)}
                                                  disabled={submittingTask === task.id}
                                                  className="btn-primary" 
                                                  style={{ height: 36, padding: "0 16px", fontSize: 14 }}
                                              >
                                                  {submittingTask === task.id ? <Loader2 size={16} className="animate-spin" /> : "I've done this"}
                                              </button>
                                          ) : task.id === "provide_feedback" ? (
                                              <div style={{ display: "flex", flexDirection: "column", gap: 12, flex: 1, marginTop: 8 }}>
                                                  <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text-secondary)" }}>Write your feedback below (min. 100 chars):</div>
                                                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                                                      <textarea 
                                                          placeholder="I tried PasteBags and here are my thoughts..."
                                                          value={taskLinks[task.id] || ""}
                                                          onChange={e => setTaskLinks(prev => ({ ...prev, [task.id]: e.target.value }))}
                                                          className="input"
                                                          style={{ flex: 1, padding: "12px", fontSize: 13, minHeight: 80, resize: "vertical", fontFamily: "inherit" }}
                                                      />
                                                      <button 
                                                          onClick={() => handleTaskAction(task)}
                                                          disabled={submittingTask === task.id || (taskLinks[task.id] || "").length < 100}
                                                          className="btn-primary"
                                                          style={{ height: 38, width: "100%" }}
                                                      >
                                                          {submittingTask === task.id ? <Loader2 size={16} className="animate-spin" /> : "Submit Feedback"}
                                                      </button>
                                                  </div>
                                              </div>
                                          ) : (
                                              <div style={{ display: "flex", flexDirection: "column", gap: 12, flex: 1, marginTop: 8 }}>
                                                  <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text-secondary)" }}>Submit your X post link below to claim points:</div>
                                                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                                      <input 
                                                          type="text" 
                                                          placeholder="https://x.com/..."
                                                          value={taskLinks[task.id] || ""}
                                                          onChange={e => setTaskLinks(prev => ({ ...prev, [task.id]: e.target.value }))}
                                                          className="input"
                                                          style={{ flex: 1, padding: "8px 12px", fontSize: 13, height: 38 }}
                                                      />
                                                      <button 
                                                          onClick={() => handleTaskAction(task)}
                                                          disabled={submittingTask === task.id || !taskLinks[task.id]}
                                                          className="btn-primary"
                                                          style={{ padding: "0 16px", height: 38 }}
                                                      >
                                                          {submittingTask === task.id ? <Loader2 size={16} className="animate-spin" /> : "Submit"}
                                                      </button>
                                                  </div>
                                              </div>
                                          )}
                                      </div>
                                  </div>
                              );
                          })}
                      </div>
                  </>
              )}
          </div>
      )}

      {activeTab === "completed" && (
          <div className="card" style={{ padding: 32 }}>
              <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 24 }}>Your Earning History</h2>
              
              {!publicKey || !registered ? (
                  <div style={{ padding: 48, textAlign: "center", color: "var(--text-muted)", fontWeight: 600 }}>
                      Register and complete tasks to start earning!
                  </div>
              ) : pointsHistory.length === 0 ? (
                  <div style={{ padding: 48, textAlign: "center", color: "var(--text-muted)", fontWeight: 600 }}>
                      No points awarded yet. Check back after your submissions are reviewed!
                  </div>
              ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                      {pointsHistory.map((pt, i) => {
                          const taskMeta = TASKS.find(t => t.id === pt.taskType) || { title: pt.taskType };
                          let niceTitle = taskMeta.title;
                          if (pt.taskType === "daily_hold_snapshot") niceTitle = "Daily $PASTE Holder Snapshot";
                          if (pt.taskType === "referral_bonus") niceTitle = "Referral Bonus";

                          return (
                              <div key={i} style={{ 
                                  display: "flex", justifyContent: "space-between", alignItems: "center", 
                                  padding: "16px 20px", background: "var(--bg-primary)",
                                  borderRadius: 12, border: "1px solid var(--border-subtle)"
                              }}>
                                  <div>
                                      <div style={{ fontWeight: 700, fontSize: 16 }}>{niceTitle}</div>
                                      <div style={{ fontSize: 13, color: "var(--text-muted)" }}>
                                          {new Date(pt.createdAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
                                      </div>
                                  </div>
                                  <div style={{ fontSize: 18, fontWeight: 800, color: "var(--accent)" }}>
                                      +{pt.points.toLocaleString()} pts
                                  </div>
                              </div>
                          );
                      })}
                  </div>
              )}
          </div>
      )}

      {/* Footer T&C Link */}
      <div style={{ textAlign: "center", marginTop: 64, paddingTop: 32, borderTop: "1px dashed var(--border-subtle)" }}>
          <a href="https://win.pastebags.com/tnc" style={{ fontSize: 14, fontWeight: 600, color: "var(--text-muted)", textDecoration: "none" }} className="paste-card-hover">
              Read the Event Terms and Conditions
          </a>
      </div>
    </div>
  );
}
