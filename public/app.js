import { consultationDays } from './availability.js';
import { services as catalog, categories, clinic } from './catalog.js';
import { durationLabel } from './time.js';
const money = n => n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const whatsapp = message => `https://wa.me/${clinic.phone}?text=${encodeURIComponent(message)}`;
const config = fetch('/api/config').then(response => response.ok ? response.json() : {}).catch(() => ({}));
let services = catalog;
const flow=document.getElementById('flow');let currentFilter='all';const chosenServices=new Set();
function step(n){document.getElementById('step-service').classList.toggle('active',n===1);document.getElementById('step-date').classList.toggle('active',n===2);}
function renderServices(filter='all'){
currentFilter=filter;step(1);
const groups=Object.entries(categories).filter(([id])=>filter==='all'||id===filter).map(([id,label])=>({label,items:services.filter(service=>service.cat===id)}));
flow.innerHTML=`<h1>Escolha seus serviços</h1><p class="sub">Selecione os serviços e toque em “Escolher dia e horário”.</p><div class="filters" aria-label="Filtrar serviços">`+Object.entries({all:'Todos',...categories}).map(([id,label])=>`<button class="filter" data-filter="${id}" aria-pressed="${id===filter}">${label}</button>`).join('')+'</div>'+groups.map(group=>`<div class="service-group"><h2 class="group-label">${group.label}</h2>`+group.items.map(serviceCard).join('')+'</div>').join('')+'<div id="selection-summary" class="selection-summary"></div>';
flow.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>renderServices(b.dataset.filter));
flow.querySelectorAll('[data-service]').forEach(b=>b.onclick=()=>{const id=b.dataset.service;chosenServices.has(id)?chosenServices.delete(id):chosenServices.add(id);renderServices(currentFilter);flow.querySelector('[data-service="'+id+'"]').focus({preventScroll:true});});renderSummary();}
function serviceCard(service) {
  const photo = service.photo ? `<img class="service-photo-thumb" src="${service.photo}" alt="" width="64" height="64" loading="lazy" decoding="async">` : '';
  const content = `${photo}<span class="service-copy"><span class="service-title">${service.name}</span><span class="service-note">${durationLabel(service.minutes)}</span>${service.description ? '<span class="service-note service-description">' + service.description + '</span>' : ''}</span><span class="price">${service.priceFrom?'A partir de ':''}${money(service.price)}</span>`;
  if (!service.minutes) {
    const link = whatsapp('Olá, Studio Cintia Mattos! Gostaria de consultar duração e horários para ' + service.name + '.');
    return `<a class="service consultation" href="${link}" target="_blank" rel="noopener">${content}<span class="service-check consult-tag">Consultar</span></a>`;
  }
  const selected = chosenServices.has(service.id);
  return `<button class="service" data-service="${service.id}" aria-pressed="${selected}">${content}<span class="service-check" aria-hidden="true">${selected?'✓':'+'}</span></button>`;
}
function renderSummary(){const items=services.filter(s=>chosenServices.has(s.id)),total=items.reduce((n,s)=>n+s.price,0);flow.querySelector('#selection-summary').innerHTML=`<div class="selection-total" role="status"><span>${items.length?items.length+(items.length===1?' serviço selecionado':' serviços selecionados'):'Nenhum serviço selecionado'}</span><strong>${items.some(s=>s.priceFrom)?'A partir de ':''}${money(total)}</strong></div>${items.length?'<div class="selection-items">'+items.map(s=>`<button class="selection-chip" data-remove="${s.id}" aria-label="Remover ${s.name}">${s.name} ×</button>`).join('')+'</div>':''}<button type="button" class="primary" id="choose-time" ${!items.length?'disabled':''}>Escolher dia e horário</button>`;flow.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{chosenServices.delete(b.dataset.remove);renderServices(currentFilter);});flow.querySelector('#choose-time').onclick=()=>booking();}
function booking(){
const items=services.filter(s=>chosenServices.has(s.id));if(!items.length)return;const ids=items.map(s=>s.id),serviceQuery=encodeURIComponent(ids.join(',')),duration=items.reduce((sum,s)=>sum+s.minutes,0),total=items.reduce((n,s)=>n+s.price,0),deposit=Math.round(total*100/2)/100,balance=Math.round((total-deposit)*100)/100;step(2);
flow.innerHTML=`<button class="back" id="back" type="button">Alterar serviços</button><h1 id="booking-title" tabindex="-1">Escolha dia e horário</h1><div class="selected selected-list"><strong>Serviços escolhidos</strong><p class="duration-summary">Tempo total: <strong>${durationLabel(duration)}</strong> · horários de início em horas cheias</p>${items.map(s=>`<div class="selected-row"><span>${s.name}</span><span>${s.priceFrom?'A partir de ':''}${money(s.price)}</span></div>`).join('')}<div class="selected-row selected-total"><strong>Total</strong><strong>${items.some(s=>s.priceFrom)?'A partir de ':''}${money(total)}</strong></div>${items.some(s=>s.priceFrom)?'<small>Para serviços com preço inicial, confirme o valor final com o Studio Cintia Mattos antes de pagar.</small>':''}</div><form id="booking-form"><div class="field"><label for="name">Seu nome</label><input id="name" name="name" autocomplete="given-name" placeholder="Como você se chama?" required maxlength="80"></div><div class="field"><label for="phone">Seu WhatsApp com DDD</label><input id="phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="(11) 99999-9999" required maxlength="30"><small>Seu nome e WhatsApp serão salvos para o Studio Cintia Mattos identificar seu agendamento.</small></div><div class="calendar-head"><button id="previous-days" type="button" class="small-button" aria-label="Ver dias anteriores">←</button><strong id="calendar-month"></strong><button id="next-days" type="button" class="small-button" aria-label="Ver próximos dias">→</button></div><div class="day-legend" aria-label="Legenda da agenda"><span class="legend-free">✓ Dias com horários</span><span class="legend-closed">✕ Dias indisponíveis</span></div><div id="day-grid" class="day-grid" aria-label="Dias de atendimento"></div><p class="hours-help">Os horários aparecem em horas cheias e respeitam a duração dos serviços e o fechamento de cada dia.</p><label>Horários disponíveis</label><div id="time-grid" class="time-grid"></div><p id="availability-status" class="fine" role="status">Consultando a agenda…</p><section class="pix-box" id="payment-info"><h2>Confirme com um sinal de 50%</h2><p>Para confirmar o agendamento, envie apenas <strong>50% do valor via Pix</strong>. Os outros <strong>50% são pagos pessoalmente</strong>, no dia do atendimento. Envie o comprovante do sinal pelo WhatsApp.</p><p class="payment-deadline-note"><strong>Prazo de 2 horas após salvar o pedido.</strong> Pague o sinal de 50%, envie o comprovante pelo WhatsApp e aguarde a confirmação do Studio Cintia Mattos dentro desse prazo. Sem confirmação no prazo, a reserva expira e o horário é liberado automaticamente.</p><p class="credit-note"><strong>Sinal no cartão de crédito:</strong> solicite o link de pagamento pelo WhatsApp antes de pagar.</p><div class="payment-split"><div><span>Pix agora · 50%</span><strong>${items.some(s=>s.priceFrom)?'A partir de ':''}${money(deposit)}</strong></div><div><span>Pessoalmente · 50%</span><strong>${items.some(s=>s.priceFrom)?'A partir de ':''}${money(balance)}</strong></div></div><p class="fine">A chave Pix será mostrada depois que o horário estiver reservado.</p><p class="fine">Confira o nome do recebedor no seu banco antes de pagar. O Studio Cintia Mattos confere o sinal de 50% para confirmar seu agendamento.</p></section><button type="submit" class="primary" id="continue" disabled hidden>Reservar horário</button><p id="booking-terms" class="fine center">Ao continuar, seu nome, WhatsApp, serviços, data e horário serão salvos no painel do Studio Cintia Mattos e o intervalo ficará reservado, aguardando a confirmação do sinal de 50% por até 2 horas.</p><p class="notice" id="payment-unavailable" hidden>O Pix ainda está em configuração. <a href="${whatsapp('Olá, Studio Cintia Mattos! Gostaria de agendar um atendimento.')}" target="_blank" rel="noopener">Agende pelo WhatsApp</a>.</p></form><div id="result" role="status" tabindex="-1"></div>`;
const form=flow.querySelector('#booking-form'),status=flow.querySelector('#availability-status'),dayGrid=flow.querySelector('#day-grid'),timeGrid=flow.querySelector('#time-grid'),button=flow.querySelector('#continue');
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
function offset(date,n){const d=new Date(date+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);}
let start=today(),chosenDate='',chosenTime='',days=[],version=0,submitted=false;let requestId=crypto.randomUUID();
let paymentsReady = false;
let consultationOnly = false;
config.then(data => {
  if (!form.isConnected) return;
  paymentsReady = data.paymentsReady === true;
  flow.querySelector('#payment-info').hidden = false;
  flow.querySelector('#booking-terms').hidden = false;
  flow.querySelector('#payment-unavailable').hidden = paymentsReady;
  button.hidden = false;
  if (!paymentsReady) button.textContent = 'Aguardando configuração do Pix';
  renderTimes();
});
function renderDays(){
flow.querySelector('#calendar-month').textContent=new Intl.DateTimeFormat('pt-BR',{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(start+'T12:00:00Z'));
flow.querySelector('#previous-days').disabled=start<=today();
dayGrid.innerHTML=days.map(d=>{const dt=new Date(d.date+'T12:00:00Z'),weekday=new Intl.DateTimeFormat('pt-BR',{weekday:'short',timeZone:'UTC'}).format(dt).replace('.','');return `<button type="button" class="day-button" data-date="${d.date}" aria-pressed="${chosenDate===d.date}" ${!d.slots.length?'disabled':''} aria-label="${d.date.split('-').reverse().join('/')} ${d.slots.length?'com horários disponíveis':'indisponível'}"><small>${weekday}</small><strong>${dt.getUTCDate()}</strong><span class="day-icon" aria-hidden="true">${d.slots.length?'✓':'✕'}</span><span class="day-state">${!d.slots.length?d.open?'Sem vaga':'Fechado':chosenDate===d.date?'Marcado':'Livre'}</span></button>`;}).join('');
dayGrid.querySelectorAll('[data-date]').forEach(b=>b.onclick=()=>{chosenDate=b.dataset.date;chosenTime='';renderDays();renderTimes();});
}
function renderTimes(){
const d=days.find(d=>d.date===chosenDate);if(!d?.slots.includes(chosenTime))chosenTime='';
timeGrid.innerHTML=(d?.starts ?? d?.slots ?? []).map(time=>`<button type="button" class="time-button" data-time="${time}" ${d.slots.includes(time)?'':'disabled'} aria-pressed="${time===chosenTime}"><strong>${Number(time.slice(0,2))}h</strong></button>`).join('');
timeGrid.querySelectorAll('[data-time]:not(:disabled)').forEach(b=>b.onclick=()=>{chosenTime=b.dataset.time;renderTimes();});
status.textContent=!d?'Não há horário que comporte os serviços neste período. Veja outros dias ou altere a seleção.':!d.slots.length?'Esse dia está indisponível. Escolha outra data.':chosenTime?`Selecionado: ${chosenDate.split('-').reverse().join('/')} às ${Number(chosenTime.slice(0,2))}h.`:'Selecione um horário para continuar.';
if (consultationOnly) {
  flow.querySelector('#payment-info').hidden = true;
  flow.querySelector('#booking-terms').hidden = true;
  flow.querySelector('#payment-unavailable').hidden = true;
  button.hidden = true;
  status.textContent = 'Horários do expediente para solicitar pelo WhatsApp. O Studio confirma a disponibilidade.';
  let contact = flow.querySelector('#consultation-contact');
  if (!contact) {
    contact = document.createElement('a');
    contact.id = 'consultation-contact';
    contact.className = 'primary';
    contact.target = '_blank';
    contact.rel = 'noopener';
    status.after(contact);
  }
  contact.hidden = !chosenTime;
  contact.textContent = 'Solicitar este horário pelo WhatsApp';
  contact.href = whatsapp('Olá! Gostaria de solicitar ' + items.map(item=>item.name).join(', ') + ' no dia ' + chosenDate.split('-').reverse().join('/') + ' às ' + chosenTime + '. Pode confirmar a disponibilidade?');
} else {
  flow.querySelector('#consultation-contact')?.remove();
  button.hidden = false;
  button.disabled=!chosenTime||!paymentsReady;
}
}
async function loadDays(keep=true){const seq=++version;button.disabled=true;try{const r=await fetch(`/api/availability?services=${serviceQuery}&date=${start}&days=14`,{cache:'no-store'});if(!r.ok)throw new Error();const data=await r.json();if(!Array.isArray(data.days))throw new Error();consultationOnly=false;if(!form.isConnected||seq!==version||submitted)return;days=data.days;if(!keep||!days.some(d=>d.date===chosenDate)){chosenDate=days.find(d=>d.slots.length)?.date||'';chosenTime='';}renderDays();renderTimes();}catch{if(!form.isConnected||seq!==version)return;consultationOnly=true;days=consultationDays(ids,start);if(!days.some(day=>day.date===chosenDate)){chosenDate=days.find(day=>day.slots.length)?.date||'';chosenTime='';}renderDays();renderTimes();}}
flow.querySelector('#previous-days').onclick=()=>{start=offset(start,-14);if(start<today())start=today();loadDays(false);};
flow.querySelector('#next-days').onclick=()=>{start=offset(start,14);loadDays(false);};
flow.querySelector('#back').onclick=()=>{renderServices(currentFilter);flow.querySelector('#choose-time').focus();};
flow.querySelector('#name').oninput=e=>e.target.setCustomValidity('');flow.querySelector('#booking-title').focus();flow.scrollIntoView({block:'start'});
form.onsubmit=async e=>{e.preventDefault();if(submitted||!paymentsReady||!form.reportValidity()||!chosenDate||!chosenTime)return;const name=form.elements.name.value.trim(),phone=form.elements.phone.value.trim();if(!name){form.elements.name.setCustomValidity('Informe seu nome.');form.reportValidity();return;}button.disabled=true;button.textContent='Salvando pedido…';try{
const response=await fetch('/api/bookings',{signal:AbortSignal.timeout(20000),method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({requestId,name,phone,date:chosenDate,time:chosenTime,services:ids})});const saved=await response.json().catch(()=>({error:'Não foi possível conectar à agenda. Tente novamente.'}));if(!response.ok){if(response.status===409){if(saved.code==='PAYMENT_EXPIRED')requestId=crypto.randomUUID();chosenTime='';await loadDays();}throw new Error(saved.error||'Não foi possível salvar.');}
submitted=true;
const deadlineText=new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}).format(new Date(saved.paymentDeadline));
const msg=`Olá, Studio Cintia Mattos! Meu nome é ${name}.\n\nAgendei meu horário e serviço. Vim te mandar meu comprovante.\n\nServiços selecionados:\n${items.map(s=>'• '+s.name+' — '+(s.priceFrom?'a partir de ':'')+money(s.price)).join('\n')}\nPreço total${items.some(s=>s.priceFrom)?' a partir de':''}: ${money(total)}\nSinal (50%)${items.some(s=>s.priceFrom)?' a partir de':''}: ${money(deposit)}\nRestante pessoalmente (50%)${items.some(s=>s.priceFrom)?' a partir de':''}: ${money(balance)}\nData: ${chosenDate.split('-').reverse().join('/')}\nHorário de início: ${chosenTime}\nDuração: ${durationLabel(duration)}\nPedido: ${saved.id.slice(0,8)}\nPrazo para confirmação do sinal (2 horas): ${deadlineText}. Sem confirmação nesse prazo, a reserva expira e o horário é liberado.`;
const notice = document.createElement('div');
notice.className = 'notice';
notice.textContent = 'Horário reservado até ' + deadlineText + ' (horário de Brasília). Pague o sinal de 50%, envie o comprovante e aguarde a confirmação do Studio Cintia Mattos.';
const pixLabel = document.createElement('label');
pixLabel.htmlFor = 'pix-key';
pixLabel.textContent = 'Chave Pix do Studio Cintia Mattos';
const pixRow = document.createElement('div');
pixRow.className = 'pix-key-row';
const keyField = document.createElement('input');
keyField.id = 'pix-key';
keyField.readOnly = true;
keyField.value = saved.pix;
const copy = document.createElement('button');
copy.type = 'button';
copy.className = 'small-button';
copy.textContent = 'Copiar';
copy.onclick = async () => {
  try {
    await navigator.clipboard.writeText(keyField.value);
    copy.textContent = 'Copiada';
  } catch {
    keyField.focus();
    keyField.select();
  }
};
pixRow.append(keyField, copy);
const link = document.createElement('a');
link.href = whatsapp(msg);
link.target = '_blank';
link.rel = 'noopener';
link.className = 'primary';
link.textContent = 'Enviar comprovante pelo WhatsApp';
notice.append(pixLabel, pixRow, link);
flow.querySelector('#result').replaceChildren(notice);
form.querySelectorAll('input,button').forEach(element => { element.disabled = true; });
button.textContent = 'Horário reservado';
keyField.focus();
notice.scrollIntoView({block:'nearest'});
}catch(error){const message=error.name==='TimeoutError'?'A agenda demorou para responder. Tente novamente.':error.message||'Não foi possível salvar o pedido. Tente novamente.';status.textContent=message;const result=flow.querySelector('#result');result.textContent=message+' O pedido ainda não foi salvo. Confira os dados e tente novamente.';result.className='notice';result.focus();result.scrollIntoView({block:'nearest'});}finally{if(form.isConnected&&!submitted){button.disabled=!chosenTime||!paymentsReady;button.textContent='Reservar horário';}}};

loadDays();const timer=setInterval(()=>{if(!form.isConnected||submitted){clearInterval(timer);return;}if(!document.hidden)loadDays();},30000);
}
config.then(({durations = {}}) => {
  services = catalog.map(service => ({...service, minutes: service.minutes ?? durations[service.id]}));
  renderServices();
});
