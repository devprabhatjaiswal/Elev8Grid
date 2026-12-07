import React,{useState} from 'react';
import {createRoot} from 'react-dom/client';
import {columns,type Task} from './data';
import {TaskCard} from './components/TaskCard';
import {TaskDetails} from './components/TaskDetails';
import {useHealth} from './useHealth';
import './style.css';
function App(){
 const status=useHealth();
 const [query,setQuery]=useState('');
 const [priority,setPriority]=useState('All');
 const [assignee,setAssignee]=useState('All');
 const [selected,setSelected]=useState<Task|null>(null);
 const filtered=columns.map(column=>({...column,tasks:column.tasks.filter(task=>`${task.id} ${task.title} ${task.description}`.toLowerCase().includes(query.trim().toLowerCase())&&(priority==='All'||task.priority===priority)&&(assignee==='All'||task.assignee===assignee))}));
 return <div className="layout"><aside><div className="brand"><span className="logo">E</span> Elev8Grid</div><div className="workspace"><small>WORKSPACE</small><strong>Demo workspace</strong></div><small>BOARDS</small><nav aria-label="Boards"><span className="selected" aria-current="page">▦ &nbsp; Project planning</span></nav><div className="sidebar-note">Development preview<br/>Local sample data</div></aside><main><header><span>Workspace / Project planning</span><span role="status" className="health"><i className={status==='API reachable'?'online':''}/>{status}</span></header><section className="intro"><div><h1>Project planning</h1><p>Track development tasks and project milestones.</p></div><span className="preview">Read-only preview</span></section><div className="toolbar"><label>Search<input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search tasks…"/></label><label>Priority<select value={priority} onChange={e=>setPriority(e.target.value)}>{['All','High','Medium','Low'].map(v=><option key={v}>{v}</option>)}</select></label><label>Assignee<select value={assignee} onChange={e=>setAssignee(e.target.value)}>{['All','Alex','Sam'].map(v=><option key={v}>{v}</option>)}</select></label><button className="reset" onClick={()=>{setQuery('');setPriority('All');setAssignee('All')}}>Clear filters</button></div><p className="count" aria-live="polite">{filtered.reduce((n,c)=>n+c.tasks.length,0)} tasks shown</p><div className="board">{filtered.map(column=><section className="column" key={column.name}><h2>{column.name}<span>{column.tasks.length}</span></h2>{column.tasks.map(task=><TaskCard key={task.id} task={task} onOpen={()=>setSelected(task)}/>)}{!column.tasks.length&&<p className="empty">No matching tasks</p>}</section>)}</div><footer>Sample board only. Accounts, persistence and collaboration are planned for later stages.</footer></main>{selected&&<TaskDetails task={selected} onClose={()=>setSelected(null)}/>}</div>
}
createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>);
