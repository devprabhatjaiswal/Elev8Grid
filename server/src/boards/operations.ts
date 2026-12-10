import { Router } from 'express';
import { Prisma } from '@prisma/client';
import { z } from 'zod';
import { getDb } from '../db.js';
import { requireAuth, requireTrustedOrigin } from '../auth/middleware.js';
import { hasPermission, PERMISSIONS } from '../workspaces/permissions.js';
import { BoardError } from './service.js';
export const operationsRouter = Router();
const schema = z.object({id:z.string().min(1).max(100), revision:z.number().int().nonnegative(), action:z.enum(['list.create','list.rename','list.archive','list.restore','card.create','card.edit','card.archive','card.restore','card.move','card.comment','card.check','card.assign','card.label','undo']), entityId:z.string().max(100).optional(), listId:z.string().max(100).optional(), title:z.string().trim().min(1).max(200).optional(), description:z.string().max(10000).optional(), dueAt:z.string().datetime().nullable().optional(), position:z.number().int().nonnegative().max(100000).optional(), userId:z.string().max(100).optional(), done:z.boolean().optional()}).strict();
const fail=(status:number,message:string):never=>{throw new BoardError(status,message)};
const json=(x:unknown):Prisma.InputJsonValue=>JSON.parse(JSON.stringify(x));
operationsRouter.use(requireAuth);
// Ephemeral presence, scoped to one server instance.
const presence = new Map<string, Map<string, {userId:string; name:string; cardId:string|null; seen:number}>>();
operationsRouter.post('/:boardId/presence',requireTrustedOrigin,async(req,res,next)=>{try{
 const input=z.object({session:z.string().uuid(),cardId:z.string().max(100).nullable()}).strict().safeParse(req.body);
 if(!input.success){res.status(400).json({error:'Invalid presence'});return;}
 const board=await getDb().board.findFirst({where:{id:req.params.boardId,workspace:{members:{some:{userId:res.locals.userId}}}},select:{id:true,workspace:{select:{members:{select:{userId:true,user:{select:{name:true}}}}}}}});
 if(!board){res.status(404).json({error:'Board not found'});return;}
 const now=Date.now();for(const [id,entries] of presence){for(const [key,value] of entries){if(now-value.seen>10000)entries.delete(key);}if(!entries.size)presence.delete(id);}
 const members=board.workspace.members;const member=members.find(m=>m.userId===res.locals.userId)!;
 const entries=presence.get(board.id)??new Map();presence.set(board.id,entries);
 const cardId=input.data.cardId && await getDb().card.findFirst({where:{id:input.data.cardId,list:{boardId:board.id}},select:{id:true}})?input.data.cardId:null;
 entries.set(member.userId+':'+input.data.session,{userId:member.userId,name:member.user.name,cardId,seen:now});
 res.set('Cache-Control','no-store').json({presence:[...entries.values()].filter(p=>members.some(m=>m.userId===p.userId))});
}catch(e){next(e)}});
operationsRouter.get('/:boardId/state',async(req,res,next)=>{try{
 const board=await getDb().board.findFirst({where:{id:req.params.boardId,workspace:{members:{some:{userId:res.locals.userId}}}},include:{lists:{orderBy:[{position:'asc'},{id:'asc'}],include:{cards:{orderBy:[{position:'asc'},{id:'asc'}],include:{comments:{include:{author:{select:{name:true}}}},checklist:true,assignments:true,labels:{include:{label:true}}}}}},workspace:{select:{members:{select:{userId:true,role:true,user:{select:{name:true}}}}}},activities:{orderBy:{revision:'desc'},take:100}}});
 if(!board){res.status(404).json({error:'Board not found'});return;} res.set('Cache-Control','no-store').json({board});
}catch(e){next(e)}});
operationsRouter.post('/:boardId/operations',requireTrustedOrigin,async(req,res,next)=>{const parsed=schema.safeParse(req.body);if(!parsed.success){res.status(400).json({error:'Invalid operation'});return;}const op=parsed.data;const actorId:string=res.locals.userId;const boardId=req.params.boardId;
try{const result=await getDb().$transaction(async tx=>{
 const board=await tx.board.findFirst({where:{id:boardId,workspace:{members:{some:{userId:actorId}}}},include:{workspace:{select:{members:{where:{userId:actorId}}}}}});
 if(!board) return fail(404,'Board not found');
 if(!hasPermission(board.workspace.members[0].role,PERMISSIONS.MANAGE_TASKS)) return fail(403,'Read-only access');
 const prior=await tx.operation.findUnique({where:{boardId_actorId_id:{boardId,actorId,id:op.id}}});if(prior)return prior.result;
 if(board.archivedAt||board.revision!==op.revision)return fail(409,'Board changed or archived. Review before retrying.');
 const changed=await tx.board.updateMany({where:{id:boardId,revision:op.revision,archivedAt:null},data:{revision:{increment:1}}});if(changed.count!==1)return fail(409,'Board changed');
 const list=async(id:string|undefined,archived=false)=>{const row=await tx.boardList.findFirst({where:{id:id||'',boardId,...(archived?{}:{archivedAt:null})}});return row||fail(404,'List not found')};
 const card=async(id:string|undefined,archived=false)=>{const row=await tx.card.findFirst({where:{id:id||'',list:{boardId,archivedAt:null},...(archived?{}:{archivedAt:null})}});return row||fail(404,'Card not found')};
 const title=()=>op.title||fail(400,'Title required');let before:unknown=null,after:unknown=null,entityId=op.entityId||'',entityType=op.action.startsWith('list.')?'list':'card';
 if(op.action==='list.create'){const max=await tx.boardList.aggregate({where:{boardId},_max:{position:true}});const row=await tx.boardList.create({data:{boardId,name:title(),position:(max._max.position??-1)+1}});after=row;entityId=row.id;}
 else if(op.action.startsWith('list.')){const row=await list(op.entityId,op.action==='list.restore');before=row;after=await tx.boardList.update({where:{id:row.id},data:{version:{increment:1},...(op.action==='list.rename'?{name:title()}:{archivedAt:op.action==='list.archive'?new Date():null})}});}
 else if(op.action==='card.create'){const l=await list(op.listId);const max=await tx.card.aggregate({where:{listId:l.id},_max:{position:true}});const row=await tx.card.create({data:{listId:l.id,title:title(),position:(max._max.position??-1)+1}});after=row;entityId=row.id;}
 else if(op.action==='undo'){const a=await tx.activity.findFirst({where:{id:op.entityId||'',boardId,actorId,revision:board.revision,action:'card.edit'}});if(!a||!a.before||typeof a.before!=='object'||Array.isArray(a.before))return fail(409,'Only your latest card edit can be undone');const c=await card(a.entityId);const old=a.before as {title:string;description:string;dueAt:string|null};before=c;entityId=c.id;after=await tx.card.update({where:{id:c.id},data:{title:old.title,description:old.description,dueAt:old.dueAt?new Date(old.dueAt):null,version:{increment:1}}});}
 else {const c=await card(op.entityId,op.action==='card.restore');before=c;
 switch(op.action){
 case 'card.edit':after=await tx.card.update({where:{id:c.id},data:{title:op.title,description:op.description,dueAt:op.dueAt===undefined?undefined:op.dueAt?new Date(op.dueAt):null,version:{increment:1}}});break;
 case 'card.archive':case 'card.restore':after=await tx.card.update({where:{id:c.id},data:{archivedAt:op.action==='card.archive'?new Date():null,version:{increment:1}}});break;
 case 'card.move':{const l=await list(op.listId);const rows=await tx.card.findMany({where:{listId:l.id,archivedAt:null,id:{not:c.id}},orderBy:[{position:'asc'},{id:'asc'}]});const ids=rows.map(r=>r.id);ids.splice(Math.min(op.position??ids.length,ids.length),0,c.id);for(let i=0;i<ids.length;i++)await tx.card.update({where:{id:ids[i]},data:{listId:l.id,position:i,version:{increment:1}}});after=await tx.card.findUnique({where:{id:c.id}});break;}
 case 'card.comment':after=await tx.comment.create({data:{cardId:c.id,authorId:actorId,body:title()}});break;
 case 'card.check':if(op.listId){const r=await tx.checklistItem.updateMany({where:{id:op.listId,cardId:c.id},data:{done:op.done??false}});if(!r.count)return fail(404,'Checklist item not found');after=r;}else{after=await tx.checklistItem.create({data:{cardId:c.id,title:title(),position:await tx.checklistItem.count({where:{cardId:c.id}})}});}break;
 case 'card.assign':{const uid=op.userId||'';if(!await tx.membership.findUnique({where:{workspaceId_userId:{workspaceId:board.workspaceId,userId:uid}}}))return fail(400,'Invalid assignee');if(op.done===false){after=await tx.assignment.deleteMany({where:{cardId:c.id,userId:uid}});}else{after=await tx.assignment.upsert({where:{cardId_userId:{cardId:c.id,userId:uid}},create:{cardId:c.id,userId:uid},update:{}});await tx.notification.create({data:{userId:uid,kind:'assignment',message:`Assigned to ${c.title}`,dedupeKey:`${boardId}:${actorId}:${op.id}`}});}break;}
 case 'card.label':{const label=await tx.label.upsert({where:{workspaceId_name:{workspaceId:board.workspaceId,name:title()}},create:{workspaceId:board.workspaceId,name:title(),color:'#6366f1'},update:{}});after=await tx.cardLabel.upsert({where:{cardId_labelId:{cardId:c.id,labelId:label.id}},create:{cardId:c.id,labelId:label.id},update:{}});break;}
 default:return fail(400,'Unsupported operation');}}
 const revision=board.revision+1;await tx.activity.create({data:{boardId,actorId,entityId,entityType,action:op.action,revision,before:before===null?Prisma.JsonNull:json(before),after:after===null?Prisma.JsonNull:json(after)}});const result={revision,entityId};await tx.operation.create({data:{boardId,actorId,id:op.id,result}});return result;
 },{isolationLevel:Prisma.TransactionIsolationLevel.Serializable,timeout:30000,maxWait:10000});res.json(result);
}catch(e){if(e instanceof BoardError){res.status(e.status).json({error:e.message});return;}if(e instanceof Prisma.PrismaClientKnownRequestError&&['P2034','P2002'].includes(e.code)){res.status(409).json({error:'Concurrent operation. Review and retry.'});return;}next(e)}});
export const notificationRouter=Router();notificationRouter.use(requireAuth);notificationRouter.get('/',async(_req,res,next)=>{try{res.json({notifications:await getDb().notification.findMany({where:{userId:res.locals.userId},orderBy:{createdAt:'desc'},take:50})})}catch(e){next(e)}});notificationRouter.post('/:id/read',requireTrustedOrigin,async(req,res,next)=>{try{await getDb().notification.updateMany({where:{id:req.params.id,userId:res.locals.userId},data:{readAt:new Date()}});res.json({ok:true})}catch(e){next(e)}});
