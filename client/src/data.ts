export type Task = { id: string; title: string; description: string; priority: 'High' | 'Medium' | 'Low'; assignee: string; due: string };
export const columns: { name: string; tasks: Task[] }[] = [
 {name:'To do',tasks:[{id:'E8-04',title:'Define workspace permissions',description:'Document the actions allowed for each workspace role.',priority:'High',assignee:'Alex',due:'Dec 12'},{id:'E8-05',title:'Design database schema',description:'Map users, workspaces, boards, lists and cards.',priority:'Medium',assignee:'Sam',due:'Dec 14'}]},
 {name:'In progress',tasks:[{id:'E8-03',title:'Build board layout',description:'Create a responsive board with accessible task controls.',priority:'Medium',assignee:'Sam',due:'Dec 10'}]},
 {name:'Done',tasks:[{id:'E8-01',title:'Set up project repository',description:'Initialize the client and server workspaces.',priority:'Low',assignee:'Alex',due:'Dec 7'},{id:'E8-02',title:'Define project scope',description:'Review requirements and plan implementation stages.',priority:'Low',assignee:'Sam',due:'Dec 8'}]}
];
