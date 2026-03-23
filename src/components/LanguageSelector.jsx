import React from "react";
import { LANGUAGE_VERSIONS } from "../constants/languages.js";

const languages = Object.entries(LANGUAGE_VERSIONS);

const LanguageSelector = ({ language, onSelect }) => {
  return (
    <div className="flex items-center space-x-3">
      <label className="text-gray-300 text-sm font-semibold">Language:</label>
      <select
        value={language}
        onChange={(e) => onSelect(e.target.value)}
        className="bg-[#1e1e1e] text-gray-200 text-sm rounded-md px-3 py-2 outline-none border border-gray-700 focus:border-blue-500 transition-colors cursor-pointer min-w-[150px]"
      >
        {languages.map(([lang, version]) => (
          <option key={lang} value={lang}>
            {lang === "cpp" ? "C++" : lang.charAt(0).toUpperCase() + lang.slice(1)}
          </option>
        ))}
      </select>
    </div>
  );
};

export default LanguageSelector;
