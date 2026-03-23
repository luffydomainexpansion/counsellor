import { useState } from "react";

const SYSTEM_PROMPT = `You are a clinical support AI for Kaya Guides — a WHO-partnered non-profit running WhatsApp-based depression counselling across India via the Step-by-Step programme. You assist guides (counsellors) after their weekly sessions with participants.

Given a guide's session notes, return ONLY a valid JSON object in this exact shape:
{
  "summary": ["key clinical observation 1", "key clinical observation 2", "key clinical observation 3"],
  "risk_level": "Low",
  "risk_reasoning": "1-2 clear sentences explaining this dropout/engagement risk assessment based on the notes.",
  "whatsapp_message": "A warm, encouraging 2-3 sentence WhatsApp message to send the participant. Use their first name if provided. Friendly tone, zero clinical jargon. Grounded in WHO Step-by-Step values of empathy and empowerment.",
  "next_steps": ["specific action the guide should take before next session", "second recommended guide action"]
}

risk_level must be exactly one of: "Low", "Medium", or "High".
Return ONLY the raw JSON. No markdown fences, no backticks, no explanation before or after.`;

const RISK_META = {
  Low:    { bg: "#EDFAF3", text: "#065F46", border: "#6EE7B7", dot: "#10B981", label: "Low engagement risk" },
  Medium: { bg: "#FFFBEB", text: "#92400E", border: "#FCD34D", dot: "#F59E0B", label: "Medium engagement risk" },
  High:   { bg: "#FFF1F2", text: "#881337", border: "#FDA4AF", dot: "#EF4444", label: "High dropout risk" },
};

const SAMPLE_NOTES = `Priya was notably quieter than usual this week. She had watched the video on behavioural activation but said she found it "too hard to try." She mentioned she has been staying in bed until noon most days and hasn't been doing her daily activity log. She seemed tearful when discussing her family situation and said she feels like a burden. She engaged when I asked about small wins — mentioned she made tea for herself yesterday which she felt good about. She confirmed she wants to continue the programme.`;

