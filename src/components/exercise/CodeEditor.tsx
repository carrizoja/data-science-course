import { defaultKeymap, history, historyKeymap } from "@codemirror/commands";
import { python } from "@codemirror/lang-python";
import { bracketMatching, HighlightStyle, indentOnInput, indentUnit, syntaxHighlighting } from "@codemirror/language";
import { Annotation, Compartment, EditorState } from "@codemirror/state";
import { EditorView, keymap, lineNumbers } from "@codemirror/view";
import { tags } from "@lezer/highlight";
import { useEffect, useRef } from "react";

type Props = {
  value: string;
  onChange: (value: string) => void;
  label: string;
  /** ID of the text that explains how to indent and leave the editor. */
  describedBy: string;
  language: "python" | "sql";
};

const highlighting = HighlightStyle.define([
  { tag: tags.keyword, color: "var(--color-petrol-dark)", fontWeight: "700" },
  { tag: [tags.string, tags.number, tags.bool], color: "var(--color-petrol)" },
  { tag: tags.comment, color: "var(--color-ink-soft)", fontStyle: "italic" },
]);

const theme = EditorView.theme({
  "&": { backgroundColor: "var(--color-mist)", fontSize: "1rem" },
  "&.cm-focused": { outline: "3px solid var(--color-ink)", outlineOffset: "3px" },
  ".cm-scroller": { fontFamily: "var(--font-mono)", lineHeight: "1.65" },
  ".cm-content": { minHeight: "8rem", padding: "1rem 0", caretColor: "var(--color-ink)" },
  ".cm-gutters": { backgroundColor: "transparent", border: "none", color: "var(--color-ink-soft)" },
});

/** Marks changes that come from the page, so they are not reported as typing. */
const fromPage = Annotation.define<boolean>();

/** Tab is not bound, so keyboard users can always leave the editor. */
export default function CodeEditor({ value, onChange, label, describedBy, language }: Props) {
  const parent = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView>(undefined);
  const latestOnChange = useRef(onChange);
  useEffect(() => {
    latestOnChange.current = onChange;
  });

  useEffect(() => {
    const highlighter = new Compartment();
    const editor = new EditorView({
      parent: parent.current!,
      doc: value,
      extensions: [
        lineNumbers(),
        history(),
        indentOnInput(),
        indentUnit.of("    "),
        EditorState.tabSize.of(4),
        bracketMatching(),
        highlighter.of(language === "python" ? python() : []),
        syntaxHighlighting(highlighting),
        keymap.of([...defaultKeymap, ...historyKeymap]),
        EditorView.contentAttributes.of({ "aria-label": label, "aria-describedby": describedBy, tabindex: "0" }),
        theme,
        EditorView.updateListener.of((update) => {
          if (update.docChanged && !update.transactions.some((change) => change.annotation(fromPage))) {
            latestOnChange.current(update.state.doc.toString());
          }
        }),
      ],
    });
    view.current = editor;
    if (language === "sql") {
      // Loaded only on pages that need it. Without it, the editor still works, only without colors.
      import("@codemirror/lang-sql").then(
        ({ sql, SQLite }) => {
          if (view.current === editor) editor.dispatch({ effects: highlighter.reconfigure(sql({ dialect: SQLite })) });
        },
        (error) => console.error(error),
      );
    }
    return () => {
      view.current = undefined;
      editor.destroy();
    };
    // The editor is created once. Later values are applied below.
  }, []);

  useEffect(() => {
    const { state } = view.current!;
    if (value !== state.doc.toString()) {
      view.current!.dispatch({
        changes: { from: 0, to: state.doc.length, insert: value },
        annotations: fromPage.of(true),
      });
    }
  }, [value]);

  return <div ref={parent} />;
}
