import type { Task } from '../data';
export function TaskCard({task,onOpen}:{task:Task;onOpen:()=>void}) {
 return <button className="task" onClick={onOpen}><span className="task-id">{task.id}</span><strong>{task.title}</strong><span className={'priority '+task.priority.toLowerCase()}>{task.priority}</span><span className="task-footer"><span>{task.due}</span><span className="avatar" title={task.assignee}>{task.assignee.slice(0,1)}</span></span></button>;
}
