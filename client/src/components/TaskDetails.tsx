import {useEffect,useRef} from 'react';
import type {Task} from '../data';
export function TaskDetails({task,onClose}:{task:Task;onClose:()=>void}) {
 const dialog=useRef<HTMLDialogElement>(null);
 useEffect(()=>{dialog.current?.showModal()},[]);
 return <dialog ref={dialog} onCancel={onClose}><div className="detail-header"><span>{task.id}</span><button onClick={onClose} aria-label="Close details">×</button></div><h2>{task.title}</h2><p>{task.description}</p><dl><dt>Priority</dt><dd>{task.priority}</dd><dt>Assignee</dt><dd>{task.assignee}</dd><dt>Due date</dt><dd>{task.due}</dd></dl><p className="muted">Sample task · editing is not available yet.</p></dialog>;
}
