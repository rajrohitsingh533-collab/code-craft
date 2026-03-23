import React, { useState, useEffect } from 'react';
import CodeEditorWindow from './components/CodeEditorWindow.jsx';
import OutputConsole from './components/OutputConsole.jsx';
import LanguageSelector from './components/LanguageSelector.jsx';
import { executeCode } from './api/piston.js';
import { CODE_SNIPPETS } from './constants/languages.js';
import { Play, Download, Upload, Moon, Sun, FileCode2, FileJson, FileType2, Plus, X, FolderOpen, Terminal as TerminalIcon } from 'lucide-react';
import FileExplorer from './components/FileExplorer.jsx';

// ---- Custom Resizer Components (Bulletproof Vanilla React) ---- //

const HorizontalSplit = ({ left, right, defaultLeftWidth = 250, minLeftWidth = 20, showLeft = true }) => {
  const [leftWidth, setLeftWidth] = useState(defaultLeftWidth);

  const startDrag = (e) => {
    e.preventDefault();
    document.body.style.cursor = 'col-resize';
    
    const onMouseMove = (moveEvent) => {
      // Prevent it from pushing off the screen entirely
      const newWidth = Math.min(window.innerWidth - 100, Math.max(minLeftWidth, moveEvent.clientX));
      setLeftWidth(newWidth);
    };
    
    const onMouseUp = () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
      document.body.style.cursor = '';
    };
    
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  };

  if (!showLeft) {
    return <div className="flex h-full w-full">{right}</div>;
  }

  return (
    <div className="flex h-full w-full overflow-hidden">
      <div style={{ width: leftWidth }} className="h-full flex-shrink-0 overflow-hidden">
        {left}
      </div>
      <div 
        onMouseDown={startDrag} 
        className="w-1.5 bg-gray-800 hover:bg-blue-500 cursor-col-resize z-10 flex flex-col justify-center items-center group transition-colors flex-shrink-0"
      >
        <div className="w-0.5 h-8 bg-gray-500 group-hover:bg-white rounded-full"></div>
      </div>
      <div className="flex-1 min-w-0 h-full overflow-hidden">
        {right}
      </div>
    </div>
  );
};

const VerticalSplit = ({ top, bottom, defaultTopHeight = 400, minTopHeight = 100 }) => {
  const [topHeight, setTopHeight] = useState(defaultTopHeight);

  // We need to base the Y calculation on the top element's bounding box offset
  const startDrag = (e) => {
    e.preventDefault();
    document.body.style.cursor = 'row-resize';
    
    // Get the container offset from top of window
    const containerTop = e.currentTarget.parentElement.getBoundingClientRect().top;
    
    const onMouseMove = (moveEvent) => {
      const newHeight = Math.max(minTopHeight, moveEvent.clientY - containerTop);
      setTopHeight(newHeight);
    };
    
    const onMouseUp = () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
      document.body.style.cursor = '';
    };
    
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  };

  return (
    <div className="flex flex-col h-full w-full overflow-hidden">
      <div style={{ height: topHeight }} className="w-full flex-shrink-0 overflow-hidden">
        {top}
      </div>
      <div 
        onMouseDown={startDrag} 
        className="h-1.5 bg-gray-800 hover:bg-blue-500 cursor-row-resize z-10 flex justify-center items-center group transition-colors flex-shrink-0"
      >
        <div className="h-0.5 w-8 bg-gray-500 group-hover:bg-white rounded-full"></div>
      </div>
      <div className="flex-1 min-h-0 w-full overflow-hidden">
        {bottom}
      </div>
    </div>
  );
};

// ---- Main App Component ---- //

