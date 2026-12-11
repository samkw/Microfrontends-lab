import { useEffect, useState } from "react";
import { getWorkspaceContext, subscribeToWorkspaceChanges, type WorkspaceContext } from "@contracts";

export default function AnalyticsPage() {
  const [workspace, setWorkspace] = useState<WorkspaceContext>(getWorkspaceContext);
  const [period, setPeriod] = useState("Last 30 days");

  useEffect(() => subscribeToWorkspaceChanges(setWorkspace), []);

  return (
    <div className="remote-page">
      <div className="remote-intro"><div><span className="eyebrow">REMOTE APPLICATION · ANALYTICS</span><h1>Analytics overview</h1><p>A sample domain page exposed by the Analytics build and loaded by the host at runtime. Metrics are static demo data.</p></div><span className="remote-chip">REMOTE :3001</span></div>
      <div className="remote-context"><span>Active workspace</span><strong>{workspace.workspaceName}</strong><code>{workspace.workspaceId}</code></div>
      <div className="remote-actions"><button className="remote-button" onClick={() => setPeriod("Last 7 days")}>Last 7 days</button><button className="remote-button" onClick={() => setPeriod("Last 30 days")}>Last 30 days</button><button className="remote-button" onClick={() => setPeriod("Quarter to date")}>Quarter to date</button><span className="muted" style={{fontSize:10,alignSelf:"center"}}>Showing: {period}</span></div>
      <div className="remote-stat-grid"><article className="remote-stat"><span>MESSAGES PROCESSED</span><strong>1.28M</strong><small>+12.8% vs previous period</small></article><article className="remote-stat"><span>ACTIVE CONTACTS</span><strong>84.6K</strong><small>+6.2% vs previous period</small></article><article className="remote-stat"><span>DELIVERY RATE</span><strong>98.4%</strong><small>+0.7 percentage points</small></article></div>
      <section className="remote-panel"><h2>Engagement trend · {period}</h2><div className="bar-chart">{[{day:"Mon",v:42},{day:"Tue",v:65},{day:"Wed",v:52},{day:"Thu",v:83},{day:"Fri",v:72},{day:"Sat",v:58},{day:"Sun",v:92}].map((item)=><div className="bar-group" key={item.day}><div className="bar" style={{height:`${item.v}%`}} /><small>{item.day}</small></div>)}</div></section>
      <section className="remote-panel"><h2>Recent report activity</h2><table className="data-table"><thead><tr><th>REPORT</th><th>OWNER</th><th>UPDATED</th><th>STATUS</th></tr></thead><tbody><tr><td>Weekly engagement</td><td>Priya S.</td><td>Today, 10:24</td><td><span className="table-status">Ready</span></td></tr><tr><td>Channel performance</td><td>Arjun K.</td><td>Yesterday</td><td><span className="table-status">Ready</span></td></tr><tr><td>Audience growth</td><td>Meera R.</td><td>Yesterday</td><td><span className="table-status warn">Processing</span></td></tr></tbody></table></section>
    </div>
  );
}
