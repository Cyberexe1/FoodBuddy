# Smart Nutrition Assistant — Project Plan

## Project Overview

| Field | Detail |
|-------|--------|
| Project Name | Smart Nutrition Assistant |
| Vertical | HealthTech + AI + Data-Driven Personalization |
| Stack | React/Next.js, Node.js, Firebase, Google Cloud APIs, Gemini AI |
| Type | Web Application (Mobile-Responsive) |
| Timeline | 6 Weeks (realistic for solo developer) |
| MVP Scope | Auth + Food Logging + Gemini Chatbot + Maps + Dashboard |
| Stretch Goals | Google Fit integration, Vertex AI recommendations |

---

## Resolved Architectural Decisions

### Nutrition Database
**Decision: Edamam Food Database API (freemium)**
- Provides calories + full macronutrient data per food item
- REST API — easy to integrate with Node.js backend
- Free tier: 10,000 calls/month (sufficient for demo/hackathon)
- Fallback: USDA FoodData Central API (fully free, no rate limit)
- Vision API and NLP API both return food item names — these names are passed to Edamam to fetch nutrition data

### AI Recommendation Engine
**Decision: Gemini API only (Vertex AI removed from core scope)**
- At launch there is zero user data — training a Vertex AI custom model is impossible
- Gemini with structured prompts + user context from Firestore achieves the same output
- Vertex AI retained as a future enhancement once real usage data exists
- This eliminates redundancy and reduces complexity by 40%

### Google Fit
**Decision: Stretch goal — not in core MVP**
- Google Fit OAuth requires app verification by Google (multi-day process)
- Blocks deployment if included in core scope
- Replaced in MVP with a manual activity input field (user enters workout type)
- Google Fit integration added in Week 6 if time permits

### Timeline
**Decision: 6 weeks, not 4**
- 4 weeks is not achievable for 7 APIs + full stack + testing + deployment solo
- 6 weeks with clear MVP scope is realistic and honest
- Phases 1-5 = MVP (submittable), Phase 6 = stretch enhancements

---

## Build Dependency Order

```
Phase 1: Setup + Firebase + Edamam API key
    |
Phase 2: Auth + Onboarding (depends on Firebase)
    |
Phase 3: Food Logging — Manual + Image (depends on Auth + Edamam)
    |
Phase 4: Dashboard (depends on Food Logging data)
    |
Phase 5: Gemini Chatbot + Maps (depends on Auth + Firestore user context)
    |
Phase 6: Notifications + Polish + Google Fit (stretch)
    |
Phase 7: Testing + Deployment + Submission
```

---

## Phase 1 — Project Setup & Foundation (Week 1, Days 1-3)

### Definition of Done: App runs locally, Firebase connected, all API keys configured

### 1.1 Repository & Environment
- [ ] Create public GitHub repository
- [ ] Initialize Next.js frontend
- [ ] Initialize Node.js backend (Firebase Cloud Functions)
- [ ] Setup `.env` for all API keys (never committed to git)
- [ ] Configure ESLint + Prettier
- [ ] Add `.gitignore` (node_modules, .env, .next)

### 1.2 Firebase Setup
- [ ] Create Firebase project
- [ ] Enable Firebase Authentication (Email + Google OAuth)
- [ ] Create Firestore database (production mode)
- [ ] Write Firestore security rules (restrict per userId)
- [ ] Enable Firebase Hosting
- [ ] Enable Firebase Cloud Messaging

### 1.3 Firestore Schema
- [ ] `users/{userId}` — profile, goals, dietary preference
- [ ] `foodLogs/{logId}` — userId, timestamp, foodItems, calories, nutrients
- [ ] `recommendations/{userId}` — suggestedMeals, tips, generatedAt
- [ ] `chats/{userId}` — messages array (role, text, timestamp)

### 1.4 API Keys Setup
- [ ] Edamam Food API (nutrition database) — PRIMARY dependency
- [ ] Google Cloud Vision API
- [ ] Google Cloud Natural Language API
- [ ] Google Maps API
- [ ] Gemini API
- [ ] All keys stored in Firebase Functions config / .env only

---

## Phase 2 — Authentication & Onboarding (Week 1, Days 4-7)

### Definition of Done: User can register, log in, complete onboarding, reach dashboard

### 2.1 Authentication
- [ ] Email/Password signup and login
- [ ] Google Sign-In (OAuth)
- [ ] Session persistence with Firebase Auth
- [ ] Protected route middleware (redirect unauthenticated users)

### 2.2 Onboarding Flow
- [ ] Multi-step form: age, weight, height, health goal, dietary preference
- [ ] BMR calculation (Mifflin-St Jeor formula) to set daily calorie target
- [ ] Save to Firestore `users/{userId}`
- [ ] Redirect to dashboard on completion

