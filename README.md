# 🤖 Daily AI Agent

Sends you a personalized daily to-do list every morning at **7:00 AM IST** via Gmail — powered by Azure OpenAI and GitHub Actions (free).

---

## 📁 Project Structure

```
daily-ai-agent/
├── .github/
│   └── workflows/
│       └── daily-agent.yml   ← GitHub Actions cron job
├── src/
│   └── agent.js              ← Main agent logic
├── package.json
└── README.md
```

---

## 🚀 Setup (15 minutes)

### Step 1 — Azure OpenAI

1. Go to [portal.azure.com](https://portal.azure.com)
2. Open your Azure OpenAI resource
3. Go to **Keys and Endpoint** — copy:
   - `Endpoint` → looks like `https://YOUR-RESOURCE.openai.azure.com/`
   - `Key 1` → your API key
4. Go to **Model deployments** → deploy `gpt-4o` (or `gpt-35-turbo`)
   - Note the **deployment name** you give it (e.g. `gpt-4o`)

### Step 2 — Gmail App Password

1. Go to [myaccount.google.com/security](https://myaccount.google.com/security)
2. Enable **2-Step Verification** (required)
3. Search for **App passwords** → create one → select "Mail"
4. Copy the 16-character password (e.g. `abcd efgh ijkl mnop`)

### Step 3 — GitHub Repository

1. Create a new GitHub repo (can be private)
2. Push this project to it:
   ```bash
   git init
   git add .
   git commit -m "initial daily agent"
   git remote add origin https://github.com/YOUR_USERNAME/daily-ai-agent.git
   git push -u origin main
   ```

### Step 4 — Add GitHub Secrets

Go to your repo → **Settings → Secrets and variables → Actions → New repository secret**

Add these 6 secrets:

| Secret Name | Value |
|---|---|
| `AZURE_OPENAI_ENDPOINT` | `https://YOUR-RESOURCE.openai.azure.com/` |
| `AZURE_OPENAI_API_KEY` | Your Azure API key |
| `AZURE_OPENAI_DEPLOYMENT` | Your deployment name (e.g. `gpt-4o`) |
| `GMAIL_USER` | Your Gmail address |
| `GMAIL_APP_PASSWORD` | The 16-char app password from Step 2 |
| `RECIPIENT_EMAIL` | Email to receive the plan (can be same as above) |

### Step 5 — Test it manually

Go to **Actions tab** in your GitHub repo → click `Daily AI Agent` → click **Run workflow** → watch it run → check your inbox!

---

## ✏️ Customization

Edit `src/agent.js` to personalize:

- **`WORKOUT_PLAN`** — change your weekly split
- **`STUDY_TOPICS`** — add your current learning goals
- **`buildPrompt()`** — update the description about yourself
- **Cron time** — edit `.github/workflows/daily-agent.yml`:
  ```yaml
  # Format: minute hour day month weekday (UTC)
  # 7:00 AM IST = 1:30 AM UTC
  - cron: "30 1 * * *"
  ```

---

## 💰 Cost

- **GitHub Actions**: Free (2000 min/month on free plan — this uses ~1 min/day = 30 min/month)
- **Azure OpenAI**: ~$0.002 per email (GPT-4o pricing, ~1200 tokens/day)
- **Gmail**: Free

**Total: nearly $0/month** 🎉
