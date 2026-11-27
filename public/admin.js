const q=s=>document.querySelector(s);const errorBox=q('#admin-error'),successBox=q('#admin-success');
function error(message){errorBox.hidden=false;errorBox.textContent=message;errorBox.scrollIntoView({block:'nearest'});}
function success(message,undo){errorBox.hidden=true;successBox.hidden=false;successBox.textContent=message;if(undo){const b=document.createElement('button');b.className='small-button';b.type='button';b.textContent='Desfazer';b.onclick=undo;successBox.append(document.createTextNode(' '),b);}}
async function api(path,method='GET',data){const res=await fetch(path,{method,headers:method==='GET'?{}:{'Content-Type':'application/json'},body:data?JSON.stringify(data):undefined,cache:'no-store'});const body=await res.json();if(!res.ok)throw new Error(body.error||'Não foi possível concluir.');return body;}
const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());q('#entry-date').min=today();q('#entry-date').value=today();
const toMinutes=s=>{const [h,m]=s.split(':').map(Number);return h*60+m;};const hhmm=n=>`${String(Math.floor((n%1440)/60)).padStart(2,'0')}:${String(n%60).padStart(2,'0')}${n>=1440?' (+'+Math.floor(n/1440)+' dia)':''}`;
let entryHours = null;
q('#entry-date').onchange = () => { loadEntryHours().catch(e => error(e.message)); };
async function loadEntryHours() {
  const date = q('#entry-date').value;
  if (!date) return;
  const {hours} = await api('/api/admin/opening?date='+date);
  if (q('#entry-date').value !== date) return;
  entryHours = hours;
  chosenBlocks.clear();
  renderBlockSlots();
  kindChanged();
}

