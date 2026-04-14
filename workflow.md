# 🥗 Smart Nutrition Assistant — Workflow Documentation

## 📌 Problem Statement

Individuals often struggle to make healthy food choices due to lack of awareness, time constraints, and poor tracking of eating habits. This solution leverages AI, user behavior, and contextual data to provide personalized, actionable nutrition guidance.

---

## �� Vertical

**HealthTech + AI + Data-Driven Personalization**

---

## 🧠 Core Idea

A smart system that:
- Tracks user eating habits
- Analyzes food choices using AI
- Provides personalized recommendations
- Adapts based on behavior, location, and health goals

---

## 🏗️ System Architecture Overview

```
Frontend (React / Next.js)
         ↓
Firebase Authentication
         ↓
Backend APIs (Node.js / Firebase Functions)
         ↓
Firestore Database
         ↓
Google Services + AI Layer
         ↓
Recommendation Engine
```

---

## 🔐 Authentication & User Management

### Firebase Authentication
- Email/Password login
- Google Sign-In (OAuth)
- Session management

### Workflow
1. User signs up / logs in
2. Firebase generates UID
3. User profile stored in Firestore

---

## 🗄️ Database Design (Firestore)

### Collection: `users`
```json
{
  "userId": "string",
  "name": "string",
  "age": "number",
  "weight": "number",
  "height": "number",
  "dietaryPreference": "string",
  "healthGoal": "weight_loss | muscle_gain | maintenance"
}
```

### Collection: `foodLogs`
```json
{
  "userId": "string",
  "timestamp": "timestamp",
  "foodItems": [],
  "calories": "number",
  "nutrients": {}
}
```

### Collection: `recommendations`
```json
{
  "userId": "string",
  "suggestedMeals": [],
  "tips": [],
  "generatedAt": "timestamp"
}
```

### Collection: `chats`
```json
{
  "userId": "string",
  "messages": [
    {
      "role": "user | assistant",
      "text": "string",
      "timestamp": "timestamp"
    }
  ]
}
```

---

## ⚙️ Google Services Used

| # | Service | Purpose |
|---|---------|---------|
| 1 | Firebase (Auth + Firestore + Hosting) | Authentication, real-time DB, frontend hosting |
| 2 | Google Maps API | Detect nearby healthy restaurants, location-based suggestions |
| 3 | Google Cloud Vision API | Scan food images, detect food items automatically |
| 4 | Google Cloud Natural Language API | Analyze food descriptions, extract nutritional intent |
| 5 | Google Fit API | Track activity level, adjust calorie recommendations |
| 6 | Vertex AI | Personalized recommendation engine, predict eating habits |
| 7 | Gemini API | Conversational AI chatbot for real-time nutrition advice |

---

## 🔄 Detailed Workflows

---

### 🧩 Workflow 1: User Onboarding

```
User visits app
      ↓
Register via Firebase Auth (Email / Google OAuth)
      ↓
Input profile data:
  - Age, weight, height
  - Health goal (weight loss / muscle gain / maintenance)
  - Dietary preference (vegan, keto, etc.)
      ↓
Data stored in Firestore → users/{userId}
      ↓
Initial daily calorie requirement calculated
      ↓
Dashboard loaded
```

---

### 🍽️ Workflow 2: Food Logging

#### Option A — Manual Input
```
User enters food name (text)
      ↓
NLP API (Cloud Natural Language) processes input
      ↓
Extracts: food type, calories, nutrients
      ↓
Result stored in Firestore → foodLogs/{logId}
```

#### Option B — Image Upload
```
User uploads food photo
      ↓
Google Cloud Vision API detects food items
      ↓
Backend maps detected items to nutrition database
      ↓
Calories + nutrients calculated
      ↓
Result stored in Firestore → foodLogs/{logId}
```

---

### 📍 Workflow 3: Context-Aware Suggestions

```
User location fetched via Maps API
      ↓
System identifies nearby food options
      ↓
Filter by:
  - Healthy options
  - User dietary preference
      ↓
Suggest:
  - Nearby restaurants
  - Recommended meals from those locations
```

---

### 🤖 Workflow 4: AI Recommendation Engine

```
Fetch user history from Firestore
      ↓
Analyze:
  - Eating patterns
  - Calorie trends
  - Nutritional gaps
      ↓
Vertex AI model processes data
      ↓
Predict next meal recommendation
      ↓
Generate:
  - Personalized meal plans
  - Alerts (e.g., "Too much sugar today")
  - Weekly nutrition summary
```

---

### 🏃 Workflow 5: Activity Integration

```
Fetch activity data from Google Fit API
      ↓
Analyze:
  - Steps taken
  - Calories burned
  - Workout type
      ↓
Adjust daily calorie allowance dynamically
      ↓
Provide targeted suggestions:
  - High protein meals if workout detected
  - Light meals on rest days
```

---

### 🔔 Workflow 6: Smart Notifications

```
Backend scheduler triggers (Cloud Functions)
      ↓
Firebase Cloud Messaging (FCM) sends push notifications
      ↓
Notification types:
  - Meal reminders (breakfast / lunch / dinner)
  - Hydration alerts
  - Daily health tips
  - Goal progress updates
```

