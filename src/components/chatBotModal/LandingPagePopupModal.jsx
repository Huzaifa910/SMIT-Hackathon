import React, { useState } from "react";
import { X, Copy, Eye } from "lucide-react";

const LandingPreviewModal = ({ html, onClose }) => {
  const [showCode, setShowCode] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(html);
    alert("Landing page code copied!");
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl w-11/12 md:w-3/4 lg:w-1/2 overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="flex justify-between items-center px-5 py-3 border-b">
          <h2 className="font-semibold text-lg">Landing Page Preview</h2>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowCode((prev) => !prev)}
              className="flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-700 rounded-full hover:bg-blue-200"
            >
              {showCode ? <Eye size={16} /> : "<>"} {showCode ? "Preview" : "Code"}
            </button>
            <button
              onClick={onClose}
              className="p-1.5 hover:bg-gray-100 rounded-full transition"
            >
              <X />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-4 bg-gray-50 max-h-[80vh] overflow-auto">
          {showCode ? (
            <div className="relative">
              <button
                onClick={handleCopy}
                className="absolute top-2 right-2 text-xs px-3 py-1 bg-blue-600 text-white rounded-full hover:bg-blue-700"
              >
                <Copy size={14} className="inline mr-1" /> Copy
              </button>
              <pre className="bg-gray-900 text-green-300 text-xs md:text-sm rounded-lg p-4 overflow-auto whitespace-pre-wrap">
                {html}
              </pre>
            </div>
          ) : (
            <iframe
              title="landing-preview"
              srcDoc={html}
              className="w-full h-[70vh] rounded-lg border"
              sandbox="allow-same-origin allow-forms allow-popups"
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default LandingPreviewModal;
