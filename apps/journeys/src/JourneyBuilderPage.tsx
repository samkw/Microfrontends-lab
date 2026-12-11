import { useEffect, useState } from "react";
import { getWorkspaceContext, subscribeToWorkspaceChanges, type WorkspaceContext } from "@contracts";

export default function JourneyBuilderPage() {
  const [workspace, setWorkspace] = useState<WorkspaceContext>(getWorkspaceContext);
  const [selected, setSelected] = useState("Send welcome message");
  useEffect(() => subscribeToWorkspaceChanges(setWorkspace), []);
  const steps = [
    { type: "TRIGGER", title: "Contact subscribed" },
    { type: "ACTION", title: "Send welcome message" },
    { type: "WAIT", title: "Wait 2 days" },
    { type: "CONDITION", title: "Opened the message?" },
  ];
  return (
    <div className="remote-page">
      <div className="remote-intro"><div><span className="eyebrow">REMOTE APPLICATION · JOURNEY BUILDER</span><h1>Journey Builder</h1><p>A simplified workflow editor owned by the Journey Builder remote. Select a node to inspect its configuration.</p></div><span className="remote-chip">REMOTE :3003</span></div>
      <div className="remote-context"><span>Active workspace</span><strong>{workspace.workspaceName}</strong><code>{workspace.workspaceId}</code></div>
      <section className="remote-panel"><div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:10,flexWrap:"wrap"}}><h2>Welcome journey · Draft</h2><span className="table-status warn">Not published</span></div><div className="journey-canvas">{steps.map((step,index)=><div style={{display:"contents"}} key={step.title}><button className="journey-step" onClick={()=>setSelected(step.title)} style={selected===step.title?{borderColor:"#68b69c",boxShadow:"0 0 0 2px #dff2e9"}:{}}><small>{step.type}</small><strong>{step.title}</strong></button>{index<steps.length-1&&<span className="journey-arrow">→</span>}</div>)}</div></section>
      <section className="remote-panel"><h2>Selected node configuration</h2><div className="comparison-list"><div><b>Node</b><span>{selected}</span></div><div><b>Owner</b><span>Journey Builder remote</span></div><div><b>Execution mode</b><span>Demo configuration only</span></div><div><b>Persistence</b><span>Not connected to a backend</span></div></div></section>
      <div className="notice"><strong>Microfrontend lesson:</strong> the host composes this page, but the remote owns its workflow editor state and domain-specific interactions.</div>
    </div>
  );
}
