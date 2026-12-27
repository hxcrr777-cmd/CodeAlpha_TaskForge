const express=require('express'),{DatabaseSync}=require('node:sqlite');
const app=express(),db=new DatabaseSync('tasks.db');
app.use(express.json(),express.static('public'));
const {need}=require('./auth')(app,db);
db.exec(`CREATE TABLE IF NOT EXISTS projects(id INTEGER PRIMARY KEY,name TEXT,owner INTEGER);
CREATE TABLE IF NOT EXISTS members(pid INTEGER,uid INTEGER,UNIQUE(pid,uid));
CREATE TABLE IF NOT EXISTS tasks(id INTEGER PRIMARY KEY,pid INTEGER,title TEXT,assignee INTEGER,priority TEXT,due TEXT,status TEXT DEFAULT 'Backlog');
CREATE TABLE IF NOT EXISTS comments(id INTEGER PRIMARY KEY,tid INTEGER,uid INTEGER,text TEXT)`);
const all=(s,...a)=>db.prepare(s).all(...a),get=(s,...a)=>db.prepare(s).get(...a),run=(s,...a)=>db.prepare(s).run(...a);
const clean=v=>String(v||'').trim().slice(0,300),bad=(res,error)=>res.status(400).json({error});
const member=(pid,uid)=>get('SELECT 1 FROM members WHERE pid=? AND uid=?',pid,uid);
const task=(id,uid)=>{const t=get('SELECT * FROM tasks WHERE id=?',Number(id));return t&&member(t.pid,uid)?t:null};
app.get('/api/board',need,(req,res)=>res.json(all('SELECT p.* FROM projects p JOIN members m ON m.pid=p.id WHERE m.uid=?',req.uid).map(p=>({...p,
 members:all('SELECT u.id,u.name FROM users u JOIN members m ON m.uid=u.id WHERE m.pid=?',p.id),
 tasks:all('SELECT t.*,u.name who FROM tasks t LEFT JOIN users u ON u.id=t.assignee WHERE pid=?',p.id).map(t=>({...t,comments:all('SELECT c.text,u.name FROM comments c JOIN users u ON u.id=c.uid WHERE tid=?',t.id)}))}))));
app.post('/api/projects',need,(req,res)=>{const n=clean(req.body.name);if(!n)return bad(res,'Enter a project name.');
 const id=run('INSERT INTO projects(name,owner) VALUES(?,?)',n,req.uid).lastInsertRowid;run('INSERT INTO members VALUES(?,?)',id,req.uid);res.json({})});
app.post('/api/members',need,(req,res)=>{const pid=Number(req.body.pid),u=get('SELECT id FROM users WHERE name=?',clean(req.body.name));
 if(!get('SELECT 1 FROM projects WHERE id=? AND owner=?',pid,req.uid))return bad(res,'Only the project owner can add members.');
 if(!u)return bad(res,'No user with that name. Ask them to register first.');run('INSERT OR IGNORE INTO members VALUES(?,?)',pid,u.id);res.json({})});
app.post('/api/tasks',need,(req,res)=>{const {pid,assignee,priority,due}=req.body,t=clean(req.body.title);
 if(!t||!member(Number(pid),req.uid)||!member(Number(pid),Number(assignee)))return bad(res,'Enter a title and choose a project member.');
 run('INSERT INTO tasks(pid,title,assignee,priority,due) VALUES(?,?,?,?,?)',Number(pid),t,Number(assignee),clean(priority),clean(due));res.json({})});
app.post('/api/status',need,(req,res)=>{const t=task(req.body.id,req.uid);if(!t||!['Backlog','In progress','Review','Done'].includes(req.body.status))return bad(res,'Task could not be moved.');
 run('UPDATE tasks SET status=? WHERE id=?',req.body.status,t.id);res.json({})});
app.post('/api/comments',need,(req,res)=>{const t=task(req.body.id,req.uid),text=clean(req.body.text);if(!t||!text)return bad(res,'Write a comment first.');
 run('INSERT INTO comments(tid,uid,text) VALUES(?,?,?)',t.id,req.uid,text);res.json({})});
app.listen(process.env.PORT||3000,()=>console.log('http://localhost:'+(process.env.PORT||3000)));