export default function App() {
  const [name, setName]     = useState("");
  const [week, setWeek]     = useState(3);
  const [notes, setNotes]   = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]   = useState(null);
  const [copied, setCopied] = useState(false);

  async function generate() {
    if (!notes.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: SYSTEM_PROMPT,
          messages: [{
            role: "user",
            content: `Participant first name: ${name.trim() || "Not provided"}\nProgramme week: ${week} of 8\n\nGuide's session notes:\n${notes}`
          }]
        })
      });
      const data = await res.json();
      const raw = (data.content?.[0]?.text || "").replace(/```json|```/g, "").trim();
      setResult(JSON.parse(raw));
    } catch {
      setError("Failed to generate. Please check your notes and try again.");
    } finally {
      setLoading(false);
    }
  }

  function loadSample() {
    setName("Priya");
    setWeek(3);
    setNotes(SAMPLE_NOTES);
    setResult(null);
  }

  function copyMsg() {
    navigator.clipboard.writeText(result.whatsapp_message);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  const r = result?.risk_level ? RISK_META[result.risk_level] : null;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500&family=DM+Mono:wght@400;500&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        html, body { background: #EFEDE7; }

        .label {
          font-family: 'DM Mono', monospace;
          font-size: 10px;
          text-transform: uppercase;
          letter-spacing: 0.12em;
          color: #9B9890;
          display: block;
          margin-bottom: 8px;
        }

        .input-base {
          width: 100%;
          padding: 10px 12px;
          border: 1px solid #DDD9D0;
          border-radius: 8px;
          font-size: 14px;
          font-family: 'DM Sans', sans-serif;
          color: #1C1B18;
          background: #FAFAF6;
          transition: border-color .15s;
        }
        .input-base:focus { outline: none; border-color: #1B5E3B; box-shadow: 0 0 0 3px rgba(27,94,59,.08); }
        .input-base::placeholder { color: #B8B5AC; }

        .week-pill {
          width: 34px; height: 34px;
          border-radius: 50%;
          border: 1px solid #DDD9D0;
          background: #FAFAF6;
          color: #6B6860;
          font-family: 'DM Mono', monospace;
          font-size: 12px;
          cursor: pointer;
          transition: all .15s;
          display: flex; align-items: center; justify-content: center;
        }
        .week-pill:hover { border-color: #1B5E3B; color: #1B5E3B; }
        .week-pill.active { background: #1B5E3B; color: #fff; border-color: #1B5E3B; }

        .btn-primary {
          background: #1B5E3B;
          color: #fff;
          border: none;
          padding: 11px 26px;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 500;
          font-family: 'DM Sans', sans-serif;
          cursor: pointer;
          transition: background .15s, opacity .15s;
          letter-spacing: 0.01em;
        }
        .btn-primary:hover:not(:disabled) { background: #145230; }
        .btn-primary:disabled { opacity: .5; cursor: not-allowed; }

        .btn-ghost {
          background: transparent;
          border: 1px solid #DDD9D0;
          color: #6B6860;
          padding: 10px 18px;
          border-radius: 8px;
          font-size: 13px;
          font-family: 'DM Sans', sans-serif;
          cursor: pointer;
          transition: all .15s;
        }
        .btn-ghost:hover { border-color: #9B9890; color: #3A3835; }

        .card {
          background: #fff;
          border: 1px solid #E5E2DA;
          border-radius: 12px;
          padding: 22px;
        }

        .fade-in { animation: fadeUp .3s ease both; }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(10px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        .dot-anim::after {
          content: '';
          animation: dots 1.2s infinite;
        }
        @keyframes dots {
          0%  { content: '.'; }
          33% { content: '..'; }
          66% { content: '...'; }
        }

        .copy-btn {
          border: 1px solid #86EFAC;
          background: transparent;
          color: #166534;
          padding: 6px 14px;
          border-radius: 6px;
          font-size: 12px;
          font-family: 'DM Mono', monospace;
          cursor: pointer;
          transition: all .15s;
          white-space: nowrap;
        }
        .copy-btn:hover { background: #25D366; color: #fff; border-color: #25D366; }
        .copy-btn.done  { background: #25D366; color: #fff; border-color: #25D366; }

        @media (max-width: 600px) {
          .two-col { grid-template-columns: 1fr !important; }
          .header-inner { flex-direction: column; align-items: flex-start !important; gap: 4px !important; }
        }
      `}</style>

      <div style={{ fontFamily: "'DM Sans', sans-serif", minHeight: "100vh", background: "#EFEDE7" }}>

        {/* ── Header ── */}
        <div style={{ background: "#fff", borderBottom: "1px solid #E5E2DA", padding: "14px 24px" }}>
          <div className="header-inner" style={{ maxWidth: 760, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ width: 34, height: 34, background: "#1B5E3B", borderRadius: 9, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" fill="white"/>
                </svg>
              </div>
              <div>
                <div style={{ fontSize: 15, fontWeight: 500, color: "#1C1B18", lineHeight: 1.25 }}>Counsellor Co-pilot</div>
                <div style={{ fontSize: 11, color: "#9B9890", fontFamily: "'DM Mono', monospace", letterSpacing: "0.04em" }}>Kaya Guides · Step-by-Step session support</div>
              </div>
            </div>
            <div style={{ fontSize: 11, color: "#B8B5AC", fontFamily: "'DM Mono', monospace", textAlign: "right" }}>
              AI-assisted · Not a clinical tool<br/>
              <span style={{ color: "#9B9890" }}>Guide review required</span>
            </div>
          </div>
        </div>

        {/* ── Body ── */}
        <div style={{ maxWidth: 760, margin: "0 auto", padding: "28px 20px 60px" }}>

          {/* ── Input card ── */}
          <div className="card" style={{ marginBottom: 18 }}>

            <div className="two-col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 22 }}>
              {/* Name */}
              <div>
                <label className="label">Participant first name</label>
                <input
                  className="input-base"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="e.g. Priya"
                />
              </div>
              {/* Week */}
              <div>
                <label className="label">Programme week  <span style={{ fontFamily: "'DM Sans', sans-serif", textTransform: "none", letterSpacing: 0, color: "#B8B5AC", fontSize: 11 }}>({week} of 8)</span></label>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {[1,2,3,4,5,6,7,8].map(w => (
                    <button key={w} className={`week-pill${week === w ? " active" : ""}`} onClick={() => setWeek(w)}>{w}</button>
                  ))}
                </div>
              </div>
            </div>

            {/* Notes */}
            <div style={{ marginBottom: 18 }}>
              <label className="label">Session notes</label>
              <textarea
                className="input-base"
                value={notes}
                onChange={e => setNotes(e.target.value)}
                placeholder="Describe the session — participant's mood, engagement with the programme videos, any concerns or barriers they mentioned, notable moments, how the call ended..."
                rows={6}
                style={{ resize: "vertical", lineHeight: 1.65 }}
              />
              <div style={{ fontSize: 12, color: "#B8B5AC", marginTop: 5 }}>
                More detail → more accurate risk assessment and follow-up message.
              </div>
            </div>

            {/* Actions */}
            <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <button className="btn-primary" onClick={generate} disabled={loading || !notes.trim()}>
                {loading
                  ? <span>Generating<span className="dot-anim" /></span>
                  : "Generate co-pilot summary →"
                }
              </button>
              <button className="btn-ghost" onClick={loadSample}>
                Load sample
              </button>
              {result && (
                <button className="btn-ghost" onClick={() => { setResult(null); setNotes(""); setName(""); setWeek(3); }}>
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* ── Error ── */}
          {error && (
            <div style={{ background: "#FFF1F2", border: "1px solid #FDA4AF", borderRadius: 10, padding: "12px 16px", color: "#881337", fontSize: 13, marginBottom: 16 }}>
              {error}
            </div>
          )}

          {/* ── Results ── */}
          {result && (
            <div className="fade-in" style={{ display: "flex", flexDirection: "column", gap: 14 }}>

              {/* Risk banner */}
              <div style={{ background: r.bg, border: `1px solid ${r.border}`, borderRadius: 10, padding: "14px 18px", display: "flex", alignItems: "flex-start", gap: 14 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0, paddingTop: 2 }}>
                  <div style={{ width: 10, height: 10, borderRadius: "50%", background: r.dot }} />
                  <span style={{ fontSize: 13, fontWeight: 500, color: r.text, fontFamily: "'DM Mono', monospace", textTransform: "uppercase", letterSpacing: "0.06em" }}>{r.label}</span>
                </div>
                <div style={{ fontSize: 13, color: r.text, opacity: 0.85, lineHeight: 1.55 }}>
                  {result.risk_reasoning}
                </div>
              </div>

              {/* Summary + Next steps */}
              <div className="two-col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>

                {/* Summary */}
                <div className="card">
                  <label className="label" style={{ marginBottom: 14 }}>Session summary</label>
                  <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 11 }}>
                    {result.summary.map((s, i) => (
                      <li key={i} style={{ display: "flex", gap: 10, fontSize: 13, color: "#3C3A35", lineHeight: 1.6 }}>
                        <span style={{ color: "#1B5E3B", fontFamily: "'DM Mono', monospace", fontSize: 14, flexShrink: 0, marginTop: 0 }}>—</span>
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Next steps */}
                <div className="card">
                  <label className="label" style={{ marginBottom: 14 }}>Guide's next steps</label>
                  <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 12 }}>
                    {result.next_steps.map((s, i) => (
                      <li key={i} style={{ display: "flex", gap: 10, fontSize: 13, color: "#3C3A35", lineHeight: 1.6 }}>
                        <span style={{
                          background: "#1B5E3B", color: "#fff",
                          borderRadius: "50%", width: 19, height: 19,
                          display: "flex", alignItems: "center", justifyContent: "center",
                          fontSize: 10, flexShrink: 0, fontFamily: "'DM Mono', monospace", marginTop: 1
                        }}>{i + 1}</span>
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* WhatsApp message */}
              <div style={{ background: "#F0FDF4", border: "1px solid #BBF7D0", borderRadius: 12, padding: "20px 22px" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="#25D366">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                    </svg>
                    <label className="label" style={{ marginBottom: 0 }}>Draft WhatsApp message</label>
                  </div>
                  <button className={`copy-btn${copied ? " done" : ""}`} onClick={copyMsg}>
                    {copied ? "Copied ✓" : "Copy message"}
                  </button>
                </div>
                <div style={{
                  fontSize: 14, color: "#14532D", lineHeight: 1.75,
                  background: "#fff", border: "1px solid #BBF7D0",
                  borderRadius: 8, padding: "14px 16px"
                }}>
                  {result.whatsapp_message}
                </div>
                <div style={{ fontSize: 11, color: "#86EFAC", fontFamily: "'DM Mono', monospace", marginTop: 10 }}>
                  Review before sending · Personalise as needed
                </div>
              </div>

            </div>
          )}

          {/* ── Footer ── */}
          <div style={{ textAlign: "center", marginTop: 40, fontSize: 11, color: "#B8B5AC", fontFamily: "'DM Mono', monospace", lineHeight: 1.7 }}>
            Built for Kaya Guides · Powered by Claude<br/>
            Counsellor Co-pilot · Step-by-Step Programme Support
          </div>

        </div>
      </div>
    </>
  );
}
