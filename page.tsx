"use client";
import { useEffect, useMemo, useState } from "react";
import { Hash, Users, Shield, Image as ImageIcon, Home, MessageSquare, RefreshCw, ExternalLink } from "lucide-react";

type Channel = { id:string; name:string; type:number; parent_id?:string|null; topic?:string|null };
type Role = { id:string; name:string; color:number; position:number };
type Member = { id:string; username:string; globalName?:string|null; avatar?:string|null; roles:string[] };
type ServerData = { guild:any; channels:Channel[]; roles:Role[] };
type Message = { id:string; content:string; timestamp:string; author:{username:string;globalName?:string;avatar?:string|null}; attachments:{url:string;filename:string;contentType?:string}[] };

const invite = "https://discord.gg/worstgen";
const hex = (n:number) => n ? `#${n.toString(16).padStart(6,"0")}` : "#9b7bff";

export default function HomePage() {
  const [data,setData] = useState<ServerData|null>(null);
  const [members,setMembers] = useState<Member[]>([]);
  const [messages,setMessages] = useState<Message[]>([]);
  const [selected,setSelected] = useState<string>("");
  const [tab,setTab] = useState("overview");
  const [search,setSearch] = useState("");
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState("");

  async function load() {
    setLoading(true); setError("");
    try {
      const [s,m] = await Promise.all([fetch("/api/server",{cache:"no-store"}),fetch("/api/members",{cache:"no-store"})]);
      const sj = await s.json(), mj = await m.json();
      if(!s.ok) throw new Error(sj.error || "Could not load server");
      setData(sj); setMembers(mj.members || []);
    } catch(e) { setError(e instanceof Error ? e.message : "Connection failed"); }
    finally { setLoading(false); }
  }
  useEffect(()=>{ load(); const t=setInterval(load,60000); return ()=>clearInterval(t); },[]);
  useEffect(()=>{ if(!selected) {setMessages([]);return;} fetch(`/api/messages/${selected}`,{cache:"no-store"}).then(r=>r.json()).then(j=>setMessages(j.messages||[])).catch(()=>setMessages([])); },[selected]);

  const categories = useMemo(()=>data?.channels.filter(c=>c.type===4)||[],[data]);
  const textChannels = useMemo(()=>data?.channels.filter(c=>[0,5].includes(c.type))||[],[data]);
  const filteredMembers = useMemo(()=>members.filter(m=>(m.globalName||m.username).toLowerCase().includes(search.toLowerCase())),[members,search]);
  const roleMap = useMemo(()=>new Map((data?.roles||[]).map(r=>[r.id,r])),[data]);
  const grouped = categories.map(cat=>({cat,items:textChannels.filter(c=>c.parent_id===cat.id)}));
  const uncategorized = textChannels.filter(c=>!c.parent_id);

  return <main className="shell">
    <header className="topbar">
      <div className="brand"><div className="logo">WG</div><div><strong>WORST GENERATION</strong><small>COMMUNITY PORTAL</small></div></div>
      <a className="join" href={invite} target="_blank" rel="noreferrer">JOIN SERVER <ExternalLink size={13} style={{verticalAlign:"middle",marginLeft:5}}/></a>
    </header>
    <section className="hero">
      <div className="eyebrow">WELCOME TO THE COMMUNITY</div>
      <h1>{data?.guild?.name || "WORST GENERATION"}</h1>
      <p>{data?.guild?.description || "A community beyond ordinary. Explore our channels, members and community roles."}</p>
      <div className="status"><span className="dot"/> COMMUNITY PORTAL <span style={{color:"#8f879f"}}>·</span> {loading?"SYNCING":"CONNECTED"}</div>
    </section>
    <section className="stats">
      <div className="stat"><span><Users size={13} style={{verticalAlign:"middle"}}/> MEMBERS</span><strong>{data?.guild?.memberCount?.toLocaleString() ?? "—"}</strong></div>
      <div className="stat"><span><MessageSquare size={13} style={{verticalAlign:"middle"}}/> CHANNELS</span><strong>{textChannels.length || "—"}</strong></div>
      <div className="stat"><span><Shield size={13} style={{verticalAlign:"middle"}}/> ROLES</span><strong>{data?.roles.length ?? "—"}</strong></div>
      <div className="stat"><span><Users size={13} style={{verticalAlign:"middle"}}/> ONLINE</span><strong>{data?.guild?.presenceCount?.toLocaleString() ?? "—"}</strong></div>
    </section>
    <div className="layout">
      <aside className="panel sidebar">
        <div className="section-label">MAIN MENU</div>
        {[
          ["overview","Overview",Home],["channels","Channels",Hash],["members","Members",Users],["roles","Roles",Shield],["media","Channel feed",ImageIcon]
        ].map(([id,label,Icon]:any)=><button key={id} className={`nav ${tab===id?"active":""}`} onClick={()=>{setTab(id);setSelected("");}}><Icon size={16}/>{label}</button>)}
      </aside>
      <section className="content">
        {error && <div className="panel error">{error}<br/><button className="nav" onClick={load}><RefreshCw size={14}/> Retry</button><small>Check your environment variables and bot permissions.</small></div>}
        {tab==="overview" && <>
          <div className="panel"><div className="panel-head"><div><h2>Server Overview</h2><div className="muted">A live snapshot of the WG community</div></div><button className="nav" onClick={load}><RefreshCw size={14}/> Refresh</button></div>
            <div className="muted">Browse the navigation to explore public channels, member directory and server roles. Data refreshes every 60 seconds.</div>
          </div>
          <div className="panel"><div className="panel-head"><h2>Channel Directory</h2><span className="muted">{textChannels.length} channels</span></div><div className="channel-list">{textChannels.slice(0,8).map(c=><button className="channel" key={c.id} onClick={()=>{setTab("media");setSelected(c.id);}}><Hash className="hash" size={18}/><span style={{minWidth:0,textAlign:"left"}}><b>{c.name}</b><small>{c.topic||"Open channel"}</small></span></button>)}</div></div>
        </>}
        {tab==="channels" && <div className="panel"><div className="panel-head"><div><h2>Channel Explorer</h2><div className="muted">Categories and text channels</div></div></div>
          {grouped.map(g=><div key={g.cat.id} style={{marginBottom:20}}><div className="section-label">{g.cat.name.toUpperCase()}</div><div className="channel-list">{g.items.map(c=><button className="channel" key={c.id} onClick={()=>{setTab("media");setSelected(c.id);}}><Hash className="hash" size={18}/><span style={{minWidth:0,textAlign:"left"}}><b>{c.name}</b><small>{c.topic||"View public feed"}</small></span></button>)}</div></div>)}
          {uncategorized.length>0 && <><div className="section-label">OTHER CHANNELS</div><div className="channel-list">{uncategorized.map(c=><button className="channel" key={c.id} onClick={()=>{setTab("media");setSelected(c.id);}}><Hash className="hash"/><b>{c.name}</b></button>)}</div></>}
        </div>}
        {tab==="members" && <div className="panel"><div className="panel-head"><div><h2>Community Members</h2><div className="muted">Member directory · up to 1,000 members per request</div></div><input className="search" placeholder="Search members..." value={search} onChange={e=>setSearch(e.target.value)}/></div><div className="member-list">{filteredMembers.map(m=><div className="member" key={m.id}><div className="avatar">{m.avatar?<img src={m.avatar} alt=""/>:(m.username[0]||"W").toUpperCase()}</div><div style={{minWidth:0}}><b>{m.globalName||m.username}</b><small>{m.roles.map(id=>roleMap.get(id)?.name).filter(Boolean).slice(0,3).join(" · ")||"Member"}</small></div></div>)}</div>{!members.length&&<div className="empty">No member data available. Enable the Server Members Intent and check bot permissions.</div>}</div>}
        {tab==="roles" && <div className="panel"><div className="panel-head"><div><h2>Role Hierarchy</h2><div className="muted">Server roles ordered by position</div></div></div><div className="role-list">{(data?.roles||[]).map(r=><span className="role" key={r.id} style={{borderColor:hex(r.color)+"66",color:hex(r.color)}}>{r.name}</span>)}</div>{!data?.roles.length&&<div className="empty">No roles found.</div>}</div>}
        {tab==="media" && <div className="panel"><div className="panel-head"><div><h2>Channel Feed</h2><div className="muted">Messages and attachments from approved public channels</div></div><select className="search" value={selected} onChange={e=>setSelected(e.target.value)}><option value="">Choose a channel</option>{textChannels.map(c=><option key={c.id} value={c.id}>#{c.name}</option>)}</select></div>
          {!selected?<div className="empty">Select a public channel to view its recent feed.</div>:messages.length===0?<div className="empty">No messages available, or this channel is not approved for public viewing.</div>:messages.map(m=><div className="message" key={m.id}><div className="message-head"><div className="avatar">{m.author.avatar?<img src={m.author.avatar} alt=""/>:(m.author.username[0]||"W").toUpperCase()}</div><b>{m.author.globalName||m.author.username}</b><small>{new Date(m.timestamp).toLocaleString()}</small></div><p>{m.content}</p>{m.attachments.map(a=><div key={a.url} style={{marginTop:9}}>{a.contentType?.startsWith("image/")?<a href={a.url} target="_blank" rel="noreferrer"><img src={a.url} alt={a.filename} style={{maxWidth:"min(100%,420px)",maxHeight:300,borderRadius:12}}/></a>:<a href={a.url} target="_blank" rel="noreferrer" style={{color:"#bba8ff",fontSize:12}}>{a.filename}</a>}</div>)}</div>)}
        </div>}
      </section>
    </div>
    <footer className="footer">WORST GENERATION · COMMUNITY PORTAL · BUILT FOR THE COMMUNITY</footer>
  </main>;
}