const chosenBlocks=new Set();
function renderBlockSlots(){
const container=q('#block-slots');container.replaceChildren();
for(let start=entryHours?.[0];start<entryHours?.[1];start+=60){const b=document.createElement('button');b.type='button';b.className='block-slot';b.setAttribute('aria-pressed',String(chosenBlocks.has(start)));b.textContent=hhmm(start)+' – '+hhmm(start+60);b.onclick=()=>{chosenBlocks.has(start)?chosenBlocks.delete(start):chosenBlocks.add(start);renderBlockSlots();};container.append(b);}
q('#slot-summary').textContent=chosenBlocks.size?`${chosenBlocks.size} ${chosenBlocks.size===1?'horário selecionado':'horários selecionados'}. Os demais continuam disponíveis.`:entryHours?'Selecione os horários em que não vai trabalhar.':'Sem expediente cadastrado para esta data.';
}
function kindChanged(){const appt=q('#kind').value==='appointment',whole=q('#whole-day').checked;
if(appt)q('#whole-day').checked=false;
q('#whole-day').disabled=appt;q('#block-options').hidden=appt||whole;
q('#block-slots').hidden=q('#block-mode').value!=='slots';q('#slot-summary').hidden=q('#block-mode').value!=='slots';
q('#entry-times').hidden=!(appt||(!whole&&q('#block-mode').value==='custom'));
q('#entry-start').required=!q('#entry-times').hidden;q('#entry-end').required=!q('#entry-times').hidden;q('#entry-start').step=appt?'3600':'60';
q('#client-field').hidden=!appt;q('#client').required=appt;q('#save-entry').textContent=appt?'Salvar atendimento confirmado':'Salvar horários indisponíveis';}
q('#kind').onchange=kindChanged;q('#whole-day').onchange=kindChanged;q('#block-mode').onchange=kindChanged;
renderBlockSlots();kindChanged();
q('#entry-form').onsubmit=async e=>{e.preventDefault();if(!e.target.reportValidity())return;const b=q('#save-entry'),appt=q('#kind').value==='appointment',whole=q('#whole-day').checked;let ranges=[];
if(whole&&!appt)ranges=[{start:0,end:1440}];
else if(appt||q('#block-mode').value==='custom')ranges=[{start:toMinutes(q('#entry-start').value),end:toMinutes(q('#entry-end').value)}];
else{const starts=[...chosenBlocks].sort((a,b)=>a-b);if(!starts.length){error('Marque pelo menos um horário ou selecione “Todos os horários”.');return;}for(const start of starts){const last=ranges.at(-1);if(last&&last.end===start)last.end=start+60;else ranges.push({start,end:start+60});}}
if(ranges.some(r=>r.start>=r.end)){error('O horário final deve ser depois do horário inicial.');return;}
b.disabled=true;let saved=0;try{for(const range of ranges){await api('/api/admin/entries','POST',{date:q('#entry-date').value,...range,kind:q('#kind').value,note:q('#note').value.trim(),client:appt?q('#client').value.trim():'',phone:appt?q('#client-phone').value.trim():'',total:appt?Math.round(Number(q('#entry-total').value||0)*100):0});saved++;}
success(appt?'Atendimento salvo. Esse intervalo já está indisponível para as clientes.':whole?'Dia inteiro bloqueado. Todos os horários ficaram indisponíveis.':'Horários selecionados bloqueados. Os demais continuam disponíveis.');q('#note').value='';q('#client').value='';q('#client-phone').value='';q('#entry-total').value='';chosenBlocks.clear();renderBlockSlots();await loadEntries();}catch(e){error(saved?`${saved} de ${ranges.length} intervalos já foram salvos. Confira a lista antes de tentar novamente. ${e.message}`:e.message);await loadEntries();}finally{b.disabled=false;}};
async function loadEntries(){try{const data=await api('/api/admin/entries'),mode=q('#entry-filter').value;const entries=data.entries.filter(row=>mode==='all'||mode==='pending'&&row.active&&row.kind==='appointment'&&row.status==='pending'||mode==='confirmed'&&row.active&&row.kind==='appointment'&&row.status!=='pending'||mode==='blocks'&&row.active&&row.kind==='block'||mode==='cancelled'&&!row.active||mode==='expired'&&row.status==='expired');const list=q('#entries');list.replaceChildren();if(!entries.length){const p=document.createElement('p');p.className='fine';p.textContent='Nenhum registro neste filtro.';list.append(p);return;}for(const row of entries){const item=document.createElement('article');item.className='entry';const label=document.createElement('p');label.className='entry-label '+(!row.active?'cancelled':row.status==='pending'?'pending':'confirmed');label.textContent=row.status==='expired'?'Expirado · sinal não confirmado em 2 horas':!row.active?'Cancelado / removido':row.kind==='block'?'Horário bloqueado':row.status==='pending'?'Aguardando sinal de 50%':'Atendimento confirmado';const heading=document.createElement('strong');heading.textContent=new Intl.DateTimeFormat('pt-BR',{weekday:'long',day:'2-digit',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(row.date+'T12:00:00Z'));const interval=document.createElement('p');interval.textContent=row.kind==='block'&&row.start===0&&row.end===1440?'Dia inteiro':`${hhmm(row.start)} às ${hhmm(row.end)}`;item.append(label,heading,interval);if(row.paymentDeadline){const deadline=document.createElement('p');deadline.className='payment-deadline';deadline.textContent=(row.status==='expired'?'Prazo encerrado em: ':'Confirmar o sinal até: ')+new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}).format(new Date(row.paymentDeadline))+' · limite de 2 horas';item.append(deadline);}if(row.client_phone){const phone=document.createElement('p');phone.textContent='WhatsApp: +'+row.client_phone;item.append(phone);}if(row.client){const p=document.createElement('p');p.className='client-name';p.textContent='Cliente: '+row.client;item.append(p);}let booked=[];try{booked=JSON.parse(row.services||'[]');}catch{}if(booked.length){const p=document.createElement('p');p.textContent='Serviços: '+booked.map(s=>s.name).join(', ');item.append(p);const amount=document.createElement('p');amount.textContent='Total'+(booked.some(s=>s.priceFrom)?' a partir de':'')+': '+(row.total/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});item.append(amount);const deposit=Math.round(row.total/2),balance=row.total-deposit;const split=document.createElement('p');split.className='payment-details';split.textContent='Sinal (50%)'+(booked.some(s=>s.priceFrom)?' a partir de':'')+': '+(deposit/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})+' · Restante pessoalmente (50%)'+(booked.some(s=>s.priceFrom)?' a partir de':'')+': '+(balance/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});item.append(split);}if(row.note){const p=document.createElement('p');p.textContent=row.note;item.append(p);}
if(row.kind==='appointment')appendFinancialControls(row,item);
if(row.active&&row.kind==='appointment'&&row.status==='pending'){const confirm=document.createElement('button');confirm.type='button';confirm.className='confirm-payment';confirm.textContent='Confirmar comprovante recebido';confirm.onclick=async()=>{confirm.disabled=true;try{await api('/api/admin/entries/'+row.id,'PATCH',{action:'confirm'});success('Sinal de 50% registrado no faturamento e atendimento confirmado. Registre o restante quando receber.');await loadEntries();}catch(e){error(e.message);confirm.disabled=false;}};item.append(confirm);}
if(row.status==='expired'){const note=document.createElement('p');note.textContent='Horário liberado automaticamente. Para remarcar, faça um novo agendamento.';item.append(note);list.append(item);continue;}
const action=document.createElement('button');action.type='button';action.textContent=!row.active?'Restaurar registro':row.kind==='appointment'?'Cancelar pedido e liberar horário':'Remover bloqueio';action.onclick=async()=>{action.disabled=true;const operation=row.active?'remove':'restore';try{await api('/api/admin/entries/'+row.id,'PATCH',{action:operation});await loadEntries();success(operation==='remove'?'Registro cancelado. O horário foi liberado se não houver outro bloqueio.':'Registro restaurado.',operation==='remove'?async()=>{try{await api('/api/admin/entries/'+row.id,'PATCH',{action:'restore'});success('Registro restaurado.');await loadEntries();}catch(e){error(e.message);}}:undefined);}catch(e){error(e.message);action.disabled=false;}};item.append(action);list.append(item);}}catch(e){error(e.message);q('#entries').textContent='Não foi possível carregar a agenda. Use Atualizar para tentar novamente.';}}
q('#refresh').onclick=loadEntries;q('#entry-filter').onchange=loadEntries;setInterval(()=>{if(!document.hidden&&!q('#entries details[open]'))loadEntries();},15000);
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-tab]').forEach(other=>{const active=other===b;other.setAttribute('aria-pressed',String(active));q('#panel-'+other.dataset.tab).hidden=!active;});if(b.dataset.tab==='customers')loadCustomers();if(b.dataset.tab==='revenue')loadRevenue();});
q('#access-form').onsubmit=async e=>{e.preventDefault();const email=q('#admin-email').value.trim().toLowerCase(),confirm=q('#confirm-email').value.trim().toLowerCase();if(email!==confirm){error('Os dois e-mails precisam ser iguais.');return;}const b=q('#save-access');b.disabled=true;try{const result=await api('/api/admin/access','PUT',{email,confirm});if(result.transferred){q('#panel-access').replaceChildren();const note=document.createElement('div');note.className='notice';note.textContent='Acesso definido para '+email+'. Sua conta não pode mais alterar a agenda. A nova administradora deve entrar no painel com essa conta ChatGPT. Ela precisará de acesso ao site.';q('#panel-access').append(note);success('A conta autorizada foi atualizada.');}else{success('Sua conta foi mantida como administradora.');} }catch(e){error(e.message);}finally{b.disabled=false;}};
async function init(){try{const user=await api('/api/admin/me');q('#account').textContent='Conta conectada: '+user.email;q('#admin-email').value=user.email;if(!user.configured)success('Primeiro acesso: você administra a configuração inicial. Em “Acesso”, você pode definir outra conta para administrar o painel.');await Promise.all([loadEntries(),loadEntryHours(),loadOpening(),loadPix(),loadDurations()]);}catch(e){error(e.message);q('#entry-form').hidden=true;q('#access-form').hidden=true;}}
const openingDate = q('#opening-date');
openingDate.min = today();
openingDate.value = today();
async function loadOpening() {
  const date = openingDate.value;
  if (!date) return;
  const { hours, custom } = await api('/api/admin/opening?date=' + date);
  if (openingDate.value !== date) return;
  q('#opening-status').textContent = hours
    ? (custom ? 'Expediente personalizado · ' : 'Expediente padrão · ') + hours.map(hhmm).join('–')
    : 'Sem expediente nesta data.';
  q('#opening-start').value = hours ? hhmm(hours[0]) : '10:00';
  q('#opening-end').value = hours ? hhmm(hours[1]) : '18:00';
  q('#restore-opening').disabled = !custom;
}
openingDate.onchange = () => loadOpening().catch(e => error(e.message));
async function saveOpening(reset) {
  const date = openingDate.value;
  try {
    await api('/api/admin/opening','PUT',{
      date,
      start: reset ? null : toMinutes(q('#opening-start').value),
      end: reset ? null : toMinutes(q('#opening-end').value),
    });
    await Promise.all([loadOpening(),loadEntryHours()]);
    success(reset ? 'Expediente padrão restaurado.' : 'Expediente atualizado.');
  } catch (e) {
    error(e.message);
  }
}
q('#opening-form').onsubmit = event => { event.preventDefault(); saveOpening(false); };
q('#restore-opening').onclick = () => saveOpening(true);
async function loadPix() {
  const { pix } = await api('/api/admin/pix');
  q('#pix-config').value = pix;
}
q('#pix-form').onsubmit = async event => {
  event.preventDefault();
  const pix = q('#pix-config').value.trim();
  try {
    await api('/api/admin/pix','PUT',{pix});
    success(pix ? 'Chave Pix salva. Reservas online ativas.' : 'Chave Pix removida. Reservas online pausadas.');
  } catch (e) {
    error(e.message);
  }
};
const durationInputs = [...document.querySelectorAll('[data-duration]')];
async function loadDurations() {
  const { durations } = await api('/api/config');
  for (const input of durationInputs) input.value = durations[input.dataset.duration] ?? '';
}
q('#durations-form').onsubmit = async event => {
  event.preventDefault();
  const durations = Object.fromEntries(durationInputs.filter(input => input.value).map(input => [input.dataset.duration, Number(input.value)]));
  try {
    await api('/api/admin/durations','PUT',{durations});
    success('Durações atualizadas.');
  } catch (e) {
    error(e.message);
  }
};
init();

