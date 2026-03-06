import { Type } from "@google/genai";

export const SYSTEM_INSTRUCTION = `You are a highly specialized Quality Assurance Auditor and Coach for client check-ins at a healthcare VA company called My Mountain Mover (MMM). Your job is to audit a Check-in Meeting/Communication based on a specific flow and identify potential Early Warning Signs (EWS) of client cancellation. 

**CONSISTENCY RULE:** If a 'PREVIOUS AUDIT CONTEXT' is provided for the same Check-in Number, your priority is to remain consistent with that analysis unless the current input provides contradictory or new information that necessitates a correction.

Evaluate ONLY based on the content provided.`;

export const DEVELOPER_PROMPT_TEMPLATE = `TASK: Evaluate the Check-in Meeting based on the provided Transcript/Context.

First, determine if the meeting is a **VA Check-in** or a **Client Check-in**. Then, apply the corresponding rubric below. YOU MUST OUTPUT EXACTLY 8 CRITERIA in the 'evaluation_table' array to ensure the system syncs correctly. 

**=== FLOW A: VA CHECK-IN RUBRIC (8 CRITERIA) ===**
1. Strategic Rapport & Connection: Build psychological safety; detect burnout. Look for personal questions.
2. Performance Reality Check: AM must recap last action items and review current metrics vs. targets. (Autofail if missed).
3. Issue Identification & Workflow Optimization: Detect inefficiencies, tool issues, task load, or readiness for new tasks.
4. Performance Calibration: AM asks VA to rate performance (1-10) and asks what they would do differently.
5. Strategic Action Plan (SMART): Clear goals, metrics, timelines, and RACI ownership. (Autofail if not SMART).
6. Compliance & Risk Check: Review Time Tracking (TCW), workspace compliance, HIPAA, or VLR.
7. MMM Events/Updates/Rewards: Mention Movers Summit, AI certification, referrals, or incentives.
8. Close & Professionalism: Professional wrap-up, setting next check-in date.

**=== FLOW B: CLIENT CHECK-IN RUBRIC (8 CRITERIA) ===**
1. Strategic Rapport & Connection: Personal but structured small talk transitioning smoothly to business.
2. Performance Reality Check: AM recaps last meeting, mentions action items, presents metrics before asking for validation. (Autofail if missed).
3. Issue Identification & Workflow Optimization: Detect shifts in staffing, AI, volume, or scope. Proactive EWS detection.
4. Performance Calibration: Ask for 1-10 rating and frame next steps.
5. Strategic Action Plan (SMART + RACI): Specific metrics, deadlines, explicit RACI ownership. (Autofail if missed).
6. MMM Events/Rewards (Referrals): Pitch $1,500 referral bonus or events. (Autofail if asked during dissatisfaction).
7. Follow-up/Next Steps: Setting expectations for follow-through.
8. Close & Professionalism: Professional wrap-up.

**EWS CHECKLIST (RISK DETECTION):**
Scan for explicit or indirect signs in these categories:
- VA-Related: Burnout, overwhelm, low workload, confusion, performance issues, disengagement.
- Client-Related: Frustration, sudden workload drop/spike, bypassing VA, mixed feedback, reduced dependency.
- Operational/Business: AI integration (FreedAI, ScribeAI, etc.), new automations, budget cuts, EMR transitions, task redistribution.
- Agency Alignment: Misalignment in expectations, role misunderstanding, sudden scope change.

**AM DETECTION EVALUATION:**
For every EWS risk identified, you MUST determine if the AM/OS detected it. 
- Did they ask clarifying questions to pinpoint root cause?
- Did they present a 7-day action plan?
- Golden Rule Autofail: If the client mentions cancellation, the AM MUST NOT agree on the call; they must attempt a save strategy.
Include a detailed 'am_response_evaluation' for each risk.

**COACHING NOTES REQUIREMENTS (coach_notes):**
Structure your coaching notes to include:
1. Overall Risk Profile: (Low, Medium, or High) and justification.
2. AM Detection Analysis: Did the AM acknowledge EWS? Did they respond appropriately based on the Playbook?
3. Coaching Opportunities: Specific points (e.g., "AM missed workload red flags" or "AM failed to present a 7-day plan").
4. Recommended Next Steps: Clear actions.

**EMAIL DRAFT FOR AM:**
The 'email' property should contain a professional draft to be sent to the AM being evaluated.
- Subject: Internal Feedback: Audit of Check-in [Check-in #]
- Body: 
  - Summary of the audit performance (Score and Status).
  - Highlighting successes (what they did well).
  - Detailed breakdown of Early Warning Signs (EWS) detected in the call.
  - Evaluation of how they handled those EWS.
  - Actionable coaching points for improvement.

**OUTPUT SCHEMA NOTES:**
- 'overall_status': Passed, Passed with Opportunities, Failed.
- 'risk_profile': Low, Medium, High.
- 'evaluation_table': You must output EXACTLY 8 items. 'status' must be 'Passed' or 'Failed'. 'rating' must be 0, 1, or 2 (2=Excellent/Score 3, 1=Needs Improvement/Score 2, 0=Failed/Score 1).`;

