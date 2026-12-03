import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import CodeEditor from "../editor/CodeEditor";
import { usePythonRunner } from "../python/usePythonRunner";
import { explainError } from "../python/friendlyErrors";
import { getSharedFile, remixFile } from "../lib/files";
import { rememberLastFile } from "../lib/lastFile";
import OutputPanel from "../components/OutputPanel";
import RunButton from "../components/RunButton";
import Toggle from "../components/Toggle";
import ThemePicker from "../components/ThemePicker";
import { useToast } from "../components/Toast";
import { RemixIcon, ResetIcon } from "../components/Icons";

// Read-only view of someone's latest saved file. The viewer can edit the code
// to try things out, but nothing here is ever saved. Signed-in viewers can
// Remix it to get their own copy (e.g. teacher starter code).
export default function SharePage() {
  const { fileId } = useParams();
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const runner = usePythonRunner();
  const editorRef = useRef(null);
  const [remixing, setRemixing] = useState(false);

  const [file, setFile] = useState(undefined); // undefined = loading, null = missing
  const [loadCount, setLoadCount] = useState(0); // bump to reload the editor
  const [edited, setEdited] = useState(false);
  const [runSource, setRunSource] = useState("");
  const [autoIndent, setAutoIndent] = useState(true);

  const load = useCallback(async () => {
    try {
      const f = await getSharedFile(fileId);
      setFile(f);
      setEdited(false);
      setLoadCount((n) => n + 1);
    } catch (err) {
      console.error(err);
      setFile(null);
    }
  }, [fileId]);

  useEffect(() => {
    load();
  }, [load]);

  const run = useCallback(() => {
    if (runner.status !== "ready") return;
    const code = editorRef.current?.getValue() ?? "";
    setRunSource(code);
    runner.runCode(code);
  }, [runner]);

  const remix = async () => {
    if (!user) {
      navigate(`/login?next=${encodeURIComponent(`/share/${fileId}`)}`);
      return;
    }
    setRemixing(true);
    try {
      const id = await remixFile(fileId, { uid: user.uid, username: profile.username });
      rememberLastFile(id);
      toast("Remixed! This copy is yours to change and save.", "success");
      navigate("/");
    } catch (err) {
      console.error(err);
      toast("Couldn't remix this file. Try again.", "error");
      setRemixing(false);
    }
  };

  const errorLine = useMemo(
    () => (runner.result?.kind === "error" ? explainError(runner.result, runSource).line : null),
    [runner.result, runSource],
  );

  if (file === undefined) return <div className="page-loading">Loading…</div>;

  if (file === null) {
    return (
      <main className="login-page">
        <div className="login-card">
          <h1>This link doesn't work</h1>
          <p>The file may have been deleted, or the link was copied incorrectly.</p>
          <Link to="/" className="button button-primary">Go to AMS Python</Link>
        </div>
      </main>
    );
  }

  return (
    <div className="app-shell">
      <header className="top-bar">
        <div className="brand">
          <span className="brand-mark">&gt;_</span>
          <span>AMS Python</span>
        </div>
        <div className="topbar-scene" aria-hidden="true" />
        <div className="top-bar-right">
          <ThemePicker />
          <Toggle label="Auto-indent" checked={autoIndent} onChange={setAutoIndent} />
        </div>
      </header>
      <div className="share-banner">
        You're viewing <strong>{file.ownerUsername}</strong>'s file. You can edit and run the code to test it, but your
        changes won't be saved. Click <strong>Remix</strong> to get your own copy.
      </div>
      <div className="workspace workspace-share">
        <section className="editor-panel" aria-label="Code editor">
          <header className="panel-header editor-toolbar">
            <h2 className="current-file">
              {file.name}
              {edited && <span className="save-state is-dirty">Edited (not saved)</span>}
            </h2>
            <div className="toolbar-actions">
              <button type="button" className="button button-quiet" onClick={load} title="Throw away your edits and load the latest saved version">
                <ResetIcon /> {edited ? "Reset to saved version" : "Reload"}
              </button>
              <button
                type="button"
                className="button"
                onClick={remix}
                disabled={remixing || user === undefined || (user && !profile)}
                title="Make your own copy of this file (starts from the saved version)"
              >
                <RemixIcon /> {remixing ? "Remixing…" : user === null ? "Sign in to remix" : "Remix"}
              </button>
              <RunButton status={runner.status} onRun={run} onStop={() => runner.stop()} />
            </div>
          </header>
          <CodeEditor
            ref={editorRef}
            docKey={loadCount}
            initialValue={file.code}
            onChange={() => setEdited(true)}
            autoIndent={autoIndent}
            blockPaste={false}
            errorLine={errorLine}
            onRun={run}
          />
        </section>
        <OutputPanel runner={runner} source={runSource} onGoToLine={(n) => editorRef.current?.goToLine(n)} />
      </div>
    </div>
  );
}
