# 📄 ResumeInspector - AI-Powered Resume Analyzer

An intelligent, full-stack web application that allows users to upload their resumes (PDFs) and receive instant, AI-generated ATS compatibility scores, skill gap analysis, and actionable feedback using Google's Gemini 2.5 Flash model.

---

## ✨ Features

* **🔐 Secure Authentication:** Seamless Google OAuth 2.0 login integration.
* **🧠 AI Analysis:** Powered by Gemini 2.5 Flash to extract and analyze resume text against optional job descriptions.
* **📊 Detailed Insights:** Returns an overall summary, seniority level detection, ATS score, matched/missing skills, strengths, weaknesses, and improvement suggestions.
* **☁️ Cloud Storage:** Securely uploads and stores PDF resumes using Cloudinary.
* **💾 Persistent History:** Saves user profiles and analysis history using MongoDB.
* **📱 Responsive Design:** A clean, mobile-first UI built with React and Tailwind CSS.
* **🚦 Graceful Error Handling:** Automatically handles and informs users of AI rate limits.

---

## 🛠️ Tech Stack

**Frontend (Deployed on Vercel):**
* React (Vite)
* Tailwind CSS
* `@react-oauth/google` (Authentication)
* `lucide-react` (Icons)

**Backend (Deployed on Render):**
* Node.js & Express (TypeScript)
* MongoDB & Mongoose (Database)
* `@google/genai` (Gemini AI Integration)
* Cloudinary (PDF Storage)
* `multer` & `pdf-parse-new` (File handling & text extraction)
* `jsonwebtoken` (Custom session management)

---

## 💻 Getting Started (Local Development)

### Prerequisites
Make sure you have the following credentials ready:
* [Node.js](https://nodejs.org/) (v18 or higher)
* [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) Connection String
* [Cloudinary](https://cloudinary.com/) API Keys (Must allow PDF delivery in security settings)
* [Google Cloud Console](https://console.cloud.google.com/) OAuth Client ID
* [Google AI Studio](https://aistudio.google.com/) Gemini API Key

### 1. Clone the repository
\`\`\`bash
git clone https://github.com/Arijit-29/ResumeInspector.git
cd resume-inspector
\`\`\`

### 2. Backend Setup
Navigate to the server directory, install dependencies, and set up your environment variables.

\`\`\`bash
cd server
npm install
\`\`\`

Create a `.env` file in the `server` directory:
\`\`\`env
PORT=3000
FRONTEND_BASE_URI=http://localhost:5173
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/resume-inspector
GEMINI_API_KEY=your_gemini_api_key

# Google OAuth & Security
CLIENT_ID=your_google_client_id.apps.googleusercontent.com
JWT_SECRET=your_super_secret_jwt_key

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
\`\`\`

Start the backend server:
\`\`\`bash
npm run dev
\`\`\`

### 3. Frontend Setup
Open a new terminal, navigate to the client directory, install dependencies, and set up your environment variables.

\`\`\`bash
cd client
npm install
\`\`\`

Create a `.env` file in the `client` directory:
\`\`\`env
VITE_API_URL=http://localhost:3000
VITE_GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com
\`\`\`

Start the frontend development server:
\`\`\`bash
npm run dev
\`\`\`

---

## 📡 API Endpoints

### Authentication
* `POST /api/auth/google` - Verifies Google credential token and returns a custom JWT and user profile.

### Analysis
* `POST /api/analyze-resume` - (Protected Route) Accepts `multipart/form-data` containing a `resume` (PDF) and optional `jobDescription`. Returns the AI-generated JSON analysis, uploads the PDF to Cloudinary, and saves the record to MongoDB.

---

## 🤝 Contributing
Contributions, issues, and feature requests are welcome! 
1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License
This project is licensed under the MIT License.
