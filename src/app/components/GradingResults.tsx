import { useState } from "react";
import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import {
  CheckCircle2, AlertTriangle, XCircle, Award, Bot, Download,
  ChevronDown, ChevronUp, User, Brain, Code2, ShieldCheck,
  ShieldAlert, ShieldMinus, Syringe, Heart, Zap, Eye, Ban, Clock,
} from "lucide-react";
import { GradingResult, ProtocolStep } from "../App";
import { Button } from "./ui/button";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

interface GradingResultsProps {
  result: GradingResult;
}

// ── Grade config ───────────────────────────────────────────────
const GRADE_CONFIG = {
  A: {
    icon: CheckCircle2,
    label: "Correct",
    bg: "bg-emerald-50",
    border: "border-emerald-200",
    badge: "bg-emerald-100 text-emerald-700",
    icon_color: "text-emerald-500",
  },
  B: {
    icon: AlertTriangle,
    label: "Incorrect",
    bg: "bg-amber-50",
    border: "border-amber-200",
    badge: "bg-amber-100 text-amber-700",
    icon_color: "text-amber-500",
  },
  C: {
    icon: XCircle,
    label: "Not Performed",
    bg: "bg-red-50",
    border: "border-red-200",
    badge: "bg-red-100 text-red-700",
    icon_color: "text-red-500",
  },
  NotObserved: {
    icon: XCircle,
    label: "Not Observed",
    bg: "bg-gray-50",
    border: "border-gray-200",
    badge: "bg-gray-100 text-gray-500",
    icon_color: "text-gray-400",
  },
} as const;

// ── LAST-specific category config ─────────────────────────────
const CATEGORY_CONFIG: Record<string, { label: string; color: string; dot: string; icon: any }> = {
  Universal:      { label: "Universal Steps",        color: "text-[#0F4C81]", dot: "bg-[#0F4C81]",  icon: Syringe },
  NonArrest:      { label: "Non-Arrest Pathway",     color: "text-amber-700",  dot: "bg-amber-500",  icon: Brain },
  CardiacArrest:  { label: "Cardiac Arrest Pathway", color: "text-red-700",    dot: "bg-red-500",    icon: Heart },
  PostArrest:     { label: "Post-Event Care",         color: "text-teal-700",  dot: "bg-teal-500",   icon: Clock },
};

const CATEGORY_ORDER = [
  "Universal",
  "NonArrest",
  "CardiacArrest",
  "PostArrest",
];

