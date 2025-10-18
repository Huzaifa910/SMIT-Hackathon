import React, { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { Menu, Bell, User, Send, Loader2, LogOut } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { GoogleGenAI } from "@google/genai";
import styles from "./dashboard.module.css";

const Dashboard = () => {
  const [userPrompt, setUserPrompt] = useState("");
  const [messages, setMessages] = useState([]); // conversation messages
  const [loading, setLoading] = useState(false);
  const [generatedResult, setGeneratedResult] = useState([]); // array of startups
  const [landingHtml, setLandingHtml] = useState(""); // generated landing page html string
  const [showPreview, setShowPreview] = useState(false);


  const navigate = useNavigate();
  const handleProfileClick = () => navigate("/profile");

  const makeResultToPrompt = async () => {
    if (!userPrompt.trim()) return;

    // add user message in chat
    const newUserMessage = { role: "user", text: userPrompt };
    setMessages((prev) => [...prev, newUserMessage]);
    setUserPrompt("");
    setLoading(true);
    setGeneratedResult([]);
    setLandingHtml("");
    setShowPreview(false);

    const ai = new GoogleGenAI({
      apiKey: "AIzaSyD-2no60Gwuhl-LA9otwtztNcDtMpn-jeM",
    });

    // system prompt forces JSON + landing_page field containing responsive inline HTML+CSS
    const systemPrompt = `
You are a professional startup idea generator chatbot. The user will give a short idea.
Produce 4-5 unique startup ideas and ALSO generate a single responsive landing page (HTML + inline CSS) preview that could showcase the top idea.

Return a SINGLE valid JSON object ONLY, with this exact structure:

{
  "startups": [
    { "name": "...", "tagline": "...", "pitch": "..." }
  ],
  "landing_page": "<!doctype html>... full HTML string here ... (inline CSS, responsive, NO external scripts or external resources) ..."
}

Rules for "landing_page":
- The HTML must be a complete, self-contained document (<!doctype html><html>...).
- Use inline CSS (inside <style> in the head). Do NOT reference external CSS or JS files.
- Keep it responsive (mobile-first). Use simple layout: hero with name + tagline + CTA, features section with 3 cards, footer.
- Do NOT include any <script> tags or remote images. Use plain HTML/CSS only.
- Keep the HTML size moderate (not huge). Use placeholder text for images (e.g., CSS gradient boxes).
- The landing_page should present the first startup (startups[0]) as the showcased product (use its name, tagline, pitch).
- Do NOT include any additional explanation outside the JSON.

User Input: ${newUserMessage.text}
`;

    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: systemPrompt,
      });

      // get raw text
      const text = response.text ?? response.text;
      let json = null;

      // try parse with some fallbacks (strip triple-backticks, etc.)
      try {
        json = JSON.parse(
          text
            .replace(/```json/g, "")
            .replace(/```/g, "")
            .trim()
        );
      } catch (e) {
        // try to extract first {...} substring
        const match =
          text.match(/\{[\s\S]*\}\s*$/) || text.match(/\{[\s\S]*\}/);
        if (match) {
          try {
            json = JSON.parse(match[0]);
          } catch (e2) {
            console.warn("Failed to parse JSON from AI response", e2);
          }
        }
      }

      if (!json) {
        // fallback: inform user in chat
        const errMsg =
          "⚠️ Unable to parse structured JSON from AI. Please try again or rephrase.";
        setMessages((prev) => [...prev, { role: "ai", text: errMsg }]);
        setGeneratedResult([]);
        setLandingHtml("");
      } else {
        // extract startups array and landing_page
        const startups = Array.isArray(json.startups) ? json.startups : [];
        const landing =
          typeof json.landing_page === "string" ? json.landing_page : "";

        setGeneratedResult(startups);
        setLandingHtml(landing);

        // create pretty chat-style AI message summarizing results
        const formattedResponse =
          startups.length > 0
            ? startups
                .map(
                  (s, i) =>
                    `💡 *Startup ${i + 1}*\n\nName: ${s.name}\nTagline: ${
                      s.tagline
                    }\nPitch: ${s.pitch}`
                )
                .join("\n\n")
            : "Sorry, no startup ideas were produced.";

        // push ai message to conversation
        setMessages((prev) => [
          ...prev,
          { role: "ai", text: formattedResponse },
        ]);
      }
    } catch (err) {
      console.error("Error generating startup ideas:", err);
      setMessages((prev) => [
        ...prev,
        { role: "ai", text: "⚠️ Something went wrong. Please try again." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const logoutHandler = () =>{
    localStorage.removeItem("uid")
    navigate("/login")
  }

  return (
    <div className={styles.dashboardContainer} style={{ paddingBottom: 110 }}>
      {/* Navbar */}
      <header className={styles.navbar}>
        <div className={styles.leftSection}>
          <Menu className={styles.icon} />
          <h1 className={styles.title}>PitchCraft - Tumhara AI Startup Partner</h1>
        </div>
        <div className={styles.rightSection}>
          <LogOut className={styles.icon} onClick={logoutHandler}/>
          <div className={styles.profileCircle} onClick={handleProfileClick}>
            <User className={styles.userIcon} />
          </div>
        </div>
      </header>

      {/* Main Body */}
      <div className={styles.mainBody}>
        {/* Sidebar */}
        <aside className={styles.sidebar}>
          <h2 className={styles.sidebarHeading}>Navigation</h2>
          <nav className={styles.navLinks}>
            <a href="#">🏠 Library</a>
            <a href="#">📊 New Project</a>
            <a href="#">⚙️ Settings</a>
          </nav>
        </aside>

        {/* Chat Content */}
        <main className={`${styles.content} flex flex-col justify-between`}>
          {/* Messages list */}
          <div
            className="flex flex-col space-y-4 overflow-y-auto h-[68vh] p-4 bg-gray-50 rounded-xl shadow-inner"
            style={{ scrollBehavior: "smooth" }}
          >
            <AnimatePresence>
              {messages.map((msg, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.22 }}
                  className={`flex ${
                    msg.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[72%] p-3 rounded-2xl whitespace-pre-line ${
                      msg.role === "user"
                        ? "bg-blue-600 text-white rounded-br-none"
                        : "bg-gray-200 text-gray-800 rounded-bl-none"
                    }`}
                  >
                    {msg.text}
                  </div>
                </motion.div>
              ))}

              {loading && (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex justify-start"
                >
                  <div className="bg-gray-200 text-gray-800 rounded-2xl rounded-bl-none p-3 flex items-center space-x-2">
                    <Loader2 className="animate-spin w-5 h-5" />
                    <span>Thinking...</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Summary row: show quick controls when results exist */}
            {!loading && generatedResult.length > 0 && (
              <div className="mt-2 flex items-center justify-between gap-2">
                <div className="text-sm text-gray-600">
                  ✅ Generated {generatedResult.length} startup ideas.
                </div>
                <div className="flex items-center gap-2">
                  {landingHtml && (
                    <button
                      className="text-sm px-3 py-1 bg-blue-600 text-white rounded-full shadow"
                      onClick={() => setShowPreview((s) => !s)}
                    >
                      {showPreview ? "Hide Code" : "Show Landing Code"}
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Landing page preview (iframe) */}
          {/* Modal for Showing Landing Page Code */}
          {showPreview && landingHtml && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white rounded-xl shadow-2xl w-[95%] md:w-[80%] lg:w-[70%] max-h-[90vh] flex flex-col overflow-hidden">
                {/* Header */}
                <div className="flex justify-between items-center p-4 border-b">
                  <h2 className="text-lg font-semibold text-gray-800">
                    Generated Landing Page Code
                  </h2>
                  <button
                    className="text-gray-500 hover:text-gray-800"
                    onClick={() => setShowPreview(false)}
                  >
                    ✕
                  </button>
                </div>

                {/* Code Content */}
                <div className="flex-1 overflow-auto bg-gray-50 p-4">
                  <pre className="bg-gray-900 text-green-300 text-sm p-4 rounded-lg overflow-x-auto whitespace-pre-wrap">
                    {landingHtml}
                  </pre>
                </div>

                {/* Footer - Copy Button */}
                <div className="p-4 border-t flex justify-end">
                  <button
                    onClick={() => navigator.clipboard.writeText(landingHtml)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 shadow"
                  >
                    Copy Code
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Fixed Input Bar */}
          <div className="fixed bottom-0 left-0 w-full bg-white border-t shadow-lg p-4 flex items-center justify-center">
            <div className="flex items-center gap-2 w-full max-w-4xl">
              <input
                type="text"
                className="flex-grow border border-gray-300 rounded-full px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Type your startup idea (e.g., 'food delivery for students')"
                value={userPrompt}
                onChange={(e) => setUserPrompt(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && makeResultToPrompt()}
              />
              <button
                className="bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-full transition shadow"
                onClick={makeResultToPrompt}
                disabled={loading}
              >
                {loading ? (
                  <Loader2 className="animate-spin" />
                ) : (
                  <Send size={18} />
                )}
              </button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
