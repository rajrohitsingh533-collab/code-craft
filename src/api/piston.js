import axios from 'axios';

// 🔑 Set your key in a .env file as VITE_JUDGE0_API_KEY
// Get it here: https://rapidapi.com/judge0-official/api/judge0-ce
const JUDGE0_API_KEY = import.meta.env.VITE_JUDGE0_API_KEY || ""; 

const JUDGE0_URL = "https://judge0-ce.p.rapidapi.com/submissions";

// Judge0 Language IDs
const LANGUAGE_IDS = {
  javascript: 63, // JavaScript (Node.js 12.14.0)
  python: 71,     // Python (3.8.1)
  java: 62,       // Java (OpenJDK 13.0.1)
  cpp: 54,        // C++ (GCC 9.2.0)
};

// Timeout for in-browser JS execution (prevents infinite loops)
const JS_EXECUTION_TIMEOUT_MS = 5000;

// Timeout for Judge0 API calls
const API_TIMEOUT_MS = 30000;

export const executeCode = async (language, sourceCode) => {
  // ---- Input Validation ---- //
  if (!sourceCode || sourceCode.trim().length === 0) {
    return {
      run: {
        output: "⚠️ Error: No code to execute.\nPlease write some code in the editor before clicking Run.",
        code: 1
      }
    };
  }

  if (!language) {
    return {
      run: {
        output: "⚠️ Error: No language selected.\nPlease select a language from the dropdown menu.",
        code: 1
      }
    };
  }

  // 1. FREE IN-BROWSER JAVASCRIPT EXECUTION
  if (language === 'javascript') {
    return new Promise((resolve) => {
      let output = "";
      let hasTimedOut = false;

      // Intercept console.log to capture output
      const originalLog = console.log;
      const originalError = console.error;
      const originalWarn = console.warn;

      console.log = (...args) => {
        output += args.map(arg => {
          try {
            return typeof arg === 'object' ? JSON.stringify(arg, null, 2) : String(arg);
          } catch (e) {
            return '[Circular Object]';
          }
        }).join(" ") + "\n";
      };
      console.error = (...args) => {
        output += "❌ " + args.map(arg => typeof arg === 'object' ? JSON.stringify(arg) : String(arg)).join(" ") + "\n";
      };
      console.warn = (...args) => {
        output += "⚠️ " + args.map(arg => typeof arg === 'object' ? JSON.stringify(arg) : String(arg)).join(" ") + "\n";
      };

      // Restore all console methods
      const restoreConsole = () => {
        console.log = originalLog;
        console.error = originalError;
        console.warn = originalWarn;
      };

      // Set a timeout to prevent infinite loops
      const timeoutId = setTimeout(() => {
        hasTimedOut = true;
        restoreConsole();
        resolve({
          run: {
            output: `⏱️ Execution Timed Out (${JS_EXECUTION_TIMEOUT_MS / 1000}s limit)\n\nYour code took too long to execute. This is usually caused by:\n• An infinite loop (while(true), for(;;))\n• A recursive function without a base case\n• Very heavy computation\n\nPlease review your code and try again.`,
            code: 1
          }
        });
      }, JS_EXECUTION_TIMEOUT_MS);

      try {
        // Evaluate the Javascript code
        const execute = new Function(sourceCode);
        execute();
        
        clearTimeout(timeoutId);

        if (hasTimedOut) return; // Already resolved via timeout

        restoreConsole();
        
        resolve({
          run: {
            output: output || "✅ Code executed successfully with no output.",
            code: 0
          }
        });
      } catch (error) {
        clearTimeout(timeoutId);
        
        if (hasTimedOut) return;

        restoreConsole();

        // Parse error for user-friendly messages
        let errorMessage = error.toString();
        let hint = "";

        if (error instanceof SyntaxError) {
          hint = "\n\n💡 Hint: Check for missing brackets, quotes, or semicolons.";
        } else if (error instanceof ReferenceError) {
          hint = "\n\n💡 Hint: A variable or function is being used before it is defined.";
        } else if (error instanceof TypeError) {
          hint = "\n\n💡 Hint: You may be calling a method on null/undefined, or using the wrong data type.";
        } else if (error instanceof RangeError) {
          hint = "\n\n💡 Hint: A value is out of range, often caused by infinite recursion.";
        }

        resolve({
          run: {
            output: `❌ Runtime Error:\n${errorMessage}${hint}`,
            code: 1
          }
        });
      }
    });
  } 
  
  // 2. COMPILED LANGUAGES (PYTHON, C++, JAVA) VIA JUDGE0
  else {
    if (JUDGE0_API_KEY === "YOUR_RAPIDAPI_KEY_HERE" || !JUDGE0_API_KEY) {
      return {
        run: {
          output: "⚠️ Missing API Key\n\nJavaScript runs 100% offline in your browser.\nTo unlock Python, C++, and Java execution:\n\n1. Go to https://rapidapi.com/judge0-official/api/judge0-ce\n2. Sign up for the free tier\n3. Copy your 'X-RapidAPI-Key'\n4. Paste it into 'src/api/piston.js' at line 5",
          code: 1
        }
      };
    }

    // Validate that the language is supported
    if (!LANGUAGE_IDS[language]) {
      return {
        run: {
          output: `⚠️ Unsupported Language: "${language}"\n\nSupported languages: JavaScript, Python, C++, Java`,
          code: 1
        }
      };
    }

    try {
      const options = {
        method: 'POST',
        url: JUDGE0_URL,
        params: { base64_encoded: 'false', fields: '*', wait: 'true' },
        headers: {
          'Content-Type': 'application/json',
          'X-RapidAPI-Key': JUDGE0_API_KEY,
          'X-RapidAPI-Host': 'judge0-ce.p.rapidapi.com'
        },
        data: {
          language_id: LANGUAGE_IDS[language],
          source_code: sourceCode,
          cpu_time_limit: 5,       // 5 second CPU limit
          wall_time_limit: 10,     // 10 second wall time limit
          memory_limit: 128000,    // 128MB memory limit
        },
        timeout: API_TIMEOUT_MS
      };

      const response = await axios.request(options);
      
      if (!response.data) {
        return {
          run: {
            output: "⚠️ Empty response from the compiler server.\nPlease try again in a few seconds.",
            code: 1
          }
        };
      }

      // Judge0 status codes
      const statusId = response.data.status?.id;
      const statusDescription = response.data.status?.description || 'Unknown';

      // Handle specific Judge0 statuses
      if (statusId === 6) {
        // Compilation Error
        return {
          run: {
            output: `❌ Compilation Error:\n${response.data.compile_output || 'Unknown compilation error'}\n\n💡 Hint: Check your syntax and ensure all brackets and semicolons are correct.`,
            code: 1
          }
        };
      }

      if (statusId === 5) {
        // Time Limit Exceeded
        return {
          run: {
            output: `⏱️ Time Limit Exceeded\n\nYour code took too long to execute. This is usually caused by:\n• An infinite loop\n• Inefficient algorithm (try optimizing)\n• Very large input processing`,
            code: 1
          }
        };
      }

      if (statusId === 7 || statusId === 8 || statusId === 9 || statusId === 10 || statusId === 12) {
        // Memory/Runtime errors
        const errorMessages = {
          7: 'Memory Limit Exceeded - Your program used too much memory.',
          8: 'Output Limit Exceeded - Your program produced too much output.',
          9: 'Function Not Allowed - A restricted system call was attempted.',
          10: 'Dangerous Program - The code was flagged as potentially harmful.',
          12: 'Internal Error - Server-side compilation error.'
        };
        return {
          run: {
            output: `❌ ${errorMessages[statusId] || statusDescription}\n\n${response.data.stderr || ''}`,
            code: 1
          }
        };
      }

      if (statusId === 11) {
        // Runtime Error (NZEC, SIGSEGV, etc)
        return {
          run: {
            output: `❌ Runtime Error (${statusDescription}):\n${response.data.stderr || 'Your program crashed during execution.'}\n\n💡 Common causes: array out of bounds, null pointer, division by zero, stack overflow.`,
            code: 1
          }
        };
      }

      // Success (status 3 = Accepted)
      const successOutput = response.data.stdout || "";
      const errorOutput = response.data.stderr || response.data.compile_output || "";
      const finalOutput = errorOutput ? errorOutput : successOutput;

      return {
        run: {
          output: finalOutput || "✅ Code executed successfully with no print output.",
          code: statusId === 3 ? 0 : 1
        }
      };

    } catch (error) {
      // Network & API error handling
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        return {
          run: {
            output: `⏱️ Network Timeout\n\nThe compiler server didn't respond in ${API_TIMEOUT_MS / 1000} seconds.\nThis could mean:\n• Your internet connection is slow\n• The Judge0 server is under heavy load\n\nPlease try again in a moment.`,
            code: 1
          }
        };
      }

      if (!navigator.onLine) {
        return {
          run: {
            output: "📡 No Internet Connection\n\nYou are currently offline.\n• JavaScript can still run offline in your browser!\n• Python, C++, and Java require an internet connection to compile.\n\nPlease check your network and try again.",
            code: 1
          }
        };
      }

      const statusCode = error.response?.status;
      if (statusCode === 401 || statusCode === 403) {
        return {
          run: {
            output: "🔑 Invalid API Key\n\nYour RapidAPI key was rejected.\n\n1. Go to https://rapidapi.com/judge0-official/api/judge0-ce\n2. Make sure you're subscribed to the free tier\n3. Copy a fresh API key\n4. Paste it into 'src/api/piston.js' at line 5",
            code: 1
          }
        };
      }

      if (statusCode === 429) {
        return {
          run: {
            output: "🚫 Rate Limit Exceeded\n\nYou've made too many requests to the compiler.\nThe free tier allows ~100 requests/day.\n\nPlease wait a minute and try again, or upgrade to a paid plan on RapidAPI.",
            code: 1
          }
        };
      }

      if (statusCode >= 500) {
        return {
          run: {
            output: `🔧 Server Error (${statusCode})\n\nThe Judge0 compiler server is experiencing issues.\nThis is not your fault! Please try again in a few minutes.`,
            code: 1
          }
        };
      }

      return {
        run: {
          output: `❌ Execution Failed\n\n${error.response?.data?.message || error.message}\n\nIf this persists, please check:\n• Your internet connection\n• Your RapidAPI key in 'src/api/piston.js'`,
          code: 1
        }
      };
    }
  }
};