// ── Collapsible Step Card ─────────────────────────────────────
function StepCard({ step }: { step: ProtocolStep }) {
  const [open, setOpen] = useState(false);
  const cfg = GRADE_CONFIG[step.grade] || GRADE_CONFIG.NotObserved;
  const Icon = cfg.icon;

  return (
    <div className={`rounded-xl border ${cfg.border} ${cfg.bg} overflow-hidden transition-all`}>
      <button
        onClick={() => setOpen(!open)}
        className="w-full text-left px-4 py-3 flex items-center gap-3"
      >
        <Icon className={`w-5 h-5 flex-shrink-0 ${cfg.icon_color}`} />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-gray-900 truncate">{step.stepName}</p>
          {!open && step.gradeJustification && (
            <p className="text-xs text-gray-500 truncate mt-0.5">{step.gradeJustification}</p>
          )}
        </div>
        <Badge className={`${cfg.badge} text-xs font-semibold flex-shrink-0`}>
          {step.grade === "NotObserved" ? "Not Observed" : `Grade ${step.grade}`}
        </Badge>
        {open
          ? <ChevronUp className="w-4 h-4 text-gray-400 flex-shrink-0" />
          : <ChevronDown className="w-4 h-4 text-gray-400 flex-shrink-0" />}
      </button>

      {open && (
        <div className="border-t border-inherit px-4 pb-4 pt-3 space-y-3">
          <div className="grid md:grid-cols-2 gap-3">
            {/* Digital Twin */}
            <div className="rounded-lg bg-[#0F4C81]/6 border border-[#0F4C81]/15 p-3">
              <div className="flex items-center gap-1.5 mb-2">
                <Brain className="w-3.5 h-3.5 text-[#0F4C81]" />
                <span className="text-xs font-semibold text-[#0F4C81] uppercase tracking-wide">
                  Digital Twin — Ideal
                </span>
              </div>
              <p className="text-sm text-gray-700 leading-relaxed">
                {step.digitalTwinExpected || "—"}
              </p>
            </div>
            {/* Student */}
            <div className={`rounded-lg border p-3 ${
              step.grade === "A" ? "bg-emerald-50/60 border-emerald-200" :
              step.grade === "B" ? "bg-amber-50/60 border-amber-200" :
              "bg-red-50/60 border-red-200"
            }`}>
              <div className="flex items-center gap-1.5 mb-2">
                <User className="w-3.5 h-3.5 text-gray-500" />
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Student — Observed
                </span>
              </div>
              <p className="text-sm text-gray-700 leading-relaxed">
                {step.studentPerformed || "Not observed in video"}
              </p>
            </div>
          </div>

          {step.gradeJustification && (
            <div className="rounded-lg bg-white/70 border border-gray-200 px-3 py-2">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Grading Rationale:{" "}
              </span>
              <span className="text-sm text-gray-700">{step.gradeJustification}</span>
            </div>
          )}

          {step.clinicalImpact && step.grade !== "A" && (
            <div className="flex gap-2 rounded-lg bg-orange-50 border border-orange-200 px-3 py-2">
              <AlertTriangle className="w-4 h-4 text-orange-500 flex-shrink-0 mt-0.5" />
              <div>
                <span className="text-xs font-semibold text-orange-700 uppercase tracking-wide">
                  Clinical Impact:{" "}
                </span>
                <span className="text-sm text-orange-700">{step.clinicalImpact}</span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ── Score Ring ────────────────────────────────────────────────
function ScoreRing({ score }: { score: number }) {
  const r = 52;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  const color = score >= 85 ? "#10b981" : score >= 65 ? "#f59e0b" : "#ef4444";
  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width="128" height="128" className="-rotate-90">
        <circle cx="64" cy="64" r={r} fill="none" stroke="#e5e7eb" strokeWidth="10" />
        <circle cx="64" cy="64" r={r} fill="none" stroke={color}
          strokeWidth="10" strokeDasharray={circ} strokeDashoffset={offset}
          strokeLinecap="round" style={{ transition: "stroke-dashoffset 0.8s ease" }} />
      </svg>
      <div className="absolute text-center">
        <span className="text-2xl font-bold text-gray-900">{score}%</span>
      </div>
    </div>
  );
}

// ── Weight badge ──────────────────────────────────────────────
function WeightBadge({ weight }: { weight: string }) {
  if (!weight || weight === "Unknown") return null;
  const isOver = weight === "over70kg";
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${
      isOver
        ? "bg-blue-50 text-blue-700 border-blue-200"
        : "bg-violet-50 text-violet-700 border-violet-200"
    }`}>
      <Syringe className="w-3 h-3" />
      {isOver ? "≥70 kg dosing" : "<70 kg dosing"}
    </span>
  );
}

// ── LAST Quick Reference Card ─────────────────────────────────
function LASTReferenceCard({ weight }: { weight: string }) {
  const isOver = weight !== "under70kg";
  return (
    <div className="rounded-xl border border-[#0F4C81]/20 bg-gradient-to-br from-[#0F4C81]/5 to-blue-50 p-4">
      <div className="flex items-center gap-2 mb-3">
        <Syringe className="w-4 h-4 text-[#0F4C81]" />
        <h4 className="text-sm font-bold text-[#0F4C81]">LAST Quick Reference — Lipid Emulsion 20%</h4>
      </div>
      <div className="grid md:grid-cols-2 gap-3 text-xs">
        <div className="bg-white/70 rounded-lg p-3 border border-[#0F4C81]/10">
          <p className="font-semibold text-[#0F4C81] mb-1">
            {isOver ? "≥70 kg" : "<70 kg"}
          </p>
          <ul className="space-y-1 text-gray-700">
            {isOver ? (
              <>
                <li>• Bolus ~100 mL over 2–3 min</li>
                <li>• Infuse ~250 mL over 15–20 min</li>
                <li>• If unstable: repeat bolus, double infusion</li>
                <li>• Max lipid dose: 12 mL/kg</li>
              </>
            ) : (
              <>
                <li>• Bolus ~1.5 mL/kg over 2–3 min</li>
                <li>• Infuse ~0.25 mL/kg/min (pump if &lt;40 kg)</li>
                <li>• If unstable: repeat bolus, double infusion</li>
                <li>• Max lipid dose: 12 mL/kg</li>
              </>
            )}
          </ul>
        </div>
        <div className="bg-white/70 rounded-lg p-3 border border-[#0F4C81]/10">
          <p className="font-semibold text-red-700 mb-1">⚠ Avoid in LAST</p>
          <ul className="space-y-1 text-gray-700">
            <li>• Local anesthetics</li>
            <li>• Beta-blockers</li>
            <li>• Calcium channel blockers</li>
            <li>• Vasopressin</li>
            <li>• Epinephrine &gt;1 mcg/kg</li>
            <li>• High-dose propofol</li>
          </ul>
        </div>
      </div>
      <div className="mt-3 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
        <p className="text-xs text-amber-800 font-medium">
          ⚡ BEWARE: LAST resuscitation is DIFFERENT from standard ACLS
        </p>
      </div>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────
export function GradingResults({ result }: GradingResultsProps) {
  const [activeTab, setActiveTab] = useState("comparison");

  const steps = result.protocolSteps || [];
  const totalSteps = steps.length;
  const gradeA = steps.filter(s => s.grade === "A").length;
  const gradeB = steps.filter(s => s.grade === "B").length;
  const gradeC = steps.filter(s => s.grade === "C" || s.grade === "NotObserved").length;

  const stepsByCategory = steps.reduce<Record<string, ProtocolStep[]>>((acc, step) => {
    const cat = step.category || "InitialResponse";
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(step);
    return acc;
  }, {});

  const isPass = result.finalRecommendation === "PASS";
  const isImprovement = result.finalRecommendation === "NEEDS IMPROVEMENT";

  const exportPDF = () => {
    const doc = new jsPDF();
    const pw = doc.internal.pageSize.getWidth();
    const m = 20;

    doc.setFillColor(15, 76, 129);
    doc.rect(0, 0, pw, 25, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(16);
    doc.text("LAST Clinical Training Assessment", pw / 2, 16, { align: "center" });

    doc.setTextColor(0, 0, 0);
    doc.setFontSize(10);
    doc.setFont(undefined, "bold");
    doc.text("Student Information", m, 38);
    doc.setFont(undefined, "normal");
    doc.text(`Name: ${result.studentName}`, m, 47);
    doc.text(`Date: ${new Date(result.uploadDate).toLocaleString()}`, m, 54);
    doc.text(`Score: ${result.overallScore}%`, m, 61);
    doc.text(`Recommendation: ${result.finalRecommendation || "N/A"}`, m, 68);
    doc.text(`Presentation: ${result.presentationIdentified || "N/A"}`, m, 75);
    doc.text(`Patient Weight Group: ${result.patientWeight || "N/A"}`, m, 82);

    if (result.studentSummary) {
      doc.setFont(undefined, "bold");
      doc.setFontSize(11);
      doc.text("Summary", m, 95);
      doc.setFont(undefined, "normal");
      doc.setFontSize(9);
      const lines = doc.splitTextToSize(result.studentSummary, pw - m * 2);
      doc.text(lines, m, 103);
    }

    if (steps.length > 0) {
      doc.addPage();
      doc.setFillColor(15, 76, 129);
      doc.rect(0, 0, pw, 25, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(14);
      doc.text("Protocol Step Analysis", pw / 2, 16, { align: "center" });
      autoTable(doc, {
        head: [["Step", "Category", "Digital Twin Expected", "Student Performed", "Grade"]],
        body: steps.map(s => [
          s.stepName,
          s.category,
          s.digitalTwinExpected || "—",
          s.studentPerformed || "Not observed",
          s.grade === "NotObserved" ? "N/O" : s.grade,
        ]),
        startY: 30,
        theme: "striped",
        headStyles: { fillColor: [15, 76, 129], textColor: [255, 255, 255], fontSize: 8 },
        columnStyles: {
          0: { cellWidth: 35 }, 1: { cellWidth: 25 },
          2: { cellWidth: 40 }, 3: { cellWidth: 40 }, 4: { cellWidth: 14, halign: "center" },
        },
        styles: { fontSize: 7, cellPadding: 2, overflow: "linebreak", valign: "top" },
        margin: { left: m, right: m },
      });
    }

    doc.save(`${result.studentName}_LAST_Assessment.pdf`);
  };

  return (
    <Card className="p-6 shadow-lg border-0 bg-white">
      {/* ── Header ── */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Award className="w-5 h-5 text-[#0F4C81]" />
            <h2 className="text-xl font-semibold text-gray-900">Performance Assessment</h2>
          </div>
          <p className="text-sm text-gray-700 font-medium">{result.studentName}</p>
          <p className="text-xs text-gray-500">{new Date(result.uploadDate).toLocaleString()}</p>
          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
            {result.presentationIdentified && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border bg-blue-50 text-blue-700 border-blue-200">
                <Heart className="w-3 h-3" />
                {result.presentationIdentified}
              </span>
            )}
            <WeightBadge weight={result.patientWeight} />
          </div>
        </div>

        {result.finalRecommendation && (
          <div className={`flex items-center gap-2 px-4 py-2 rounded-full font-semibold text-sm ${
            isPass
              ? "bg-emerald-100 text-emerald-700 border border-emerald-200"
              : isImprovement
              ? "bg-amber-100 text-amber-700 border border-amber-200"
              : "bg-red-100 text-red-700 border border-red-200"
          }`}>
            {isPass
              ? <ShieldCheck className="w-4 h-4" />
              : isImprovement
              ? <ShieldMinus className="w-4 h-4" />
              : <ShieldAlert className="w-4 h-4" />}
            {isPass ? "PASS" : isImprovement ? "Needs Improvement" : "Needs Remediation"}
          </div>
        )}
      </div>

      {/* ── Score summary ── */}
      <div className="bg-gradient-to-r from-slate-50 to-blue-50 rounded-xl p-5 mb-6 border border-blue-100">
        <div className="flex items-center gap-6">
          <ScoreRing score={result.overallScore} />
          <div className="flex-1 grid grid-cols-3 gap-3">
            {[
              { label: "Correct",       count: gradeA, color: "text-emerald-600", bar: "bg-emerald-500" },
              { label: "Incorrect",     count: gradeB, color: "text-amber-600",   bar: "bg-amber-500" },
              { label: "Not Performed", count: gradeC, color: "text-red-600",     bar: "bg-red-400" },
            ].map(({ label, count, color, bar }) => (
              <div key={label} className="text-center bg-white rounded-lg p-3 border border-gray-100 shadow-sm">
                <span className={`text-2xl font-bold ${color}`}>{count}</span>
                <p className="text-xs text-gray-500 mt-0.5">{label}</p>
                <div className="mt-2 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div className={`h-full ${bar} rounded-full transition-all`}
                    style={{ width: totalSteps ? `${(count / totalSteps) * 100}%` : "0%" }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {result.studentSummary && (
          <p className="mt-3 text-sm text-gray-600 leading-relaxed border-t border-blue-100 pt-3">
            {result.studentSummary}
          </p>
        )}
      </div>

      {/* ── Tabs ── */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3 mb-6">
          <TabsTrigger value="comparison" className="flex items-center gap-1.5 text-xs">
            <Brain className="w-3.5 h-3.5" />Step Comparison
          </TabsTrigger>
          <TabsTrigger value="ai-analysis" className="flex items-center gap-1.5 text-xs">
            <Bot className="w-3.5 h-3.5" />AI Analysis
          </TabsTrigger>
          <TabsTrigger value="raw-data" className="flex items-center gap-1.5 text-xs">
            <Code2 className="w-3.5 h-3.5" />Raw Data
          </TabsTrigger>
        </TabsList>

        {/* ══ PROTOCOL STEPS TAB ══ */}
        <TabsContent value="comparison" className="space-y-6">
          {steps.length === 0 ? (
            <div className="text-center py-10 bg-gray-50 rounded-xl">
              <Brain className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-sm text-gray-500">No step-by-step data available.</p>
              <p className="text-xs text-gray-400 mt-1">Check the AI Analysis tab for narrative feedback.</p>
            </div>
          ) : (
            <>
              {/* Legend */}
              <div className="flex flex-wrap gap-3 p-3 bg-gray-50 rounded-lg border border-gray-100">
                <span className="text-xs text-gray-500 font-medium self-center">Legend:</span>
                {(["A", "B", "C"] as const).map(g => {
                  const c = GRADE_CONFIG[g];
                  const I = c.icon;
                  return (
                    <span key={g} className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${c.badge}`}>
                      <I className="w-3.5 h-3.5" />Grade {g} — {c.label}
                    </span>
                  );
                })}
              </div>

              {/* LAST Quick Reference */}
              <LASTReferenceCard weight={result.patientWeight} />

              {/* Steps grouped by category */}
              {CATEGORY_ORDER.filter(cat => stepsByCategory[cat]?.length > 0).map(cat => {
                const catSteps = stepsByCategory[cat];
                const catCfg = CATEGORY_CONFIG[cat] || { label: cat, color: "text-gray-700", dot: "bg-gray-400", icon: Brain };
                const CatIcon = catCfg.icon;
                return (
                  <div key={cat}>
                    <div className="flex items-center gap-2 mb-3">
                      <div className={`w-2.5 h-2.5 rounded-full ${catCfg.dot}`} />
                      <CatIcon className={`w-4 h-4 ${catCfg.color}`} />
                      <h3 className={`text-sm font-bold uppercase tracking-wider ${catCfg.color}`}>
                        {catCfg.label}
                      </h3>
                      <span className="text-xs text-gray-400 ml-1">({catSteps.length} steps)</span>
                    </div>
                    <div className="space-y-2 pl-4">
                      {catSteps.map(step => <StepCard key={step.stepId} step={step} />)}
                    </div>
                  </div>
                );
              })}

              {/* Strengths & Improvements */}
              {(result.strengths.length > 0 || result.improvements.length > 0) && (
                <div className="grid md:grid-cols-2 gap-4 pt-2">
                  {result.strengths.length > 0 && (
                    <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4">
                      <div className="flex items-center gap-2 mb-3">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <h4 className="text-sm font-bold text-emerald-800">Strengths</h4>
                      </div>
                      <ul className="space-y-2">
                        {result.strengths.map((s, i) => (
                          <li key={i} className="text-sm text-emerald-700 flex gap-2">
                            <span className="text-emerald-400 flex-shrink-0">✓</span>{s}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {result.improvements.length > 0 && (
                    <div className="rounded-xl bg-red-50 border border-red-200 p-4">
                      <div className="flex items-center gap-2 mb-3">
                        <AlertTriangle className="w-4 h-4 text-red-600" />
                        <h4 className="text-sm font-bold text-red-800">Areas for Improvement</h4>
                      </div>
                      <ul className="space-y-2">
                        {result.improvements.map((s, i) => (
                          <li key={i} className="text-sm text-red-700 flex gap-2">
                            <span className="text-red-400 flex-shrink-0">→</span>{s}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {/* Overall conclusion */}
              {result.overallConclusion && (
                <div className="rounded-xl bg-gradient-to-br from-[#0F4C81]/5 to-blue-50 border border-[#0F4C81]/15 p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Award className="w-4 h-4 text-[#0F4C81]" />
                    <h4 className="text-sm font-bold text-[#0F4C81]">Instructor Conclusion</h4>
                  </div>
                  <p className="text-sm text-gray-700 leading-relaxed">{result.overallConclusion}</p>
                </div>
              )}
            </>
          )}
        </TabsContent>

        {/* ══ AI ANALYSIS TAB ══ */}
        <TabsContent value="ai-analysis" className="space-y-4">
          <div className="flex items-center gap-2 mb-4">
            <Bot className="w-4 h-4 text-[#0F4C81]" />
            <h3 className="font-semibold text-gray-900">AI-Generated Feedback</h3>
          </div>
          {result.detailedFeedback ? (
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-5 border border-blue-100">
              <div className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">
                {result.detailedFeedback}
              </div>
            </div>
          ) : (
            <div className="text-center py-10 bg-gray-50 rounded-xl">
              <Bot className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-sm text-gray-500">No AI analysis available</p>
            </div>
          )}
        </TabsContent>

        {/* ══ RAW DATA TAB ══ */}
        <TabsContent value="raw-data" className="space-y-4">
          <div className="flex items-center gap-2 mb-4">
            <Code2 className="w-4 h-4 text-gray-600" />
            <h3 className="font-semibold text-gray-900">Complete n8n Response</h3>
          </div>
          {result.rawResponse ? (
            <div className="bg-gray-900 rounded-xl p-5 overflow-x-auto">
              <pre className="text-xs text-green-400 font-mono whitespace-pre-wrap break-words">
                {JSON.stringify(result.rawResponse, null, 2)}
              </pre>
            </div>
          ) : (
            <div className="text-center py-10 bg-gray-50 rounded-xl">
              <Code2 className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-sm text-gray-500">No raw data available</p>
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Export */}
      <div className="mt-6 pt-4 border-t border-gray-100">
        <Button onClick={exportPDF} className="bg-[#0F4C81] hover:bg-[#0a3560] text-white">
          <Download className="w-4 h-4 mr-2" />
          Export Full Report as PDF
        </Button>
      </div>
    </Card>
  );
}
