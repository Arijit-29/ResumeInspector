import express, { Request, Response } from "express";
import multer from "multer";
import dotenv from "dotenv";
import cors from "cors";
import pdf from "pdf-parse-new";
import mongoose from "mongoose";
import { OAuth2Client } from "google-auth-library";
import Jwt from "jsonwebtoken";
import { analyzeResume, HTTP_STATUS_CODE } from "./utils/analyzer";
import { uploadPdfToCloudinary } from "./utils/cloudinary";
import { User } from "./models/User";
import { Analysis } from "./models/Analysis";
import { requireAuth, AuthRequest } from "./middleware/auth";
dotenv.config();
const app = express();
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const PORT = process.env.PORT || 3000;
const FRONTEND_BASE_URI =
  process.env.FRONTEND_BASE_URI || "http://localhost:5173";
if (!GEMINI_API_KEY) {
  throw new Error("GEMINI_API_KEY is not set in .env");
}
app.use(express.json());
app.use(
  cors({
    origin: FRONTEND_BASE_URI,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  }),
);
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
});
mongoose
  .connect(process.env.MONGO_URI as string)
  .then(() => console.log("📦 Connected to MongoDB"))
  .catch((err) => console.error("MongoDB connection error:", err));
const googleClient = new OAuth2Client(process.env.CLIENT_ID);
app.post("/api/auth/google", async (req: Request, res: Response) => {
  const { credential } = req.body;
  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.CLIENT_ID,
    });
    const payload = ticket.getPayload();
    if (!payload || !payload.email) throw new Error("Invalid Google Token");
    let user = await User.findOne({ googleId: payload.sub });
    if (!user) {
      user = await User.create({
        googleId: payload.sub,
        email: payload.email,
        name: payload.name,
        picture: payload.picture,
      });
    }
    const token = Jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET as string,
      {
        expiresIn: "7d",
      },
    );
    res.json({ success: true, token, user });
  } catch (error) {
    res.status(401).json({ success: false, error: "Authentication failed" });
  }
});
app.get("/", (req, res) => {
  res.send("hii");
});
app.post(
  "/api/analyze-resume",
  requireAuth,
  upload.single("resume"),
  async (req: AuthRequest, res: Response) => {
    const file = req.file;
    const jobDescription = req.body.jobDescription?.trim();

    if (!file) {
      return res
        .status(HTTP_STATUS_CODE.BAD_REQUEST)
        .json({ success: false, error: "PDF file is required" });
    }

    if (file.mimetype !== "application/pdf") {
      return res
        .status(HTTP_STATUS_CODE.BAD_REQUEST)
        .json({ success: false, error: "Only PDF files are supported." });
    }
    try {
      const resumeText: string = (await pdf(file.buffer)).text;
      if (!resumeText || resumeText.trim().length < 50) {
        return res.status(HTTP_STATUS_CODE.BAD_REQUEST).json({
          success: false,
          error: "Could not extract enough text from the PDF.",
        });
      }
      const [pdfUrl, response] = await Promise.all([
        uploadPdfToCloudinary(file.buffer, file.originalname),
        analyzeResume({
          resumeText,
          jobDescription,
          apiKey: GEMINI_API_KEY,
        }),
      ]);
      let parsed;
      try {
        const cleanedResponse = response
          ? response
              .replace(/```json/gi, "")
              .replace(/```/g, "")
              .trim()
          : "{}";
        parsed = cleanedResponse ? JSON.parse(cleanedResponse) : null;
        console.log("Parsed AI result:", parsed);
      } catch {
        console.error("❌ Failed to parse AI JSON. Raw response was:\n", response);
        throw new Error("Invalid AI JSON response");
      }
      if (parsed && parsed.is_valid_resume === false) {
        return res.status(HTTP_STATUS_CODE.BAD_REQUEST).json({
          success: false,
          error:
            "The uploaded document does not appear to be a valid resume. Please upload a real resume or CV.",
        });
      }
      const newAnalysis = await Analysis.create({
        userId: req.userId,
        pdfUrl,
        jobDescription,
        ...parsed,
      });
      res.json({
        success: true,
        data: newAnalysis,
      });
    } catch (error) {
      console.error("🔥 SERVER CRASHED HERE:", error);
      res.status(HTTP_STATUS_CODE.INTERNAL_SERVER_ERROR).json({
        success: false,
        error: `Failed to process PDF: ${error instanceof Error ? error?.message : "Unknown error"}`,
      });
    }
  },
);
app.listen(PORT, () => {
  console.log(`🚀 Server started successfully at port no. ${PORT}...`);
});