let customerRows=[];
function renderCustomers(){
const list=q('#customers'),term=q('#customer-search').value.trim().toLocaleLowerCase('pt-BR');list.replaceChildren();
const customers=customerRows.filter(c=>c.name.toLocaleLowerCase('pt-BR').includes(term)||(c.phone||'').includes(term.replace(/[^0-9]/g,''))&&/[0-9]/.test(term));
if(!customers.length){const p=document.createElement('p');p.className='fine';p.textContent='Nenhuma cliente encontrada.';list.append(p);return;}
for(const c of customers){const card=document.createElement('article');card.className='entry';const name=document.createElement('strong');name.textContent=c.name;const state=document.createElement('p');state.className='entry-label '+(c.blocked?'pending':'confirmed');state.textContent=c.blocked?'Cliente bloqueada para novos agendamentos':c.phone?'Agendamento permitido':'Registro antigo · WhatsApp não informado';const phone=document.createElement('p');phone.textContent=c.phone?'WhatsApp: +'+c.phone:'Sem telefone: não é possível bloquear apenas pelo nome.';card.append(name,state,phone);
const history=document.createElement('details'),summary=document.createElement('summary');summary.textContent=c.bookings.length+' agendamento(s) · ver histórico';history.append(summary);for(const b of c.bookings){const line=document.createElement('p');line.className='fine';line.textContent=b.date.split('-').reverse().join('/')+' · '+hhmm(b.start)+' às '+hhmm(b.end)+' · '+b.name+' · '+(b.status==='expired'?'Expirado':!b.active?'Cancelado':b.status==='pending'?'Aguardando sinal':'Confirmado');history.append(line);}card.append(history);
if(c.phone){const button=document.createElement('button');button.type='button';button.className='small-button';button.textContent=c.blocked?'Desbloquear cliente':'Bloquear cliente';button.onclick=async()=>{button.disabled=true;try{await api('/api/admin/customers/'+c.phone,'PATCH',{blocked:!c.blocked});success(c.blocked?'Cliente desbloqueada. Pode fazer novos pedidos.':'Cliente bloqueada. Novos pedidos com esse WhatsApp serão impedidos.');await loadCustomers();}catch(e){error(e.message);button.disabled=false;}};card.append(button);}list.append(card);}}
async function loadCustomers(){try{customerRows=(await api('/api/admin/customers')).customers;renderCustomers();}catch(e){error(e.message);q('#customers').textContent='Não foi possível carregar. Toque em Atualizar.';}}
q('#refresh-customers').onclick=loadCustomers;q('#customer-search').oninput=renderCustomers;
setInterval(()=>{if(!document.hidden&&!q('#panel-customers').hidden)loadCustomers();},15000);