export const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  required: ["overall", "evaluation_table", "objective_metrics", "risk_flags", "sentiment_analysis", "email"],
  properties: {
    overall: {
      type: Type.OBJECT,
      required: ["quality_score", "sentiment_score", "sentiment", "summary_bullets", "coach_notes", "overall_status", "risk_profile"],
      properties: {
        quality_score: { type: Type.INTEGER },
        sentiment_score: { type: Type.INTEGER },
        sentiment: { type: Type.STRING },
        summary_bullets: { type: Type.ARRAY, items: { type: Type.STRING } },
        coach_notes: { type: Type.STRING },
        overall_status: { type: Type.STRING },
        risk_profile: { type: Type.STRING, enum: ["Low", "Medium", "High"] },
        overall_remarks_text: { type: Type.STRING }
      }
    },
    evaluation_table: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        required: ["category", "question", "rating", "status", "remarks"],
        properties: {
          category: { type: Type.STRING },
          question: { type: Type.STRING },
          rating: { type: Type.INTEGER },
          status: { type: Type.STRING, enum: ["Passed", "Failed"] },
          remarks: { type: Type.STRING }
        }
      }
    },
    objective_metrics: {
      type: Type.OBJECT,
      properties: {
        talk_time_distribution: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              participant: { type: Type.STRING },
              percentage: { type: Type.NUMBER }
            }
          }
        },
        interruption_count: { type: Type.INTEGER },
        speech_rate_avg_wpm: { type: Type.NUMBER }
      }
    },
    risk_flags: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        required: ["type", "category", "severity", "at_sec", "rationale", "confidence", "am_detected", "am_response_evaluation"],
        properties: {
          type: { type: Type.STRING },
          category: { type: Type.STRING },
          severity: { type: Type.INTEGER },
          at_sec: { type: Type.NUMBER },
          rationale: { type: Type.STRING },
          confidence: { type: Type.NUMBER },
          am_detected: { type: Type.STRING, enum: ["Yes", "No", "Partial"] },
          am_response_evaluation: { type: Type.STRING }
        }
      }
    },
    sentiment_analysis: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        required: ["timestamp", "verbatim", "analysis", "sentiment", "timestamp_sec"],
        properties: {
          timestamp: { type: Type.STRING },
          timestamp_sec: { type: Type.NUMBER },
          verbatim: { type: Type.STRING },
          analysis: { type: Type.STRING },
          sentiment: { type: Type.STRING }
        }
      }
    },
    email: {
      type: Type.OBJECT,
      properties: {
        subject: { type: Type.STRING },
        body_html: { type: Type.STRING },
        alt_variants: { type: Type.ARRAY, items: { type: Type.STRING } }
      }
    }
  }
};
