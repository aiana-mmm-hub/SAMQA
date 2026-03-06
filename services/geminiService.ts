
import { GoogleGenAI } from "@google/genai";
import type { AuditResponse, UserInput } from '../types';
import { SYSTEM_INSTRUCTION, DEVELOPER_PROMPT_TEMPLATE, RESPONSE_SCHEMA } from '../constants';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function generateAudit(userInput: UserInput): Promise<AuditResponse> {
  const meta = userInput.auditMetadata;
  const userPrompt = `${DEVELOPER_PROMPT_TEMPLATE}

AUDIT METADATA
- Check-in Number: ${meta.checkInNumber}
- Salesforce Link: ${meta.salesforceLink}
- Date Audited: ${meta.auditDate}
- Auditor Name: ${meta.auditorName}
- AM Name: ${meta.amName}
- Attendees: ${meta.attendees}
- Communication Channel: ${meta.communicationChannel}

MEETING CONTEXT
${userInput.meetingContext}

PARTICIPANTS
${userInput.participants}

TRANSCRIPT
${userInput.transcript}

AUDIO FEATURES
${userInput.audioFeatures}
`;

  try {
    const parts: any[] = [{ text: userPrompt }];

    if (userInput.evidenceFile) {
        parts.push({
            inlineData: {
                mimeType: userInput.evidenceFile.mimeType,
                data: userInput.evidenceFile.data
            }
        });
    }

    const responseStream = await ai.models.generateContentStream({
      model: "gemini-3-flash-preview",
      contents: [{ role: 'user', parts: parts }],
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.1,
        responseMimeType: "application/json",
        responseSchema: RESPONSE_SCHEMA,
      },
    });

    let aggregatedResponse = "";
    for await (const chunk of responseStream) {
        aggregatedResponse += chunk.text;
    }
    
    return JSON.parse(aggregatedResponse.trim()) as AuditResponse;
  } catch (error) {
    console.error("Gemini API call failed:", error);
    throw new Error(error instanceof Error ? error.message : "Failed to generate audit.");
  }
}