### 2.3 Profile Page
- [ ] View and edit all profile fields
- [ ] Recalculate calorie target on weight/goal change

---

## Phase 3 — Food Logging (Week 2, Days 1-5)

### Definition of Done: User can log food by text and image, calories saved to Firestore

### 3.1 Edamam Nutrition API Integration (CRITICAL — all logging depends on this)
- [ ] Backend proxy endpoint: `POST /api/nutrition?food=banana`
- [ ] Returns: calories, protein, carbs, fat per food item
- [ ] Error handling: food not found fallback message
- [ ] Cache common food lookups to reduce API calls

### 3.2 Manual Food Logging
- [ ] Text input UI for food name
- [ ] NLP API (Cloud Natural Language) extracts food entity from free text
  - e.g. "I had two boiled eggs" → extracts "boiled eggs", quantity 2
- [ ] Extracted food name passed to Edamam API for nutrition data
- [ ] Result saved to Firestore `foodLogs/{logId}`

### 3.3 Image Food Logging
- [ ] Image upload UI (camera or file)
- [ ] Vision API detects food labels from image
- [ ] Top detected food label passed to Edamam API for nutrition data
- [ ] If Vision API confidence < 70%, prompt user to confirm or correct
- [ ] Result saved to Firestore

### 3.4 Food Log UI
- [ ] Today's food log list with calories per item
- [ ] Delete log entry
- [ ] Daily total calories displayed

---

## Phase 4 — Dashboard (Week 3, Days 1-2)

### Definition of Done: Dashboard shows real data from Firestore

- [ ] Daily calorie progress bar (consumed vs target)
- [ ] Macronutrient breakdown chart (protein / carbs / fat)
- [ ] Today's food log summary
- [ ] Quick-add food button
- [ ] Remaining calories counter
- [ ] Manual activity input (workout type + duration) — replaces Google Fit in MVP

---

## Phase 5 — Gemini Chatbot + Maps (Week 3, Days 3-7)

### Definition of Done: Chatbot responds with personalized advice, map shows nearby restaurants

### 5.1 Gemini AI Chatbot
- [ ] Chat UI (WhatsApp-style bubbles, typing indicator, quick replies)
- [ ] Backend `POST /api/chat` endpoint (Cloud Function)
- [ ] Fetch user context before every call:
  - Profile (age, weight, goal)
  - Today's food logs + total calories
  - Manual activity input
- [ ] Structured prompt engineering with user context
- [ ] Call Gemini API (`gemini-1.5-flash` — faster and cheaper than gemini-pro)
- [ ] Format response and display in UI
- [ ] Store conversation in Firestore `chats/{userId}`
- [ ] Debounce input (500ms) to prevent excessive API calls

### 5.2 Context-Aware Suggestions (Google Maps)
- [ ] Request browser geolocation
- [ ] If denied: show search-by-city fallback
- [ ] Google Maps API: fetch nearby restaurants (type=restaurant, keyword=healthy)
- [ ] Filter results by user dietary preference
- [ ] Display on embedded map + list view

---

## Phase 6 — Notifications, Polish & Stretch Goals (Week 4)

### 6.1 Smart Notifications (FCM)
- [ ] Firebase Cloud Messaging setup
- [ ] Cloud Function scheduler: meal reminders (breakfast 8am, lunch 12pm, dinner 7pm)
- [ ] Hydration reminder (every 2 hours)
- [ ] Daily summary notification

### 6.2 UI/UX Polish
- [ ] Mobile-first responsive design
- [ ] High contrast mode toggle
- [ ] Loading skeletons on all data-fetching components
- [ ] Empty states (no logs yet, no chat history)
- [ ] Toast notifications for user actions

### 6.3 Accessibility
- [ ] Voice input for food logging (Web Speech API)
- [ ] ARIA labels on all interactive elements
- [ ] Keyboard navigation support
- [ ] i18n setup (at minimum English + one additional language)

### 6.4 Google Fit (Stretch — only if OAuth verification completes)
- [ ] Connect Google Fit API
- [ ] Fetch steps + calories burned
- [ ] Replace manual activity input with real Fit data
- [ ] Adjust daily calorie target dynamically

---

## Phase 7 — Security, Testing & Deployment (Week 5-6)

### Definition of Done: App deployed, all tests pass, repo is submission-ready

### 7.1 Security Hardening
- [ ] Firestore rules: users can only read/write their own documents
- [ ] All API keys in environment variables — zero frontend exposure
- [ ] All Google API calls proxied through backend Cloud Functions
- [ ] Input validation + sanitization on every endpoint
- [ ] Rate limiting on `/api/chat` and `/api/nutrition` endpoints

