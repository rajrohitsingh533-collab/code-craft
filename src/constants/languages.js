export const LANGUAGE_VERSIONS = {
  html: "5.0",
  javascript: "18.15.0",
  python: "3.10.0",
  java: "15.0.2",
  cpp: "10.2.0",
};

export const CODE_SNIPPETS = {
  html: `<div class="text-center p-8 bg-gray-800 rounded-xl shadow-2xl border border-gray-700 transition transform hover:-translate-y-2 hover:shadow-cyan-500/50">\n  <h1 id="title" class="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 mb-4">\n    Hello, HTML & Tailwind!\n  </h1>\n  <p class="text-gray-300 text-lg">Your code logic updates instantly right here in the browser.</p>\n  <button id="btn" class="mt-6 px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded text-white font-semibold">Click Me</button>\n</div>`,
  css: `/* Tailwind is included, but you can write vanilla CSS here! */\nbody {\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  height: 100vh;\n  background-color: #111;\n  font-family: sans-serif;\n}`,
  js: `// This JavaScript executes inside your web preview!\nconst btn = document.getElementById("btn");\n\nbtn.addEventListener("click", () => {\n  document.getElementById("title").innerText = "JavaScript Works!";\n  btn.innerText = "Clicked!";\n  btn.classList.add("bg-green-500");\n});`,
  javascript: `\n// This is the standalone Node.js execution environment\nconsole.log("Hello, World!");\n`,
  python: `\ndef greet(name):\n\tprint("Hello, " + name + "!")\n\ngreet("World")\n`,
  java: `\npublic class Main {\n\tpublic static void main(String[] args) {\n\t\tSystem.out.println("Hello World");\n\t}\n}\n`,
  cpp: `#include <iostream>\n\nint main() {\n\tstd::cout << "Hello World!";\n\treturn 0;\n}\n`,
};
