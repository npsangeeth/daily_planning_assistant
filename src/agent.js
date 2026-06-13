import nodemailer from "nodemailer";
import dotenv from "dotenv";


dotenv.config();

const AZURE_ENDPOINT = process.env.AZURE_OPENAI_ENDPOINT;
const AZURE_API_KEY = process.env.AZURE_OPENAI_API_KEY;
const AZURE_DEPLOYMENT = process.env.AZURE_OPENAI_DEPLOYMENT;
const GMAIL_USER = process.env.GMAIL_USER;
const GMAIL_APP_PASSWORD = process.env.GMAIL_APP_PASSWORD;
const RECIPIENT_EMAIL = process.env.RECIPIENT_EMAIL || GMAIL_USER;


const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const WORKOUT_PLAN = {
  Monday: "Push day — Bench press, Overhead press, Triceps",
  Tuesday: "Pull day — Deadlifts, Rows, Biceps",
  Wednesday: "Legs — Squats, Lunges, Calves",
  Thursday: "Push day — Incline press, Lateral raises, Dips",
  Friday: "Pull day — Pull-ups, Face pulls, Hammer curls",
  Saturday: "Active recovery — 30 min walk or light yoga",
  Sunday: "Rest day — Full recovery, foam roll, stretch",
};

const STUDY_TOPICS = [
  "DSA — Binary trees & traversal",
  "System design — Load balancing",
  "DSA — Dynamic programming basics",
  "System design — Database indexing",
  "DSA — Graph algorithms (BFS/DFS)",
  "System design — Caching strategies",
  "Open review — revisit weak topics",
];

function buildPrompt(day, date) {
  const workout = WORKOUT_PLAN[day];
  const studyTopic = STUDY_TOPICS[DAYS.indexOf(day)];
  const isRestDay = day === "Sunday";
  const isWeekend = day === "Saturday" || day === "Sunday";

  return `You are a personal life coach AI for a software developer. Create a detailed, motivating daily to-do list for ${day}, ${date}.

About this person:
- Software developer (works on backend, currently building an auth module)
- Fitness enthusiast following a Push/Pull/Legs split
- Loves cooking and tries new recipes often
- Dedicated to daily learning (DSA, system design, reading tech books)
- Wakes up around 6:30am, works from home

Today's context:
- Workout: ${workout}
- Study topic: ${studyTopic}
- Is weekend: ${isWeekend}
- Is rest day: ${isRestDay}

Generate a structured to-do list in this EXACT format (use emojis, keep it energetic and personal):

## 🌅 Good morning! Here's your plan for ${day}

### 💪 Fitness
- [ ] (workout task 1)
- [ ] (workout task 2)
- [ ] (nutrition/hydration reminder)

### 🧑‍💻 Dev & Deep Work
- [ ] (deep work task — specific to auth module or current project)
- [ ] (code review / PR task)
- [ ] (side project or open source contribution — 30 min)
${isWeekend ? "" : "- [ ] (afternoon coding task)"}

### 📚 Learning
- [ ] (study session — use today's topic: ${studyTopic})
- [ ] (read 20 pages of a tech book — suggest one)
- [ ] (1 LeetCode ${isWeekend ? "easy" : "medium"} problem)

### 🍳 Cooking & Meals
- [ ] (breakfast idea — high protein)
- [ ] (lunch idea — quick and healthy)
- [ ] (dinner idea — ${isWeekend ? "try a new recipe today!" : "meal prepped or quick cook"})
${isWeekend ? "- [ ] (weekend meal prep for the week)" : ""}

### 🌙 Evening Wind-down
- [ ] (5 min journaling — reflect on the day)
- [ ] (plan tomorrow — 10 min)
- [ ] (screen-off by 10:30pm)

### 💡 Today's focus quote
(Write one short motivating quote relevant to growth, consistency, or craft)

Keep it concise, specific, and actionable. No filler. Make it feel personal, not generic.`;
}

async function callAzureOpenAI(prompt) {
  const url = `${AZURE_ENDPOINT}openai/deployments/${AZURE_DEPLOYMENT}/chat/completions?api-version=2024-02-01`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "api-key": AZURE_API_KEY,
    },
    body: JSON.stringify({
      messages: [
        {
          role: "system",
          content:
            "You are a sharp, motivating personal life coach AI. You write structured, energetic daily plans. Always be specific, never vague.",
        },
        { role: "user", content: prompt },
      ],
      max_tokens: 1200,
      temperature: 0.8,
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Azure OpenAI error: ${response.status} — ${err}`);
  }

  const data = await response.json();
  return data.choices[0].message.content;
}

function markdownToHtml(md) {
  return md
    .replace(/^## (.+)$/gm, '<h2 style="color:#1a1a2e;margin:0 0 16px">$1</h2>')
    .replace(/^### (.+)$/gm, '<h3 style="color:#16213e;margin:20px 0 10px;border-bottom:1px solid #eee;padding-bottom:6px">$1</h3>')
    .replace(/^- \[ \] (.+)$/gm, '<div style="display:flex;align-items:flex-start;gap:8px;margin:6px 0"><span style="color:#6c63ff;font-size:18px;line-height:1">☐</span><span>$1</span></div>')
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\n\n/g, "<br>")
    .replace(/\n/g, "");
}

async function sendEmail(subject, markdownContent) {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: GMAIL_USER,
      pass: GMAIL_APP_PASSWORD,
    },
  });

  const htmlBody = `
    <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;max-width:600px;margin:0 auto;padding:24px;color:#333;line-height:1.7">
      ${markdownToHtml(markdownContent)}
      <hr style="margin-top:32px;border:none;border-top:1px solid #eee">
      <p style="color:#999;font-size:12px;text-align:center">Generated by your Daily AI Agent • Azure OpenAI + GitHub Actions</p>
    </div>
  `;

  await transporter.sendMail({
    from: `"Daily AI Agent 🤖" <${GMAIL_USER}>`,
    to: RECIPIENT_EMAIL,
    subject,
    html: htmlBody,
    text: markdownContent,
  });
}

async function run() {
  const now = new Date();
  const day = DAYS[now.getDay()];
  const date = now.toLocaleDateString("en-IN", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "Asia/Kolkata",
  });

  console.log(`🤖 Generating daily plan for ${day}...`);

  const prompt = buildPrompt(day, date);
  const plan = await callAzureOpenAI(prompt);

  console.log("✅ Plan generated. Sending email...");

  await sendEmail(`🗓️ Your AI Daily Plan — ${day}, ${date.split(",")[1]?.trim() || date}`, plan);

  console.log(`📧 Email sent to ${RECIPIENT_EMAIL}`);
}

run().catch((err) => {
  console.error("❌ Agent failed:", err.message);
  process.exit(1);
});