function App() {
  const [language, setLanguage] = useState('html');
  const [code, setCode] = useState(CODE_SNIPPETS['javascript']);
  const [output, setOutput] = useState('');
  const [htmlContent, setHtmlContent] = useState('');
  const [isError, setIsError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [theme, setTheme] = useState('vs-dark');

  const defaultWebFiles = [
    { path: 'index.html', type: 'file', language: 'html', content: CODE_SNIPPETS['html'] },
    { path: 'style.css', type: 'file', language: 'css', content: CODE_SNIPPETS['css'] },
    { path: 'script.js', type: 'file', language: 'javascript', content: CODE_SNIPPETS['js'] }
  ];

  const [webFiles, setWebFiles] = useState(defaultWebFiles);
  const [openTabs, setOpenTabs] = useState(['index.html', 'style.css', 'script.js']);
  const [activeWebTab, setActiveWebTab] = useState('index.html');

  // Load saved code on mount
  useEffect(() => {
    const savedCode = localStorage.getItem(`code-${language}`);
    if (savedCode && language !== 'html') setCode(savedCode);
    else if (language !== 'html') setCode(CODE_SNIPPETS[language] || "");

    const savedWeb = localStorage.getItem('web-project-files-v2');
    if (savedWeb && language === 'html') {
      try {
        const parsed = JSON.parse(savedWeb);
        if (Array.isArray(parsed)) setWebFiles(parsed);
        else setWebFiles(defaultWebFiles);
      } catch (e) {
        setWebFiles(defaultWebFiles);
      }
    } else if (language === 'html' && webFiles.length === 0) {
       setWebFiles(defaultWebFiles);
    }

    // Set up console interceptor listener for the Iframe
    const handleMessage = (event) => {
      if (event.data && event.data.type === 'console') {
         setOutput(prev => prev + `[${event.data.method.toUpperCase()}] ${event.data.data}\n`);
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [language]);

  const onSelectLanguage = (lang) => {
    setLanguage(lang);
  };

  const handleEditorChange = (value) => {
    if (language === 'html' && activeWebTab) {
      const newFiles = webFiles.map(f => f.path === activeWebTab ? { ...f, content: value } : f);
      setWebFiles(newFiles);
      localStorage.setItem('web-project-files-v2', JSON.stringify(newFiles));
    } else {
      setCode(value);
      localStorage.setItem(`code-${language}`, value);
    }
  };

  const runCode = async () => {
    setOutput(''); // Clear previous output
    setIsError(false);

    if (language === 'html') {
      try {
        const cssCombined = webFiles.filter(f => f.type === 'file' && f.path.endsWith('.css')).map(f => f.content).join('\n');
        const jsCombined = webFiles.filter(f => f.type === 'file' && f.path.endsWith('.js')).map(f => f.content).join('\n');
        const htmlFile = webFiles.find(f => f.path === 'index.html')?.content || '<h1>Missing index.html</h1>';

        if (!htmlFile.trim()) {
          setOutput('⚠️ Your index.html is empty. Add some HTML and try again.');
          setIsError(true);
          return;
        }

        const interceptorScript = `
          <script>
            const oLog = console.log; const oErr = console.error; const oWarn = console.warn;
            console.log = function(...args) { window.parent.postMessage({ type: 'console', method: 'log', data: args.join(' ') }, '*'); oLog.apply(console, args); };
            console.error = function(...args) { window.parent.postMessage({ type: 'console', method: 'error', data: args.join(' ') }, '*'); oErr.apply(console, args); };
            console.warn = function(...args) { window.parent.postMessage({ type: 'console', method: 'warn', data: args.join(' ') }, '*'); oWarn.apply(console, args); };
            window.onerror = function(msg, url, line) { window.parent.postMessage({ type: 'console', method: 'error', data: '❌ ' + msg + ' at line ' + line }, '*'); };
          </script>
        `;

        const combined = `
          <!DOCTYPE html>
          <html>
          <head>
            ${interceptorScript}
            <script src="https://cdn.tailwindcss.com"></script>
            <style>${cssCombined}</style>
          </head>
          <body>
            ${htmlFile}
            <script>${jsCombined}</script>
          </body>
          </html>
        `;
        setHtmlContent(combined);
        setOutput('✅ HTML rendered successfully. Switch to Live Browser tab to preview.');
      } catch (error) {
        setOutput(`❌ Failed to build HTML preview:\n${error.message}`);
        setIsError(true);
      }
      return;
    }

    if (!code || code.trim().length === 0) {
      setOutput('⚠️ No code to execute. Please write some code first.');
      setIsError(true);
      return;
    }

    setIsLoading(true);
    try {
      const { run } = await executeCode(language, code);
      setOutput(run.output);
      setIsError(run.code !== 0);
    } catch (error) {
      console.error(error);
      setOutput(`❌ Unexpected Error:\n${error.message || 'Unable to run code'}\n\nPlease try again.`);
      setIsError(true);
    } finally {
      setIsLoading(false);
    }
  };

  const openFile = (filename) => {
    if (!openTabs.includes(filename)) {
      setOpenTabs([...openTabs, filename]);
    }
    setActiveWebTab(filename);
  };

  const closeTab = (e, tab) => {
    e.stopPropagation();
    const newTabs = openTabs.filter(t => t !== tab);
    setOpenTabs(newTabs);
    if (activeWebTab === tab) {
      setActiveWebTab(newTabs.length > 0 ? newTabs[0] : null);
    }
  };

  const downloadCode = () => {
    try {
      let blob;
      let a = document.createElement('a');

      if (language === 'html') {
        const cssCombined = webFiles.filter(f => f.type === 'file' && f.path.endsWith('.css')).map(f => f.content).join('\n');
        const jsCombined = webFiles.filter(f => f.type === 'file' && f.path.endsWith('.js')).map(f => f.content).join('\n');
        const htmlFile = webFiles.find(f => f.path === 'index.html')?.content || '';
        
        if (!htmlFile.trim() && !cssCombined.trim() && !jsCombined.trim()) {
          setOutput('⚠️ Nothing to export. Your project files are empty.');
          setIsError(true);
          return;
        }

        const combined = `<!DOCTYPE html>\n<html>\n<head>\n  <script src="https://cdn.tailwindcss.com"></script>\n  <style>\n${cssCombined}\n  </style>\n</head>\n<body>\n${htmlFile}\n  <script>\n${jsCombined}\n  </script>\n</body>\n</html>`;
        blob = new Blob([combined], { type: 'text/html' });
        a.download = 'project.html';
      } else {
        if (!code || code.trim().length === 0) {
          setOutput('⚠️ Nothing to export. Write some code first.');
          setIsError(true);
          return;
        }
        blob = new Blob([code], { type: 'text/plain' });
        const extensions = { python: 'py', javascript: 'js', cpp: 'cpp', java: 'java' };
        a.download = "code." + (extensions[language] || 'txt');
      }
      
      const url = URL.createObjectURL(blob);
      a.href = url;
      a.click();
      URL.revokeObjectURL(url);
      setOutput('✅ File exported successfully!');
      setIsError(false);
    } catch (error) {
      setOutput(`❌ Export failed: ${error.message}`);
      setIsError(true);
    }
  };

  const uploadCode = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // File size validation (max 1MB)
    const MAX_FILE_SIZE = 1 * 1024 * 1024; // 1MB
    if (file.size > MAX_FILE_SIZE) {
      setOutput(`⚠️ File too large (${(file.size / 1024).toFixed(1)} KB)\nMaximum file size: 1 MB\n\nPlease use a smaller file.`);
      setIsError(true);
      event.target.value = '';
      return;
    }

    // Validate file extension
    const ext = file.name.split('.').pop().toLowerCase();
    const supportedExts = ['js', 'py', 'cpp', 'c', 'java', 'txt', 'html', 'css'];
    if (!supportedExts.includes(ext)) {
      setOutput(`⚠️ Unsupported file type: .${ext}\n\nSupported types: ${supportedExts.map(e => '.'+e).join(', ')}`);
      setIsError(true);
      event.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => {
      setOutput(`❌ Failed to read file: ${file.name}\n\nThe file may be corrupted or unreadable.`);
      setIsError(true);
    };
    reader.onload = (e) => {
      try {
        const content = e.target.result;
        const detectedLang = ext === 'py' ? 'python' : ext === 'java' ? 'java' : (ext === 'cpp' || ext === 'c') ? 'cpp' : ext === 'js' ? 'javascript' : ext === 'html' ? 'html' : ext === 'css' ? 'css' : 'javascript';

        if (['html', 'css', 'javascript'].includes(detectedLang) && language === 'html') {
            if (!webFiles.find(f => f.path === file.name)) {
              const newFile = { path: file.name, type: 'file', language: detectedLang, content };
              setWebFiles([...webFiles, newFile]);
              setOpenTabs([...openTabs, file.name]);
            } else {
               setWebFiles(webFiles.map(f => f.path === file.name ? { ...f, content } : f));
               if (!openTabs.includes(file.name)) setOpenTabs([...openTabs, file.name]);
            }
            setActiveWebTab(file.name);
            setOutput(`✅ Imported "${file.name}" into your workspace.`);
        } else {
           const finalLang = (detectedLang === 'css' || detectedLang === 'html') ? 'html' : detectedLang;
           setLanguage(finalLang);
           if (finalLang !== 'html') setCode(content);
           setOutput(`✅ Imported "${file.name}" as ${finalLang.charAt(0).toUpperCase() + finalLang.slice(1)}.`);
        }
        setIsError(false);
      } catch (error) {
        setOutput(`❌ Failed to process file: ${error.message}`);
        setIsError(true);
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  const getFileIcon = (filename) => {
    if (filename.endsWith('.js')) return <FileJson size={14} className="text-yellow-400"/>;
    if (filename.endsWith('.css')) return <FileType2 size={14} className="text-blue-400"/>;
    return <FileCode2 size={14} className="text-orange-400"/>;
  };

  // Build the three UI sections
  const sidebarSection = (
    <div className="bg-[#191919] flex flex-col h-full overflow-hidden">
      <FileExplorer 
        files={webFiles} 
        setFiles={(files) => { setWebFiles(files); localStorage.setItem('web-project-files-v2', JSON.stringify(files)); }} 
        onOpenFile={openFile} 
        activeFile={activeWebTab} 
      />
    </div>
  );

  const editorSection = (
    <div className="flex flex-col h-full bg-[#1e1e1e] overflow-hidden">
      {/* File Tabs for Web Mode */}
      {language === 'html' && (
        <div className="flex bg-[#1e1e1e] border-b border-gray-800 overflow-x-auto select-none no-scrollbar flex-shrink-0">
          {openTabs.length === 0 && <div className="px-4 py-2 text-sm text-gray-500 italic">No files open</div>}
          {openTabs.map(tab => (
            <div 
              key={tab} 
              onClick={() => openFile(tab)} 
              className={`group flex items-center space-x-2 px-3 py-2 text-sm transition cursor-pointer border-r border-gray-800 min-w-max ${activeWebTab === tab ? 'bg-[#1e1e1e] text-white border-t-2 border-blue-500' : 'text-gray-400 bg-[#2d2d2d] hover:bg-[#1e1e1e]'}`}
            >
              {getFileIcon(tab)}
              <span className={activeWebTab === tab ? 'font-medium' : ''}>{tab.split('/').pop()}</span>
              <button 
                onClick={(e) => closeTab(e, tab)} 
                className={`ml-1 p-0.5 rounded-sm hover:bg-gray-600 transition ${activeWebTab === tab ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}
              >
                <X size={14}/>
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="flex-1 w-full bg-[#1e1e1e] overflow-hidden">
        {(language !== 'html' || activeWebTab) ? (
          <CodeEditorWindow 
            code={language === 'html' && activeWebTab ? webFiles.find(f => f.path === activeWebTab)?.content || '' : code} 
            onChange={handleEditorChange} 
            language={language === 'html' && activeWebTab ? webFiles.find(f => f.path === activeWebTab)?.language || 'html' : language} 
            theme={theme}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-gray-500 bg-[#1e1e1e]">
            <TerminalIcon size={48} className="mb-4 opacity-50" />
            <p>Select a file from the explorer to start coding</p>
          </div>
        )}
      </div>
    </div>
  );

  const terminalSection = (
    <div className="h-full bg-[#1e1e1e] overflow-hidden">
      <OutputConsole 
        output={output} 
        isLoading={isLoading} 
        isError={isError}
        isHtmlMode={language === 'html'}
        htmlContent={htmlContent}
        language={language}
      />
    </div>
  );

  // Compose main layout
  const mainWorkspaceContent = (
    <VerticalSplit 
      top={editorSection} 
      bottom={terminalSection} 
      defaultTopHeight={parseInt(window.innerHeight * 0.65) || 500} 
      minTopHeight={100} 
    />
  );

  return (
    <div className="flex flex-col h-screen bg-[#111111] text-gray-100 font-sans overflow-hidden">
      {/* Header */}
      <header className="flex flex-wrap justify-between items-center py-3 px-6 bg-[#1e1e1e] border-b border-gray-800 shadow-md gap-4 z-10 flex-shrink-0">
        <div className="flex items-center space-x-6">
          <h1 className="text-xl font-bold text-white tracking-wide flex items-center gap-1">
            <span className="text-blue-500">{'{'}</span> CodeCraft <span className="text-blue-500">{'}'}</span>
          </h1>
          <LanguageSelector language={language} onSelect={onSelectLanguage} />
        </div>
        
        <div className="flex items-center space-x-4">
          <label className="flex items-center space-x-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-md cursor-pointer transition">
            <Download size={14} />
            <span className="text-sm font-semibold">Import</span>
            <input type="file" className="hidden" onChange={uploadCode} accept=".js,.py,.cpp,.c,.java,.txt,.html,.css" />
          </label>
          
          <button onClick={downloadCode} className="flex items-center space-x-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-md transition">
            <Upload size={14} />
            <span className="text-sm font-semibold">Export</span>
          </button>
          
          <button onClick={runCode} disabled={isLoading} className={`flex items-center space-x-2 px-6 py-2 rounded-md font-bold transition ${isLoading ? 'bg-blue-800 text-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-500/30'}`}>
            <Play size={16} />
            <span>{isLoading ? 'Running...' : 'Run Code'}</span>
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 overflow-hidden">
        <HorizontalSplit 
          left={sidebarSection} 
          right={mainWorkspaceContent}
          defaultLeftWidth={220}
          minLeftWidth={100}
          showLeft={language === 'html'}
        />
      </main>
    </div>
  );
}

export default App;
