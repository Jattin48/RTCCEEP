
import { useState } from "react";
import Editor from "@monaco-editor/react";
import {
  ArrowLeft,
  Play,
  Save,
  Settings2,
  Code2,
  ChevronDown
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import "./CodeEditor.css";

// =========================================
// LANGUAGE CONFIGURATION
// =========================================

const LANGUAGES = [
  { label: "JavaScript", value: "javascript" },
  { label: "TypeScript", value: "typescript" },
  { label: "Python", value: "python" },
  { label: "Java", value: "java" },
  { label: "C++", value: "cpp" },
  { label: "C", value: "c" },
  { label: "HTML", value: "html" },
  { label: "CSS", value: "css" },
  { label: "JSON", value: "json" }
];

// =========================================
// STARTER CODE
// =========================================

const STARTER_CODE = {
  javascript: `// Welcome to SHNOOR Code Editor

function greet(name) {
  return "Hello, " + name + "!";
}

console.log(greet("Developer"));`,

  python: `# Welcome to SHNOOR Code Editor

def greet(name):
    return f"Hello, {name}!"

print(greet("Developer"))`,

  java: `// Welcome to SHNOOR Code Editor

public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, Developer!");
    }
}`,

  cpp: `#include <iostream>
using namespace std;

int main() {
    cout << "Hello, Developer!" << endl;
    return 0;
}`,

  typescript: `// Welcome to SHNOOR Code Editor

function greet(name: string): string {
  return "Hello, " + name + "!";
}

console.log(greet("Developer"));`,

  c: `#include <stdio.h>

int main() {
    printf("Hello, Developer!\\n");
    return 0;
}`,

  html: `<!DOCTYPE html>
<html>
<head>
  <title>SHNOOR</title>
</head>
<body>
  <h1>Hello, Developer!</h1>
</body>
</html>`,

  css: `/* Welcome to SHNOOR Code Editor */

body {
  margin: 0;
  font-family: sans-serif;
}`,

  json: `{
  "project": "SHNOOR",
  "status": "Ready",
  "version": "1.0"
}`
};

// =========================================
// CODE EDITOR COMPONENT
// =========================================

export default function CodeEditor() {
  const navigate = useNavigate();

  // Editor States
  const [language, setLanguage] = useState("javascript");
  const [theme, setTheme] = useState("vs-dark");
  const [code, setCode] = useState(STARTER_CODE.javascript);
  const [output, setOutput] = useState(
    "Your program output will appear here."
  );
  const [activeTab, setActiveTab] = useState("output");

  // =========================================
  // LANGUAGE CHANGE
  // =========================================

  function handleLanguageChange(value) {
    setLanguage(value);
    setCode(STARTER_CODE[value] || "");
  }

  // =========================================
  // RUN CODE
  // =========================================

  function handleRun() {
    setActiveTab("output");
    setOutput(
      "Code execution engine will be connected in the next step."
    );
  }

  // =========================================
  // EDITOR UI
  // =========================================

  return (
    <div className="code-editor-page">

      {/* Header */}

      <header className="editor-header">

        <div className="editor-header-left">

          <button
            className="editor-back-button"
            onClick={() => navigate("/dashboard")}
            aria-label="Back to dashboard"
          >
            <ArrowLeft size={18} />
          </button>

          <div className="editor-brand">

            <div className="editor-brand-icon">
              <Code2 size={20} />
            </div>

            <div>
              <h2>SHNOOR</h2>
              <span>CODE WORKSPACE</span>
            </div>

          </div>

        </div>

        <div className="editor-header-right">

          <button
            className="editor-save-button"
            onClick={() =>
              setOutput("Save functionality will be connected next.")
            }
          >
            <Save size={16} />
            Save
          </button>

          <button
            className="editor-run-button"
            onClick={handleRun}
          >
            <Play size={15} fill="currentColor" />
            Run Code
          </button>

        </div>

      </header>

      {/* Toolbar */}

      <div className="editor-toolbar">

        <div className="editor-toolbar-left">

          <select
            className="editor-select"
            value={language}
            onChange={(e) => handleLanguageChange(e.target.value)}
            aria-label="Select programming language"
          >
            {LANGUAGES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>

          <select
            className="editor-select"
            value={theme}
            onChange={(e) => setTheme(e.target.value)}
            aria-label="Select editor theme"
          >
            <option value="vs-dark">Dark Theme</option>
            <option value="light">Light Theme</option>
          </select>

        </div>

        <div className="editor-toolbar-right">
          <span className="editor-file">
            <Code2 size={15} />
            main.{language === "javascript"
              ? "js"
              : language === "typescript"
                ? "ts"
                : language}
          </span>
        </div>

      </div>

      {/* Workspace */}

      <main className="editor-workspace">

        <div className="editor-main">

          <aside className="editor-sidebar">

            <button className="active" title="Code Editor">
              <Code2 size={20} />
            </button>

            <button title="Settings">
              <Settings2 size={20} />
            </button>

          </aside>

          <section className="editor-content">

            {/* Editor Tab */}

            <div className="editor-tab-bar">

              <div className="editor-tab">
                <span>●</span>
                main.{language === "javascript"
                  ? "js"
                  : language === "typescript"
                    ? "ts"
                    : language}
              </div>

            </div>

            {/* Monaco Editor */}

            <div className="monaco-editor-container">

              <Editor
                height="100%"
                language={language}
                theme={theme}
                value={code}
                onChange={(value) => setCode(value || "")}
                options={{
                  fontSize: 14,
                  fontFamily: "Consolas, 'Courier New', monospace",
                  minimap: { enabled: true },
                  automaticLayout: true,
                  scrollBeyondLastLine: false,
                  wordWrap: "on",
                  padding: { top: 18 },
                  smoothScrolling: true,
                  cursorBlinking: "smooth",
                  formatOnPaste: true,
                  formatOnType: true
                }}
              />

            </div>

          </section>

        </div>

        {/* Output Panel */}

        <section className="editor-output-panel">

          <div className="editor-output-header">

            <div className="editor-output-tabs">

              <button
                className={activeTab === "output" ? "active" : ""}
                onClick={() => setActiveTab("output")}
              >
                Output
              </button>

              <button
                className={activeTab === "problems" ? "active" : ""}
                onClick={() => setActiveTab("problems")}
              >
                Problems
              </button>

            </div>

            <button
              className="editor-icon-button"
              onClick={() => setOutput("Console cleared.")}
            >
              Clear
            </button>

          </div>

          <div className="editor-output-content">

            {activeTab === "output" ? (
              <pre>{output}</pre>
            ) : (
              <p>No problems detected.</p>
            )}

          </div>

        </section>

      </main>

      {/* Status Bar */}

      <footer className="editor-status-bar">

        <div className="editor-status-left">
          <span>SHNOOR EDITOR</span>
          <span>UTF-8</span>
        </div>

        <div className="editor-status-right">
          <span>{language.toUpperCase()}</span>
          <span>Spaces: 2</span>
        </div>

      </footer>

    </div>
  );
}
