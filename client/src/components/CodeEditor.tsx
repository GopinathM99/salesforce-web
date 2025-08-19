import { useEffect, useRef } from "react";

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  language?: string;
  height?: string;
  readOnly?: boolean;
}

declare global {
  interface Window {
    monaco: any;
    require: any;
  }
}

export default function CodeEditor({
  value,
  onChange,
  language = "apex",
  height = "400px",
  readOnly = false,
}: CodeEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const monacoEditorRef = useRef<any>(null);

  useEffect(() => {
    const initMonaco = async () => {
      if (window.monaco) {
        createEditor();
        return;
      }

      // Load Monaco Editor from CDN
      const script = document.createElement("script");
      script.src = "https://cdn.jsdelivr.net/npm/monaco-editor@0.45.0/min/vs/loader.js";
      script.onload = () => {
        window.require.config({
          paths: { vs: "https://cdn.jsdelivr.net/npm/monaco-editor@0.45.0/min/vs" }
        });
        
        window.require(["vs/editor/editor.main"], () => {
          createEditor();
        });
      };
      document.head.appendChild(script);
    };

    const createEditor = () => {
      if (editorRef.current && window.monaco) {
        // Register Apex language if not already registered
        if (!window.monaco.languages.getLanguages().find((lang: any) => lang.id === "apex")) {
          window.monaco.languages.register({ id: "apex" });
          
          // Define syntax highlighting for Apex
          window.monaco.languages.setMonarchTokensProvider("apex", {
            tokenizer: {
              root: [
                [/[a-z_$][\w$]*/, { cases: { 
                  '@keywords': 'keyword',
                  '@typeKeywords': 'keyword',
                  '@default': 'identifier' 
                }}],
                [/[A-Z][\w\$]*/, 'type.identifier'],
                [/"([^"\\]|\\.)*$/, 'string.invalid'],
                [/"/, { token: 'string.quote', bracket: '@open', next: '@string' }],
                [/'([^'\\]|\\.)*$/, 'string.invalid'],
                [/'/, { token: 'string.quote', bracket: '@open', next: '@string_single' }],
                [/\d*\.\d+([eE][\-+]?\d+)?/, 'number.float'],
                [/\d+/, 'number'],
                [/[;,.]/, 'delimiter'],
                [/[{}()\[\]]/, '@brackets'],
                [/[<>]=?|[!=]=|&&|\|\||[+\-*\/]/, 'operator'],
                [/\/\/.*$/, 'comment'],
                [/\/\*/, 'comment', '@comment']
              ],
              comment: [
                [/[^\/*]+/, 'comment'],
                [/\/\*/, 'comment.invalid'],
                ["\\*/", 'comment', '@pop'],
                [/[\/*]/, 'comment']
              ],
              string: [
                [/[^\\"]+/, 'string'],
                [/\\./, 'string.escape.invalid'],
                [/"/, { token: 'string.quote', bracket: '@close', next: '@pop' }]
              ],
              string_single: [
                [/[^\\']+/, 'string'],
                [/\\./, 'string.escape.invalid'],
                [/'/, { token: 'string.quote', bracket: '@close', next: '@pop' }]
              ]
            },
            keywords: [
              'public', 'private', 'protected', 'static', 'final', 'abstract', 'virtual', 'override',
              'class', 'interface', 'extends', 'implements', 'enum', 'trigger', 'webservice',
              'for', 'while', 'do', 'if', 'else', 'switch', 'when', 'case', 'default',
              'try', 'catch', 'finally', 'throw', 'return', 'break', 'continue',
              'new', 'this', 'super', 'null', 'true', 'false',
              'insert', 'update', 'delete', 'undelete', 'upsert', 'merge',
              'select', 'from', 'where', 'order', 'by', 'group', 'having', 'limit',
              'and', 'or', 'not', 'in', 'like', 'includes', 'excludes'
            ],
            typeKeywords: [
              'String', 'Integer', 'Boolean', 'Double', 'Decimal', 'Date', 'DateTime', 'Time',
              'List', 'Set', 'Map', 'Object', 'SObject', 'Database', 'System',
              'void', 'int', 'long', 'float', 'double', 'boolean'
            ]
          });
        }

        monacoEditorRef.current = window.monaco.editor.create(editorRef.current, {
          value: value,
          language: language === "apex" ? "apex" : "javascript",
          theme: "vs",
          fontSize: 14,
          lineNumbers: "on",
          roundedSelection: false,
          scrollBeyondLastLine: false,
          readOnly: readOnly,
          automaticLayout: true,
          minimap: { enabled: false },
          wordWrap: "on",
          lineHeight: 22,
          folding: true,
          renderLineHighlight: "line",
          selectionHighlight: false,
          bracketPairColorization: { enabled: true },
          tabSize: 2,
          insertSpaces: true,
        });

        // Listen for content changes
        monacoEditorRef.current.onDidChangeModelContent(() => {
          if (monacoEditorRef.current && onChange) {
            onChange(monacoEditorRef.current.getValue());
          }
        });
      }
    };

    initMonaco();

    return () => {
      if (monacoEditorRef.current) {
        monacoEditorRef.current.dispose();
      }
    };
  }, []);

  // Update editor value when prop changes
  useEffect(() => {
    if (monacoEditorRef.current && value !== monacoEditorRef.current.getValue()) {
      monacoEditorRef.current.setValue(value);
    }
  }, [value]);

  return (
    <div className="relative border border-gray-300 rounded-md overflow-hidden">
      <div className="bg-gray-50 px-3 py-2 border-b border-gray-200 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <i className="fas fa-code text-gray-600"></i>
          <span className="text-sm font-medium text-gray-700 capitalize">
            {language} Editor
          </span>
        </div>
        {readOnly && (
          <span className="text-xs text-gray-500 bg-gray-200 px-2 py-1 rounded">
            Read Only
          </span>
        )}
      </div>
      <div
        ref={editorRef}
        style={{ height }}
        className="w-full"
        data-testid="code-editor"
      />
    </div>
  );
}