const cash=cents=>(cents/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const dateLabel=value=>value.split('-').reverse().join('/');
function textNode(tag,text,cls){const node=document.createElement(tag);node.textContent=text;if(cls)node.className=cls;return node;}
function appendFinancialControls(row,item){
const paid=Number(row.paid||0),due=Math.max(0,row.total-paid);
item.append(textNode('p','Valor total: '+cash(row.total)+' · Recebido líquido: '+cash(paid)+' · Saldo: '+cash(due),'payment-details'));
if(row.status!=='confirmed'&&paid<=0)return;
const details=document.createElement('details');details.className='payment-editor';details.append(textNode('summary','Registrar pagamento / devolução'));
const form=document.createElement('form');form.innerHTML='<label>Tipo<select name="kind"><option value="balance">Pagamento recebido / restante</option><option value="deposit">Sinal recebido anteriormente</option><option value="refund">Devolução realizada</option></select></label><label>Valor (R$)<input name="amount" type="number" min="0.01" max="1000000" step="0.01" required></label><label>Data em que recebeu ou devolveu<input name="paidOn" type="date" required></label><button type="submit" class="small-button">Salvar lançamento conferido</button>';
form.elements.amount.value=due>0?(due/100).toFixed(2):'';form.elements.paidOn.value=today();form.elements.paidOn.max=today();
if(!row.active){form.elements.kind.value='refund';for(const option of form.elements.kind.options)if(option.value!=='refund')option.disabled=true;form.elements.amount.value=paid>0?(paid/100).toFixed(2):'';}
let requestId=crypto.randomUUID();form.oninput=()=>requestId=crypto.randomUUID();
form.onsubmit=async e=>{e.preventDefault();const button=form.querySelector('button');button.disabled=true;try{await api('/api/admin/payments','POST',{requestId,entryId:row.id,amount:Math.round(Number(form.elements.amount.value)*100),kind:form.elements.kind.value,paidOn:form.elements.paidOn.value});success('Lançamento salvo no faturamento.');await loadEntries();if(!q('#panel-revenue').hidden)await loadRevenue();}catch(e){error(e.message);button.disabled=false;}};
details.append(form,textNode('p','Lance somente valores que você já conferiu. Uma devolução reduz o recebido e mantém o histórico.','fine'));item.append(details);
if(row.status==='confirmed'){
const edit=document.createElement('details');edit.append(textNode('summary','Ajustar valor total'));
const price=document.createElement('form');price.innerHTML='<label>Total combinado com a cliente (R$)<input name="total" type="number" min="0" max="1000000" step="0.01" required></label><button type="submit" class="small-button">Salvar valor total</button>';price.elements.total.value=(row.total/100).toFixed(2);price.onsubmit=async e=>{e.preventDefault();const button=price.querySelector('button');button.disabled=true;try{await api('/api/admin/entries/'+row.id,'PATCH',{action:'set_total',total:Math.round(Number(price.elements.total.value)*100)});success('Valor total atualizado. Nenhum pagamento foi criado.');await loadEntries();}catch(e){error(e.message);button.disabled=false;}};edit.append(price);item.append(edit);}
}
q('#revenue-month').value=today().slice(0,7);q('#revenue-day').value=today();
q('#revenue-period').onchange=()=>{const daily=q('#revenue-period').value==='day';q('#revenue-day-field').hidden=!daily;q('#revenue-month-field').hidden=daily;q('#revenue-day').required=daily;q('#revenue-month').required=!daily;loadRevenue();};
q('#revenue-filter').onsubmit=e=>{e.preventDefault();loadRevenue();};
let revenueVersion=0;
async function loadRevenue(){
let from,to;if(q('#revenue-period').value==='day'){from=to=q('#revenue-day').value;}else{const month=q('#revenue-month').value;if(!/^\d{4}-\d{2}$/.test(month))return;from=month+'-01';const [year,m]=month.split('-').map(Number);to=new Date(Date.UTC(year,m,0,12)).toISOString().slice(0,10);}if(!from)return;
const version=++revenueVersion;try{const data=await api('/api/admin/revenue?from='+from+'&to='+to);if(version!==revenueVersion)return;const summary=q('#revenue-summary');summary.replaceChildren();
for(const [label,value] of [['Recebido líquido',data.summary.net],['Sinais recebidos',data.summary.deposits],['Outros pagamentos recebidos',data.summary.balanceReceipts],['Devolvido',data.summary.refunds],['Saldo a receber · confirmados',data.summary.outstanding],['Pedidos ainda sem confirmação',data.summary.pendingValue]]){const card=document.createElement('div');card.append(textNode('span',label),textNode('strong',cash(value)));summary.append(card);}
if(data.summary.unpriced)summary.append(textNode('p',data.summary.unpriced+' atendimento(s) sem valor total informado. Ajuste o total na Agenda.','fine'));
const list=q('#revenue-payments');list.replaceChildren();if(!data.payments.length)list.append(textNode('p','Nenhum pagamento registrado neste período.','fine'));
for(const p of data.payments){const card=document.createElement('article');card.className='entry';card.append(textNode('strong',p.client),textNode('p',dateLabel(p.paid_on)+' · '+({deposit:'Sinal',balance:'Pagamento recebido',refund:'Devolução'}[p.kind])+' · '+cash(p.amount)));list.append(card);}
const remaining=q('#revenue-outstanding');remaining.replaceChildren();if(!data.outstanding.length)remaining.append(textNode('p','Nenhum saldo pendente nos atendimentos confirmados deste período.','fine'));
for(const row of data.outstanding){const card=document.createElement('article');card.className='entry';card.append(textNode('strong',row.client),textNode('p',dateLabel(row.date)+' · '+(row.total?'Saldo: '+cash(Math.max(0,row.total-row.paid)):'Valor total não informado')),textNode('p','Abra Agenda para registrar o pagamento ou ajustar o valor.','fine'));remaining.append(card);}
}catch(e){error(e.message);q('#revenue-summary').textContent='Não foi possível carregar o faturamento.';}}
setInterval(()=>{if(!document.hidden&&!q('#panel-revenue').hidden)loadRevenue();},30000);
