import { defineMock, mock } from '@dessn/mocking';
import { senders, digests, emails, gmail, feedback, session } from './data/journal.data.mock';
const json = (options: any) => JSON.parse(String(options?.body ?? '{}'));
const failure = (message: string, status=400) => new Response(JSON.stringify({message,error:message}), {status,headers:{'Content-Type':'application/json'}});
const ordered = () => [...digests.all()].sort((a,b)=>b.id-a.id);
const summary = ({sections,intro,...row}: any) => row;
// Match the API's reading streak: keep/skip days in the reader's time zone.
const readingStreak = () => {
  const day = (date: Date) => new Intl.DateTimeFormat('en-CA', {timeZone:'Europe/Amsterdam',year:'numeric',month:'2-digit',day:'2-digit'}).format(date);
  const previous = (value: string) => { const date=new Date(value+'T12:00:00Z'); date.setUTCDate(date.getUTCDate()-1); return date.toISOString().slice(0,10); };
  const since=Date.now()-400*86400000;
  const days=new Set(feedback.all().filter(row=>['up','down'].includes(row.rating)&&new Date(row.createdAt).getTime()>=since).map(row=>day(new Date(row.createdAt))));
  let current=day(new Date());
  if(!days.has(current)) current=previous(current);
  let streak=0;
  while(days.has(current)) { streak++; current=previous(current); }
  return streak;
};
const sourceRows = () => senders.all().map(sender => {
  const stories=digests.all().flatMap(d=>d.sections.flatMap(section=>section.stories)).filter(story=>story.senderId===sender.id);
  return {...sender,emailCount:emails.all().filter(email=>email.senderId===sender.id).length,kept:stories.filter(s=>s.userFeedback==='up').length,skipped:stories.filter(s=>s.userFeedback==='down').length};
});
export default defineMock({behaviors:[
  mock.switch('journal', {
    ready: () => {},
    'first-run': ({digests, senders, emails, gmail}: any) => {
      digests.all().forEach((row:any)=>digests.remove(row.id));
      senders.all().forEach((row:any)=>senders.remove(row.id));
      emails.all().forEach((row:any)=>emails.remove(row.id));
      gmail.update('current',{connected:false,email:null});
    },
    'sources-empty': ({senders}: any) => { senders.all().forEach((row:any)=>senders.remove(row.id)); },
    // Today's edition partly sorted: five stories kept for the reading list.
    kept: ({digests}: any) => {
      const latest=[...digests.all()].sort((a:any,b:any)=>b.id-a.id).find((d:any)=>d.status==='ready');
      if(!latest) return;
      let n=0;
      digests.update(latest.id,{sections:latest.sections.map((s:any)=>({...s,stories:s.stories.map((story:any)=>({...story,userFeedback:(n++%2===0&&n<11)?'up':story.userFeedback}))}))});
    },
    'gmail-error': ({$requests}:any) => $requests.fail('POST /api/emails/sync',{status:503,body:{message:'Gmail temporarily unavailable'}}),
    'generate-error': ({$requests}:any) => $requests.fail('POST /api/digests/generate',{status:503,body:{message:'Briefing generation temporarily unavailable'}})
  }),
  mock.switch('account', {
    'signed-in': () => {},
    'signed-out': ({session}:any) => session.update('current',{signedIn:false}),
  },{label:'Google session',scope:'app',touches:{collections:['session'],requests:['GET /api/auth/me']}}),
  mock.setup(() => {
    if(location.pathname === '/api/auth/google/start') {
      session.update('current',{signedIn:true});
      gmail.update('current',{connected:true,email:'wout.journal@gmail.com'});
      location.replace('/?preview_connect=1');
    }
    if(new URLSearchParams(location.search).has('preview_connect')) {
      gmail.update('current',{connected:true,email:'wout.journal@gmail.com'});
      session.update('current',{signedIn:true});
    }
  },{id:'journal-preview-connection'}),
  mock.get('/api/healthz',()=>({status:'ok'})),
  mock.get('/api/auth/me',()=>session.get('current')?.signedIn ? {email:session.get('current')!.email} : failure('Sign in required',401)),
  mock.post('/api/auth/signout',()=>{session.update('current',{signedIn:false});gmail.update('current',{connected:false,email:null});return {success:true}}),
  mock.get('/api/auth/gmail/status',()=>{const {connected,email}=gmail.get('current')!;return {connected,email}}),
  mock.get('/api/auth/gmail/url',()=>({url:'/?preview_connect=1'})),
  mock.post('/api/auth/gmail/disconnect',()=>{gmail.update('current',{connected:false,email:null});return {success:true}}),
  mock.get('/api/senders',()=>sourceRows()),
  mock.post('/api/senders',({options})=>{
    const data=json(options);
    if(!data.email || !data.email.includes('@')) return failure('A valid email is required');
    if(senders.all().some(row=>row.email===data.email)) return failure('Source already exists',409);
    return senders.insert({id:Math.max(0,...senders.all().map(s=>s.id))+1,email:data.email,name:data.name||null,active:true,autoDetected:false,kept:0,skipped:0,emailCount:0,createdAt:new Date().toISOString()});
  }),
  mock.patch('/api/senders/:id',({params,options})=>{
    const id=Number(params.id),data=json(options);
    if(!senders.get(id)) return failure('Source not found',404);
    senders.update(id,{active:Boolean(data.active)});
    return sourceRows().find(sender=>sender.id===id);
  }),
  mock.delete('/api/senders/:id',({params})=>{senders.remove(Number(params.id));return {success:true}}),
  mock.post('/api/emails/sync',()=>{
    if(!gmail.get('current')?.connected) return failure('Connect Gmail to sync',401);
    const rows=senders.all().filter(sender=>sender.active);
    const nextId=Math.max(199,...emails.all().map(e=>e.id))+1;
    rows.forEach((sender,i)=>emails.insert({id:nextId+i,senderId:sender.id,senderEmail:sender.email,subject:'The latest from '+(sender.name||sender.email),receivedAt:new Date().toISOString(),processed:false,gmailMessageId:'preview-sync-'+(nextId+i)}));
    return {fetched:rows.length,senders:rows.length,discovered:0,errors:[]};
  }),
  mock.get('/api/emails',({url})=>{const q=new URL(url,location.origin).searchParams;const rows=emails.all().filter(r=>!q.get('senderId')||r.senderId===Number(q.get('senderId')));return rows.slice(0,Number(q.get('limit')||100))}),
  mock.get('/api/digests',({url})=>ordered().slice(0,Number(new URL(url,location.origin).searchParams.get('limit')||30)).map(summary)),
  mock.get('/api/digests/latest',()=>ordered().find(d=>d.status==='ready')||failure('No digest found',404)),
  mock.get('/api/digests/:id',({params})=>digests.get(Number(params.id))||failure('Not found',404)),
  mock.post('/api/digests/generate',()=>{
    if(!gmail.get('current')?.connected) return failure('Connect Gmail first',401);
    if(!senders.all().length) return failure('Add a newsletter source first');
    const id=Math.max(104,...digests.all().map(d=>d.id))+1;
    const now=new Date().toISOString();
    const editionSeed=ordered().find(d=>d.status==='ready');
    const row={...editionSeed,id,date:now.slice(0,10),createdAt:now,sections:editionSeed.sections.map((s,i)=>({...s,id:id*10+i,digestId:id,createdAt:now,stories:s.stories.map((story,n)=>({...story,id:id*100+i*10+n,sectionId:id*10+i,createdAt:now,userFeedback:null}))}))};
    emails.all().forEach(e=>emails.update(e.id,{processed:true}));
    return digests.insert(row);
  }),
  mock.post('/api/feedback',({options})=>{
    const {storyId,rating}=json(options);
    if(!['up','down','none'].includes(rating)) return failure('Invalid rating');
    const row={id:Math.max(0,...feedback.all().map(f=>f.id))+1,storyId,rating,createdAt:new Date().toISOString()};
    feedback.insert(row);
    digests.all().forEach(d=>{if(d.sections.some(s=>s.stories.some(story=>story.id===storyId)))digests.update(d.id,{sections:d.sections.map(s=>({...s,stories:s.stories.map(story=>story.id===storyId?{...story,userFeedback:rating==='none'?null:rating}:story)}))})});
    return row;
  }),
  mock.get('/api/search',({url})=>{const q=(new URL(url,location.origin).searchParams.get('q')||'').toLowerCase().trim();const stories=ordered().flatMap(d=>d.sections.flatMap(s=>s.stories).filter(story=>[story.headline,story.summary,story.sourceName].join(' ').toLowerCase().includes(q)).map(story=>({...story,digestId:d.id,digestDate:d.date})));return {stories,total:stories.length}}),
  mock.get('/api/stats',()=>({streakDays:readingStreak(),totalDigests:digests.all().length,totalStories:digests.all().reduce((n,d)=>n+d.storyCount,0),totalSenders:senders.all().length,emailsProcessed:emails.all().filter(e=>e.processed).length,lastDigestDate:ordered()[0]?.date||null,lastSyncAt:emails.all().map(e=>e.receivedAt).sort().at(-1)||null}))
]});
