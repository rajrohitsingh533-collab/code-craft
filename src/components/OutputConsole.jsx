import React, { useState, useEffect } from 'react';

const OutputConsole = ({ output, isError, isLoading, isHtmlMode, htmlContent, language }) => {
  const [activeTab, setActiveTab] = useState('TERMINAL');

  // Automatically switch tabs based on context
  useEffect(() => {
    if (isHtmlMode) setActiveTab('BROWSER');
    else setActiveTab('TERMINAL');
  }, [isHtmlMode, isLoading]);

  return (
    <div className="w-full h-full flex flex-col bg-[#1e1e1e] border-t border-gray-800">
      {/* Terminal Tabs (VS Code Style) */}
      <div className="flex items-center bg-[#1e1e1e] border-b border-gray-800 text-[11px] font-medium tracking-wide">
        <button onClick={() => setActiveTab('PROBLEMS')} className={`px-4 py-2 uppercase ${activeTab === 'PROBLEMS' ? 'text-gray-100 border-b border-blue-500' : 'text-gray-500 hover:text-gray-300'}`}>Problems</button>
        <button onClick={() => setActiveTab('OUTPUT')} className={`px-4 py-2 uppercase ${activeTab === 'OUTPUT' ? 'text-gray-100 border-b border-blue-500' : 'text-gray-500 hover:text-gray-300'}`}>Output</button>
        <button onClick={() => setActiveTab('TERMINAL')} className={`px-4 py-2 uppercase ${activeTab === 'TERMINAL' ? 'text-gray-100 border-b border-blue-500' : 'text-gray-500 hover:text-gray-300'}`}>Terminal</button>
        {isHtmlMode && (
          <button onClick={() => setActiveTab('BROWSER')} className={`px-4 py-2 uppercase flex items-center gap-2 ${activeTab === 'BROWSER' ? 'text-gray-100 border-b border-blue-500' : 'text-gray-500 hover:text-gray-300'}`}>
            <span className="w-2 h-2 rounded-full bg-green-500"></span> Live Browser
          </button>
        )}
      </div>
      
      {/* Tab Contents */}
      {activeTab === 'TERMINAL' && (
        <div className="flex-1 overflow-auto bg-[#1e1e1e] text-[13px] font-mono p-4">
          <div className="text-green-400 mb-1">
            <span className="text-blue-400">user@codecraft</span>:<span className="text-purple-400">~/workspace</span>$ {isLoading ? `npm run execute --lang=${language}` : ''}
          </div>
          {isLoading ? (
            <div className="text-gray-400 flex items-center">
              <span className="animate-pulse flex items-center gap-2">
                <svg className="animate-spin h-3 w-3 text-gray-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Processing...
              </span>
            </div>
          ) : (
            <div className={`${isError ? 'text-red-400' : 'text-gray-300'} whitespace-pre-wrap ml-1`}>
              {output || 'Compiler Terminal Ready. Click "Run Code" to execute.'}
              <div className="text-green-400 mt-2">
                <span className="text-blue-400">user@codecraft</span>:<span className="text-purple-400">~/workspace</span>$ 
                <span className="animate-pulse text-gray-400 ml-1">_</span>
              </div>
            </div>
          )}
        </div>
      )}
      
      {activeTab === 'OUTPUT' && (
        <div className="flex-1 overflow-auto bg-[#1e1e1e] text-[13px] font-mono p-4 text-gray-300">
           <pre className="whitespace-pre-wrap">{output || 'No build logs output to display.'}</pre>
        </div>
      )}

      {activeTab === 'BROWSER' && isHtmlMode && (
        <div className="flex-1 bg-[#1e1e1e] relative">
          <iframe 
            srcDoc={htmlContent || '<div style="font-family: sans-serif; height: 100vh; display: flex; align-items: center; justify-content: center; color: #888; background-color: #1e1e1e; margin: 0;">Click "Run Code" to render your HTML/Tailwind here.</div>'}
            title="output"
            sandbox="allow-scripts"
            className="w-full h-full border-none absolute inset-0 bg-[#1e1e1e]"
          />
        </div>
      )}
      
      {activeTab === 'PROBLEMS' && (
         <div className="flex-1 p-5 text-sm text-gray-400 font-mono">No problems have been detected in the workspace so far.</div>
      )}
    </div>
  );
};

export default OutputConsole;
