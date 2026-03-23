import React from 'react';
import Editor from '@monaco-editor/react';

const CodeEditorWindow = ({ onChange, language, code, theme }) => {
  const handleEditorChange = (value) => {
    onChange(value);
  };

  return (
    <div className="w-full h-full">
      <Editor
        height="100%"
        width="100%"
        language={language === 'cpp' ? 'cpp' : language}
        value={code}
        theme={theme}
        defaultValue="// Write your code here"
        onChange={handleEditorChange}
        options={{
          minimap: { enabled: false },
          fontSize: 14,
          wordWrap: 'on',
          automaticLayout: true,
          padding: { top: 16 }
        }}
      />
    </div>
  );
};

export default CodeEditorWindow;
