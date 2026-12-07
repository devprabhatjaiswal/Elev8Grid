import express from 'express';
export const app=express();
app.disable('x-powered-by');
app.use(express.json({limit:'100kb'}));
app.get('/api/health',(_req,res)=>{res.json({status:'ok'});});
app.use((_req,res)=>{res.status(404).json({error:'Not found'});});
const errorHandler: express.ErrorRequestHandler=(err,_req,res,_next)=>{const status=err.type==='entity.parse.failed'?400:err.type==='entity.too.large'?413:500;res.status(status).json({error:status===500?'Internal server error':'Invalid request body'});};
app.use(errorHandler);
