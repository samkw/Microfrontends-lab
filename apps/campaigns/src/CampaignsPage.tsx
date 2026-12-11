import { useEffect, useState } from "react";
import { getWorkspaceContext, subscribeToWorkspaceChanges, type WorkspaceContext } from "@contracts";

export default function CampaignsPage() {
  const [workspace, setWorkspace] = useState<WorkspaceContext>(getWorkspaceContext);
  const [filter, setFilter] = useState("All campaigns");
  useEffect(() => subscribeToWorkspaceChanges(setWorkspace), []);

  const campaigns = [
    { name: "December product update", channel: "WhatsApp", audience: "18,420", status: "Scheduled", date: "Dec 14, 09:00" },
    { name: "Customer reactivation", channel: "Email", audience: "6,850", status: "Draft", date: "Not scheduled" },
    { name: "Winter offers", channel: "SMS", audience: "32,100", status: "Live", date: "Dec 10, 12:30" },
    { name: "New user onboarding", channel: "WhatsApp", audience: "2,340", status: "Scheduled", date: "Dec 15, 11:00" },
  ].filter((item) => filter === "All campaigns" || item.status === filter);

  return (
    <div className="remote-page">
      <div className="remote-intro"><div><span className="eyebrow">REMOTE APPLICATION · CAMPAIGN MANAGEMENT</span><h1>Campaigns</h1><p>Sample campaign operations owned by a separate domain build. The host does not import this page's internal components or state.</p></div><span className="remote-chip">REMOTE :3002</span></div>
      <div className="remote-context"><span>Active workspace</span><strong>{workspace.workspaceName}</strong><code>{workspace.workspaceId}</code></div>
      <div className="remote-stat-grid"><article className="remote-stat"><span>TOTAL CAMPAIGNS</span><strong>24</strong><small>Across all channels</small></article><article className="remote-stat"><span>ACTIVE</span><strong>08</strong><small>Currently delivering</small></article><article className="remote-stat"><span>AVG. DELIVERY</span><strong>97.8%</strong><small>Last 30 days</small></article></div>
      <section className="remote-panel"><div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12,flexWrap:"wrap"}}><h2>Campaign list</h2><div className="remote-actions">{["All campaigns","Live","Scheduled","Draft"].map((value)=><button key={value} className="remote-button" onClick={()=>setFilter(value)} style={filter===value?{background:"#dff1eb",color:"#276c59",borderColor:"#bcdccd"}:{}}>{value}</button>)}</div></div><table className="data-table"><thead><tr><th>CAMPAIGN</th><th>CHANNEL</th><th>AUDIENCE</th><th>STATUS</th><th>SCHEDULE</th></tr></thead><tbody>{campaigns.map((item)=><tr key={item.name}><td>{item.name}</td><td>{item.channel}</td><td>{item.audience}</td><td><span className={`table-status ${item.status === "Draft" ? "warn" : ""}`}>{item.status}</span></td><td>{item.date}</td></tr>)}</tbody></table>{campaigns.length===0&&<p>No campaigns match this filter.</p>}</section>
      <div className="notice"><strong>Ownership boundary:</strong> campaign validation, scheduling rules, and campaign data access belong to this remote's domain. The host should not duplicate those rules.</div>
    </div>
  );
}
