const steps=['Backlog','In progress','Review','Done'];
const card=t=>`<article><b>${esc(t.title)}</b><br>${esc(t.who)}, ${esc(t.priority)} priority ${esc(t.due)}<br><select onchange="send('/status',{id:${t.id},status:this.value})">${steps.map(s=>`<option ${s===t.status?'selected':''}>${s}</option>`).join('')}</select>${t.comments.map(c=>`<div><b>${esc(c.name)}:</b> ${esc(c.text)}</div>`).join('')}<input id="c${t.id}" placeholder="Comment"><button onclick="send('/comments',{id:${t.id},text:$('#c${t.id}').value})">Post</button></article>`;
async function load(){if(!me)return $('#board').innerHTML='<p>Register or sign in to start.</p>';
 const list=await api('/board');
 $('#board').innerHTML=list.map(p=>`<h2>${esc(p.name)}</h2><p>Members: ${p.members.map(m=>esc(m.name)).join(', ')}</p>${p.owner===me.id?`<input id="m${p.id}" placeholder="Member username"><button onclick="send('/members',{pid:${p.id},name:$('#m${p.id}').value})">Add member</button><br>`:''}
 <input id="t${p.id}" placeholder="Task title"><select id="a${p.id}">${p.members.map(m=>`<option value="${m.id}">${esc(m.name)}</option>`).join('')}</select><select id="r${p.id}"><option>Low</option><option selected>Medium</option><option>High</option></select><input id="d${p.id}" type="date"><button onclick="addTask(${p.id})">Add task</button>
 <div class="board">${steps.map(s=>`<section><h3>${s}</h3>${p.tasks.filter(t=>t.status===s).map(card).join('')}</section>`).join('')}</div>`).join('')||'<p>No projects yet. Create one above.</p>'}
const addTask=id=>send('/tasks',{pid:id,title:$('#t'+id).value,assignee:$('#a'+id).value,priority:$('#r'+id).value,due:$('#d'+id).value});
async function send(url,body){await api(url,body);await load()}
account();load();