---

### 💬 Workflow 7: AI Chatbot (Gemini Integration)

```
User opens chatbot UI
      ↓
React Chat Component loads
      ↓
User sends query:
  e.g. "What should I eat for dinner?"
       "I had pizza today, is it bad?"
       "Suggest a diet for weight loss"
      ↓
Backend fetches user context from Firestore:
  - Profile (age, weight, goals)
  - Recent food logs
  - Activity level
      ↓
Prompt engineered with user context:

  "You are a professional nutrition assistant.
   User Details:
     - Age: 22
     - Goal: Weight Loss
     - Recent Food: Pizza, Coke
   User Question: What should I eat for dinner?
   Provide: healthy recommendation, calorie-aware suggestion, short explanation."

      ↓
Gemini API called with structured prompt
      ↓
Response cleaned and formatted
      ↓
Displayed in chat UI (bubbles, emojis, bullets)
      ↓
Conversation stored in Firestore → chats/{userId}
```

---

## 🧠 Recommendation Logic

| Input | Output |
|-------|--------|
| User profile (age, weight, goal) | Personalized meal suggestions |
| Food logs (history) | Health alerts & pattern analysis |
| Activity level (Google Fit) | Adjusted calorie targets |
| Location (Maps API) | Nearby healthy restaurant suggestions |
| Time of day | Contextual meal recommendations |

---

## 🧠 Smart Chatbot Features

### �� 1. Personalized Meal Suggestions
- Based on remaining daily calorie intake
- Aligned with user health goals

### ⚠️ 2. Real-Time Health Feedback
- Detects unhealthy patterns
- Warns user: *"High sugar intake today"*

### 📊 3. Daily Summary
- *"You consumed 1800 kcal today"*
- *"Protein intake is low — consider adding eggs or lentils"*

### 🧠 4. Behavioral Coaching
- Habit improvement suggestions
- Motivational tips and streaks

---

## 🔗 Gemini API Integration (Node.js)

```js
import express from "express";
import fetch from "node-fetch";

const app = express();
app.use(express.json());

app.post("/chat", async (req, res) => {
  const { message, userData } = req.body;

  const prompt = `You are a professional nutrition assistant.
User goal: ${userData.goal}
Age: ${userData.age}
Recent food: ${userData.recentFood}
User question: ${message}
Provide a healthy, calorie-aware recommendation with a short explanation.`;

  const response = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.GEMINI_API_KEY}`,
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
      }),
    }
  );

  const data = await response.json();
  res.json(data);
});
```

> ⚠️ Never expose `GEMINI_API_KEY` on the frontend. Always proxy through a backend Cloud Function.

---

## 🔐 Security Considerations

- Firebase Authentication for all protected routes
- Firestore security rules restrict data access per `userId`
- API keys stored in environment variables (never in frontend)
- Backend proxy for all third-party API calls
- Input validation on all API endpoints
- HTTPS enforced for all communications

---

## ⚡ Efficiency Strategies

- Firestore indexing for fast compound queries
- Cache frequent recommendations (avoid redundant AI calls)
- Lazy load Vision and NLP APIs (only triggered when needed)
- Debounce chatbot input to limit Gemini API calls
- Store chat history in Firestore to avoid re-fetching

---

## 🧪 Testing Strategy

| Type | Scope |
|------|-------|
| Unit Testing | Individual API endpoints |
| Integration Testing | Firebase + Google API interactions |
| UI Testing | React components (chat, food log, dashboard) |
| Edge Cases | Invalid food input, empty logs, API failures, network errors |

---

## ♿ Accessibility Features

- Voice input for food logging (Speech-to-Text API)
- High contrast UI mode
- Simple, intuitive navigation
- Multi-language support
- Screen reader compatible components

---

## 🎨 Frontend UI Features

- Chat bubbles (WhatsApp-style)
- Typing indicator while Gemini processes
- Suggested quick replies:
  - "Healthy breakfast ideas"
  - "Low calorie snacks"
  - "My daily summary"
- Food log history with visual charts
- Calorie progress bar (daily goal tracker)

---

## 🧾 Assumptions

- Users have smartphones with internet access
- Food nutrition database mapping is available
- Google APIs are properly configured with valid keys
- Users provide reasonably accurate input data

---

## 🚀 Future Enhancements

- Wearable device integration (Fitbit, Apple Watch)
- AI chatbot nutritionist with memory across sessions
- Social features (share meals, community challenges)
- Gamification (health score, streaks, badges)
- Voice-enabled chatbot (Speech-to-Text + Text-to-Speech)
- Emotion-aware responses based on user sentiment
- AI-generated weekly diet plans (PDF export)

---

## 📌 Conclusion

This system leverages AI, user behavior, and contextual inputs to create a personalized, scalable, and intelligent nutrition assistant. By integrating multiple Google services — Firebase, Maps, Vision, NLP, Fit, Vertex AI, and Gemini — it ensures real-time, secure, and highly personalized performance.

With Gemini chatbot integration, the system becomes conversational, intelligent, and deeply engaging — significantly boosting user experience, AI capability, and overall system value.
