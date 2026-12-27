const crypto=require('crypto');
const hash=(p,s)=>crypto.scryptSync(p,s,32).toString('hex');
module.exports=(app,db)=>{
db.exec(`CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY,name TEXT UNIQUE,pass TEXT,salt TEXT,bio TEXT DEFAULT '');
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,uid INTEGER)`);
const login=(res,id,name)=>{const token=crypto.randomBytes(24).toString('hex');db.prepare('INSERT INTO sessions VALUES(?,?)').run(token,id);res.json({token,id,name})};
app.post('/api/register',(req,res)=>{const name=String(req.body.name||'').trim(),p=String(req.body.password||'');
 if(name.length<3||p.length<6)return res.status(400).json({error:'Name needs 3+ characters, password 6+.'});
 const s=crypto.randomBytes(16).toString('hex');
 try{const r=db.prepare('INSERT INTO users(name,pass,salt) VALUES(?,?,?)').run(name,hash(p,s),s);login(res,Number(r.lastInsertRowid),name)}
 catch{res.status(409).json({error:'That name is taken.'})}});
app.post('/api/login',(req,res)=>{const u=db.prepare('SELECT * FROM users WHERE name=?').get(String(req.body.name||'').trim());
 if(!u||hash(String(req.body.password||''),u.salt)!==u.pass)return res.status(401).json({error:'Wrong name or password.'});
 login(res,u.id,u.name)});
const who=req=>db.prepare('SELECT uid FROM sessions WHERE token=?').get((req.headers.authorization||'').slice(7))?.uid||0;
return {who,need:(req,res,next)=>(req.uid=who(req))?next():res.status(401).json({error:'Please sign in first.'})};
};
