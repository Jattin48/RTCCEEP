import { useEffect, useState } from "react";
import Editor from "@monaco-editor/react";
import {
  ArrowLeft,
  Play,
  Save,
  Settings2,
  Code2,
  Search,
  X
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
  const [isRunning, setIsRunning] = useState(false);
  const [customInput, setCustomInput] = useState("");
  const [problems, setProblems] = useState([]);
  const [executionStatus, setExecutionStatus] = useState("idle");
  const [isSaving, setIsSaving] = useState(false);

  // Saved Files States
  const [savedFiles, setSavedFiles] = useState([]);
  const [isFilesLoading, setIsFilesLoading] = useState(false);
  const [selectedFileId, setSelectedFileId] = useState(null);

  // File Search States
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Workspace States
  const [workspaceId, setWorkspaceId] = useState(null);
  const [isWorkspaceLoading, setIsWorkspaceLoading] = useState(true);

  // =========================================
  // FILTER SAVED FILES
  // =========================================

  const filteredFiles = savedFiles.filter((file) =>
    file.name.toLowerCase().includes(searchQuery.toLowerCase())
  );


  // =========================================
  // FETCH USER WORKSPACE
  // =========================================

  useEffect(() => {
    async function fetchWorkspace() {
      try {
        const token = localStorage.getItem("shnoor_token");

        if (!token) {
          throw new Error("Authentication required. Please login again.");
        }

        const API_URL =
          import.meta.env.VITE_API_URL || "http://localhost:5000/api";

        const response = await fetch(`${API_URL}/workspaces`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Unable to fetch workspace.");
        }

        setWorkspaceId(result.workspace.id);

      } catch (error) {
        console.error("Workspace loading error:", error);
        setOutput(`Workspace Error:\n${error.message}`);
      } finally {
        setIsWorkspaceLoading(false);
      }
    }

    fetchWorkspace();
  }, []);


  // =========================================
  // FETCH SAVED WORKSPACE FILES
  // =========================================

  useEffect(() => {
    if (!workspaceId) return;

    async function fetchSavedFiles() {
      try {
        setIsFilesLoading(true);

        const token = localStorage.getItem("shnoor_token");

        const API_URL =
          import.meta.env.VITE_API_URL || "http://localhost:5000/api";

        const response = await fetch(
          `${API_URL}/files/workspace/${workspaceId}`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message || "Unable to fetch saved files."
          );
        }

        setSavedFiles(result.files || []);

      } catch (error) {
        console.error("Saved files loading error:", error);
        setOutput(`Files Error:\n${error.message}`);
      } finally {
        setIsFilesLoading(false);
      }
    }

    fetchSavedFiles();
  }, [workspaceId]);


  // =========================================
  // LANGUAGE CHANGE
  // =========================================

  function handleLanguageChange(value) {
    setLanguage(value);
    setCode(STARTER_CODE[value] || "");
    setOutput("Ready to execute your code.");
  }

  // =========================================
  // SAVE CODE TO DATABASE
  // =========================================

  const handleSave = async () => {
    if (isSaving) return;

    if (isWorkspaceLoading || !workspaceId) {
      setOutput("Workspace is not ready. Please wait and try again.");
      setActiveTab("output");
      return;
    }

    try {
      setIsSaving(true);

      const token = localStorage.getItem("shnoor_token");

      if (!token) {
        throw new Error("Authentication required. Please login again.");
      }

      const API_URL =
        import.meta.env.VITE_API_URL || "http://localhost:5000/api";

      const extensions = {
        javascript: "js",
        typescript: "ts",
        python: "py",
        java: "java",
        cpp: "cpp",
        c: "c",
        html: "html",
        css: "css",
        json: "json"
      };

      const extension = extensions[language] || language;
      const fileName = `main.${extension}`;

      const response = await fetch(`${API_URL}/files`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          workspaceId,
          name: fileName,
          filePath: fileName,
          language,
          content: code
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to save file.");
      }

      setOutput(
        `File saved successfully!\n\nFile: ${result.file.name}\nVersion: ${result.version}`
      );

      setActiveTab("output");

    } catch (error) {
      console.error("Save error:", error);
      setOutput(`Save Error:\n${error.message}`);
      setActiveTab("output");
    } finally {
      setIsSaving(false);
    }
  };

  // =========================================
  // RUN CODE - BACKEND API INTEGRATION
  // =========================================


  async function handleRun() {
    console.log("CUSTOM INPUT:", JSON.stringify(customInput));
    if (isRunning) return;
    setProblems([]);

    // Backend currently supports only JavaScript and Python.
    if (!["javascript", "python"].includes(language)) {
      setActiveTab("output");
      setOutput(
        `Execution for ${language} is not supported yet.\nCurrently supported: JavaScript and Python.`
      );
      return;
    }

    const token = localStorage.getItem("shnoor_token");

    if (!token) {
      setActiveTab("output");
      setOutput("Authentication required. Please login again.");
      return;
    }

    setIsRunning(true);
    setExecutionStatus("running");
    setActiveTab("output");
    setOutput("Running your code...\nPlease wait.");

    try {
      const API_URL =
        import.meta.env.VITE_API_URL || "http://localhost:5000/api";

      const response = await fetch(`${API_URL}/execute`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          language,
          code,
          input: customInput
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Code execution request failed."
        );
      }

      const execution = result.data;
      setExecutionStatus(
        execution.success && execution.exitCode === 0
          ? "success"
          : "failed"
      );

      setProblems(
        execution.error
          ? execution.error.trim().split("\n")
          : []
      );

      if (!execution) {
        throw new Error("Invalid response received from execution server.");
      }

      let formattedOutput = "";

      if (execution.output) {
        formattedOutput += execution.output;
      }

      if (execution.error) {
        formattedOutput +=
          (formattedOutput ? "\n" : "") +
          "Errors:\n" +
          execution.error;
      }

      if (!formattedOutput) {
        formattedOutput = execution.success
          ? "Code executed successfully. No output."
          : "Code execution failed.";
      }

      formattedOutput +=
        `\n\nExit Code: ${execution.exitCode}`;

      setOutput(formattedOutput);

    } catch (error) {
      console.error("Code execution error:", error);
      setProblems([error.message || "Something went wrong."]);
      setExecutionStatus("failed");
      setOutput(
        `Execution Error:\n${error.message || "Something went wrong."}`
      );

    } finally {
      setIsRunning(false);
    }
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
            onClick={handleSave}
            disabled={isSaving || isWorkspaceLoading}
          >
            <Save size={16} />
            {isSaving ? "Saving..." : "Save"}
          </button>

          <button
            className="editor-run-button"
            onClick={handleRun}
            disabled={isRunning}
          >
            <Play size={15} fill="currentColor" />
            {isRunning ? "Running..." : "Run Code"}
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

  <div className="editor-sidebar-icons">

    <button className="active" title="Code Editor">
      <Code2 size={20} />
    </button>

    <button title="Settings">
      <Settings2 size={20} />
    </button>

  </div>

  <div className="editor-file-explorer">

    <div className="file-explorer-header">

  <span>EXPLORER</span>

  <div className="file-explorer-actions">

    <span>FILES</span>

    <button
      className={`file-search-toggle ${isSearchOpen ? "active" : ""}`}
      onClick={() => {
        setIsSearchOpen(!isSearchOpen);
        setSearchQuery("");
      }}
      title="Search files"
      aria-label="Toggle file search"
    >
      <Search size={15} />
    </button>

  </div>

