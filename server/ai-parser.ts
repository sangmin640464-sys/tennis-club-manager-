// AI 파서 기능은 로컬 환경에서는 비활성화됩니다
// OpenAI API 키가 설정되어 있지 않으면 기본값을 반환합니다

let openai: any = null;
let openaiInitialized = false;

async function initializeOpenAI() {
  if (openaiInitialized) return;
  openaiInitialized = true;
  
  try {
    if (process.env.AI_INTEGRATIONS_OPENAI_API_KEY && process.env.AI_INTEGRATIONS_OPENAI_BASE_URL) {
      const OpenAI = (await import("openai")).default;
      openai = new OpenAI({
        apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
        baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
      });
    }
  } catch (error) {
    console.warn("OpenAI client not available. AI parsing features will be disabled.");
  }
}

export interface ParsedTransaction {
  date: string;
  amount: number;
  vendor: string;
  description: string;
  flow: "income" | "expense";
  category: string;
}

export async function parseReceiptImage(base64Image: string): Promise<ParsedTransaction> {
  await initializeOpenAI();
  
  if (!openai) {
    // AI 파서가 비활성화된 경우 기본값 반환
    return {
      date: new Date().toISOString().split("T")[0],
      amount: 0,
      vendor: "알수없음",
      description: "영수증 (AI 파서 비활성화)",
      flow: "expense",
      category: "기타지출"
    };
  }

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: `You are a receipt parser. Extract transaction details from receipt images.
Return a JSON object with these fields:
- date: string (YYYY-MM-DD format)
- amount: number (total amount in Korean Won, just the number)
- vendor: string (store/business name)
- description: string (brief description of items)
- flow: "expense" (receipts are usually expenses)
- category: one of "운영비", "행사비", "장비구입", "기타지출"

If you cannot determine a field, use reasonable defaults:
- date: today's date
- amount: 0
- vendor: "알수없음"
- description: "영수증"
- category: "기타지출"

Respond ONLY with valid JSON, no markdown or explanation.`
      },
      {
        role: "user",
        content: [
          {
            type: "image_url",
            image_url: {
              url: base64Image.startsWith("data:") ? base64Image : `data:image/jpeg;base64,${base64Image}`,
              detail: "low"
            }
          },
          {
            type: "text",
            text: "이 영수증에서 날짜, 금액, 업체명, 항목을 추출해주세요."
          }
        ]
      }
    ],
    max_tokens: 500,
    response_format: { type: "json_object" }
  });

  const content = response.choices[0]?.message?.content || "{}";
  const parsed = JSON.parse(content);
  
  return {
    date: parsed.date || new Date().toISOString().split("T")[0],
    amount: Number(parsed.amount) || 0,
    vendor: parsed.vendor || "알수없음",
    description: parsed.description || "영수증",
    flow: "expense",
    category: parsed.category || "기타지출"
  };
}

export async function parsePaymentText(text: string): Promise<ParsedTransaction> {
  await initializeOpenAI();
  
  if (!openai) {
    // AI 파서가 비활성화된 경우 기본값 반환
    return {
      date: new Date().toISOString().split("T")[0],
      amount: 0,
      vendor: "",
      description: text.slice(0, 50) || "결제내역 (AI 파서 비활성화)",
      flow: "expense",
      category: "기타지출"
    };
  }

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: `You are a Korean payment SMS/text parser. Extract transaction details from bank or card payment notifications.

Return a JSON object with these fields:
- date: string (YYYY-MM-DD format)
- amount: number (amount in Korean Won, just the number without commas)
- vendor: string (store/merchant name if available)
- description: string (brief description)
- flow: "income" or "expense" (determine based on context - 입금/이체받음 = income, 결제/출금/이체 = expense)
- category: for income use one of "월회비", "행사비", "후원금", "기타수입", for expense use one of "운영비", "행사비", "장비구입", "기타지출"

Common patterns:
- [카드사]승인 = expense (card payment)
- [은행]입금 = income
- 결제/출금/이체 = usually expense
- 입금/이체받음 = income

If you cannot determine a field, use reasonable defaults.
Respond ONLY with valid JSON, no markdown or explanation.`
      },
      {
        role: "user",
        content: text
      }
    ],
    max_tokens: 500,
    response_format: { type: "json_object" }
  });

  const content = response.choices[0]?.message?.content || "{}";
  const parsed = JSON.parse(content);
  
  const flow = parsed.flow === "income" ? "income" : "expense";
  const defaultCategory = flow === "income" ? "기타수입" : "기타지출";
  
  return {
    date: parsed.date || new Date().toISOString().split("T")[0],
    amount: Number(parsed.amount) || 0,
    vendor: parsed.vendor || "",
    description: parsed.description || text.slice(0, 50),
    flow,
    category: parsed.category || defaultCategory
  };
}
