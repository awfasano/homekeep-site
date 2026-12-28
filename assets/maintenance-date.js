'use strict';
function nextDate(iso,interval,unit){
  const start=new Date(iso+'T00:00:00Z');
  if(!/^\d{4}-\d\d-\d\d$/.test(iso)||isNaN(start)||start.toISOString().slice(0,10)!==iso||!Number.isInteger(interval)||interval<1||interval>999)return null;
  const y=start.getUTCFullYear(),m=start.getUTCMonth(),day=start.getUTCDate();
  if(unit==='Months'||unit==='Years'){
    const month=m+interval*(unit==='Years'?12:1);
    const lastDay=new Date(Date.UTC(y,month+1,0)).getUTCDate();
    return new Date(Date.UTC(y,month,Math.min(lastDay,day)));
  }
  return new Date(start.getTime()+interval*(unit==='Weeks'?7:1)*86400000);
}
const stamp=d=>d.toISOString().slice(0,19).replace(/[-:]/g,'')+'Z';
const shortDate=d=>stamp(d).slice(0,8);
function calendar(date,job){
  return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//HomeKeep//Maintenance Planner//EN','BEGIN:VEVENT',
    'UID:'+shortDate(date)+'-'+job.replace(/\W/g,'')+'@awfasano.github.io','DTSTAMP:'+stamp(new Date()),
    'DTSTART;VALUE=DATE:'+shortDate(date),'DTEND;VALUE=DATE:'+shortDate(new Date(date.getTime()+86400000)),
    'SUMMARY:'+job,'BEGIN:VALARM','TRIGGER:-P1D','ACTION:DISPLAY','DESCRIPTION:'+job,'END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n');
}
const el=id=>document.getElementById(id);
function today(){
  const now=new Date();
  return new Date(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()));
}
function update(){
  const date=nextDate(el('last').value,Number(el('every').value),el('unit').value);
  const link=el('download');
  link.hidden=true;el('instructions').hidden=true;link.removeAttribute('href');
  if(!date||!el('planner').checkValidity()){
    el('due').textContent='Check the details';
    el('status').textContent='Use a past date or today and a whole number from 1 to 999.';return;
  }
  const days=(date-today())/86400000;
  el('due').textContent=date.toLocaleDateString('en-US',{dateStyle:'long',timeZone:'UTC'});
  el('status').textContent=days===0?'Due today. Add an alert in your calendar if needed.':Math.abs(days)+(Math.abs(days)===1?' day':' days')+(days>0?' from today.':' overdue. Update the last completed date after you finish the job.');
  if(days>=0){
    link.href='data:text/calendar;charset=utf-8,'+encodeURIComponent(calendar(date,el('job').value));
    link.hidden=false;el('instructions').hidden=false;
  }
}
el('last').value=el('last').max=today().toISOString().slice(0,10);
el('planner').addEventListener('input',update);
el('planner').addEventListener('submit',e=>e.preventDefault());
update();