</div>

{/* Expandable File Search */}

<div className={`file-search-container ${isSearchOpen ? "open" : ""}`}>

  <Search size={15} />

  <input
    type="text"
    value={searchQuery}
    onChange={(e) => setSearchQuery(e.target.value)}
    placeholder="Search files..."
    aria-label="Search saved files"
  />

  <button
    onClick={() => {
      setSearchQuery("");
      setIsSearchOpen(false);
    }}
    title="Close search"
    aria-label="Close search"
  >
    <X size={14} />
  </button>

</div>

    <div className="file-explorer-list">

      {isFilesLoading && (
        <p className="file-explorer-message">
          Loading files...
        </p>
      )}

      {!isFilesLoading && savedFiles.length === 0 && (
  <p className="file-explorer-message">
    No saved files yet.
  </p>
)}

{!isFilesLoading && savedFiles.length > 0 && filteredFiles.length === 0 && (
  <p className="file-explorer-message">
    No matching files found.
  </p>
)}

{filteredFiles.map((file) => (
        <button
          key={file.id}
          className={`file-explorer-item ${
            selectedFileId === file.id ? "active" : ""
          }`}
          onClick={() => {
            setSelectedFileId(file.id);
            setLanguage(file.language);
            setCode(file.content);
            setOutput(`Opened file: ${file.name}`);
            setActiveTab("output");
            setExecutionStatus("idle");
            setProblems([]);
          }}
          title={file.file_path}
        >
          <Code2 size={15} />
          <span>{file.name}</span>
        </button>
      ))}

    </div>

  </div>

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


        {/* Bottom Console Panel */}

        <section className="editor-console-panel">

          {/* Console Header */}

          <div className="editor-console-header">

            <div className="editor-console-tabs">

              <button
                className={activeTab === "input" ? "active" : ""}
                onClick={() => setActiveTab("input")}
              >
                Input
              </button>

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

            <div className={`execution-status ${executionStatus}`}>
              <span className="execution-status-dot"></span>

              {executionStatus === "running" && "Running"}
              {executionStatus === "success" && "Success"}
              {executionStatus === "failed" && "Failed"}
              {executionStatus === "idle" && "Ready"}
            </div>


            <button
              className="editor-icon-button"
              onClick={() => {
                if (activeTab === "input") {
                  setCustomInput("");
                } else if (activeTab === "output") {
                  setOutput("Console cleared.");
                }
              }}
            >
              Clear
            </button>

          </div>

          {/* Console Content */}

          <div className="editor-console-content">

            {activeTab === "input" && (
              <textarea
                className="editor-console-input"
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                placeholder="Enter custom input (STDIN) here..."
                spellCheck={false}
              />
            )}

            {activeTab === "output" && (
              <pre>{output}</pre>
            )}

            
            {activeTab === "problems" && (
              <pre className={problems.length > 0 ? "console-error" : "console-success"}>
                {problems.length > 0
                  ? problems.join("\n")
                  : "No problems detected."}
              </pre>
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
