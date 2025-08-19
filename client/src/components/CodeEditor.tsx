import { useEffect, useRef } from "react";

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  language?: string;
  height?: string;
  readOnly?: boolean;
}

export default function CodeEditor({ 
  value, 
  onChange, 
  language = "apex", 
  height = "300px", 
  readOnly = false 
}: CodeEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const monacoRef = useRef<any>(null);

  useEffect(() => {
    // Load Monaco Editor dynamically
    const loadMonaco = async () => {
      if (typeof window !== "undefined" && !monacoRef.current) {
        try {
          // Load Monaco from CDN
          const script = document.createElement("script");
          script.src = "https://unpkg.com/monaco-editor@0.44.0/min/vs/loader.js";
          script.onload = () => {
            (window as any).require.config({ 
              paths: { 
                vs: 'https://unpkg.com/monaco-editor@0.44.0/min/vs' 
              } 
            });
            
            (window as any).require(['vs/editor/editor.main'], () => {
              if (editorRef.current && !monacoRef.current) {
                monacoRef.current = (window as any).monaco.editor.create(editorRef.current, {
                  value: value,
                  language: getMonacoLanguage(language),
                  theme: 'vs-dark',
                  automaticLayout: true,
                  minimap: { enabled: false },
                  scrollBeyondLastLine: false,
                  fontSize: 14,
                  readOnly: readOnly,
                  wordWrap: 'on',
                });

                monacoRef.current.onDidChangeModelContent(() => {
                  const newValue = monacoRef.current.getValue();
                  onChange(newValue);
                });
              }
            });
          };
          document.head.appendChild(script);
        } catch (error) {
          console.error("Failed to load Monaco Editor:", error);
          // Fallback to simple textarea
          renderFallbackEditor();
        }
      }
    };

    const renderFallbackEditor = () => {
      if (editorRef.current && !monacoRef.current) {
        const textarea = document.createElement("textarea");
        textarea.value = value;
        textarea.className = "w-full h-full bg-gray-900 text-gray-100 p-4 font-mono text-sm border-0 outline-none resize-none";
        textarea.style.height = height;
        textarea.readOnly = readOnly;
        textarea.addEventListener("input", (e) => {
          onChange((e.target as HTMLTextAreaElement).value);
        });
        editorRef.current.appendChild(textarea);
        monacoRef.current = textarea; // Mark as initialized
      }
    };

    loadMonaco();

    return () => {
      if (monacoRef.current && typeof monacoRef.current.dispose === "function") {
        monacoRef.current.dispose();
        monacoRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (monacoRef.current && typeof monacoRef.current.setValue === "function") {
      const currentValue = monacoRef.current.getValue();
      if (currentValue !== value) {
        monacoRef.current.setValue(value);
      }
    } else if (monacoRef.current && monacoRef.current.value !== undefined) {
      // Fallback textarea
      if (monacoRef.current.value !== value) {
        monacoRef.current.value = value;
      }
    }
  }, [value]);

  const getMonacoLanguage = (lang: string) => {
    switch (lang.toLowerCase()) {
      case 'apex':
        return 'java'; // Closest to Apex
      case 'soql':
        return 'sql';
      case 'javascript':
      case 'js':
        return 'javascript';
      case 'html':
        return 'html';
      case 'css':
        return 'css';
      default:
        return 'plaintext';
    }
  };

  return (
    <div 
      ref={editorRef} 
      className="border border-gray-300 rounded-lg overflow-hidden bg-gray-900"
      style={{ height }}
      data-testid="code-editor"
    />
  );
}