### 7.2 Unit Testing
- [ ] BMR calorie calculation logic
- [ ] Edamam API response parser
- [ ] Gemini prompt builder function
- [ ] Firestore read/write helpers

### 7.3 Integration Testing
- [ ] Firebase Auth: signup, login, logout, session persistence
- [ ] Food log: create, read, delete
- [ ] Gemini chatbot: request → response → Firestore save
- [ ] Vision API: image → food label → Edamam lookup
- [ ] Maps API: location → restaurant results

### 7.4 Edge Cases
- [ ] Unrecognized food (Vision/NLP returns no match) → prompt manual entry
- [ ] Edamam returns no results → show "food not found" with manual calorie input
- [ ] Gemini API timeout → show error message, allow retry
- [ ] Location permission denied → fallback to city search
- [ ] Network offline → show cached data where possible

### 7.5 Deployment
- [ ] Deploy frontend to Firebase Hosting
- [ ] Deploy backend to Firebase Cloud Functions
- [ ] Set all env vars in Firebase project settings
- [ ] Test full user journey on production URL

### 7.6 GitHub & Documentation
- [ ] All code committed, repo is public
- [ ] No API keys, .env files, or debug logs in repo
- [ ] `README.md` written (vertical, approach, how it works, assumptions)
- [ ] `workflow.md` finalized
- [ ] `project-plan.md` finalized
- [ ] Inline code comments on all non-obvious logic

### 7.7 Final Submission Checklist
- [ ] Public GitHub repo URL ready
- [ ] README covers: vertical, approach, logic, assumptions
- [ ] All 6 Google services integrated and functional (Fit = stretch)
- [ ] Code quality, security, efficiency, testing, accessibility all addressed
- [ ] Production URL live and testable

---

## Folder Structure

```
smart-nutrition-assistant/
├── frontend/                    # Next.js app
│   ├── components/
│   │   ├── Auth/                # Login, Signup forms
│   │   ├── Dashboard/           # Calorie bar, macro chart
│   │   ├── FoodLog/             # Manual input, image upload, log list
│   │   ├── Chatbot/             # Chat UI, bubbles, quick replies
│   │   ├── Map/                 # Google Maps embed, restaurant list
│   │   └── Notifications/       # FCM permission, notification list
│   ├── pages/
│   │   ├── index.js             # Landing / Login
│   │   ├── onboarding.js        # Profile setup
│   │   ├── dashboard.js         # Main dashboard
│   │   ├── food-log.js          # Log food (text + image)
│   │   ├── chat.js              # Gemini chatbot
│   │   └── profile.js           # Edit profile
│   ├── lib/
│   │   ├── firebase.js          # Firebase config + init
│   │   ├── api.js               # Backend API call helpers
│   │   └── bmr.js               # Calorie calculation logic
│   └── styles/
│
├── backend/                     # Firebase Cloud Functions
│   ├── chat.js                  # Gemini API proxy
│   ├── vision.js                # Vision API proxy
│   ├── nlp.js                   # NLP API proxy
│   ├── nutrition.js             # Edamam API proxy (nutrition lookup)
│   ├── maps.js                  # Maps API proxy
│   └── notifications.js         # FCM scheduler
│
├── workflow.md
├── project-plan.md
├── README.md
└── .gitignore
```

---

## Tech Stack

| Layer | Technology | Notes |
|-------|-----------|-------|
| Frontend | Next.js (React) | |
| Backend | Firebase Cloud Functions (Node.js) | |
| Database | Firestore | |
| Auth | Firebase Authentication | |
| Hosting | Firebase Hosting | |
| Nutrition Data | Edamam Food API | Resolved dependency — not an assumption |
| AI Chatbot | Gemini API (gemini-1.5-flash) | Handles recommendations too |
| Vision | Google Cloud Vision API | Food detection from images |
| NLP | Google Cloud Natural Language API | Entity extraction from text |
| Location | Google Maps API | Nearby restaurant suggestions |
| Activity | Manual input (MVP) / Google Fit (stretch) | Fit requires OAuth verification |
| Notifications | Firebase Cloud Messaging | |

---

## Risk & Mitigation

| Risk | Impact | Mitigation |
|------|--------|-----------|
| Edamam food not found | Food log fails | Fallback: manual calorie input field |
| Vision API low confidence | Wrong food detected | Confidence threshold check + user confirmation |
| Gemini API latency | Poor chat UX | Typing indicator + async streaming |
| Google Fit OAuth delay | Blocks deployment | Moved to stretch goal, manual input in MVP |
| Firestore cost | Budget overrun | Efficient queries, pagination, caching |
| API rate limits | Feature breaks | Debounce, cache, exponential backoff |
| No training data for ML | Vertex AI unusable | Gemini prompt-based recommendations instead |
