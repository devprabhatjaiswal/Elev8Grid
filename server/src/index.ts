import {app} from './app.js';
import express from 'express';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const port=Number(process.env.PORT??4000);
// Serve the built SPA and API on one origin in production.
const host=express();
host.disable('x-powered-by');
host.use((req,res,next)=>{if(req.path==='/api'||req.path.startsWith('/api/'))app(req,res,next);else next()});
if(process.env.NODE_ENV==='production'){
 const root=fileURLToPath(new URL('../../client/dist/',import.meta.url));
 host.use(express.static(root));
 host.get('*',(_req,res)=>res.sendFile(path.join(root,'index.html')));
}else host.use(app);
host.listen(port,()=>console.log(`Elev8Grid listening on ${port}`));
