
const topics=[['Prevenção de acidentes','Exemplo de briefing: prevenção de riscos para equipes de logística.'],['Saúde mental no trabalho','Exemplo de briefing: conversar com as lideranças sobre bem-estar e apoio à equipe.'],['Ergonomia na rotina','Exemplo de briefing: abordar postura e organização do posto de trabalho.']];
document.querySelectorAll('[data-topic]').forEach(button=>button.addEventListener('click',()=>{document.querySelectorAll('[data-topic]').forEach(tab=>tab.setAttribute('aria-pressed',String(tab===button)));const [title,copy]=topics[Number(button.dataset.topic)];document.querySelector('#topic-title').textContent=title;document.querySelector('#topic-copy').textContent=copy;}));
const form=document.querySelector('#quote');
const extras=form ? [...form.querySelectorAll('[name=extra]')] : [];
const summary=document.querySelector('#summary');
function updateFields(){if(!form)return;document.querySelector('#theme').hidden=!extras[0].checked;document.querySelector('#shipping').hidden=!extras.slice(1).some(input=>input.checked)&&!(typeof selection !== "undefined" && selection.size);summary.hidden=true;}
document.querySelectorAll('[data-option]').forEach(link=>link.addEventListener('click',()=>{const option=link.dataset.option;if(option==='Completa'&&!extras.slice(1).some(input=>input.checked))extras[1].checked=true;if(option==='Tema personalizado')extras[0].checked=true;updateFields();}));
form?.addEventListener('change',updateFields);
const selection = new Map();
try {
  const saved = JSON.parse(sessionStorage.getItem('sipat-brindes') || '[]');
  if (Array.isArray(saved)) for (const [name, item] of saved) selection.set(name, item);
} catch {}
function storeSelection() {
  try { sessionStorage.setItem('sipat-brindes', JSON.stringify([...selection])); } catch {}
}
const list = document.querySelector('#shop-items');
const shopStatus = document.querySelector('#shop-status');
function displaySelection(message) {
  if(!list)return;
  list.replaceChildren();
  for (const [name, item] of selection) {
    const row = document.createElement('li');
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'remove-product';
    remove.textContent = 'Remover';
    remove.setAttribute('aria-label', 'Remover ' + name);
    remove.addEventListener('click', () => {
      selection.delete(name);
      storeSelection();
      displaySelection(name + ' removido.');
      shopStatus.tabIndex = -1;
      shopStatus.focus();
    });
    row.append(name + ' × ' + item.quantity, remove);
    list.append(row);
  }
  shopStatus.textContent = message + (selection.size ? ' Produtos na seleção: ' + selection.size + '.' : ' Sua seleção está vazia.');
  updateFields();
}
document.querySelectorAll('[data-product]').forEach(button => {
  button.addEventListener('click', () => {
    const input = button.closest('.product').querySelector('input');
    if (!input.value || !input.reportValidity()) { input.focus(); return; }
    selection.set(button.dataset.product, { quantity: input.valueAsNumber });
    storeSelection();
    displaySelection(button.dataset.product + ' atualizado na seleção.');
  });
});
form?.addEventListener('submit',event=>{event.preventDefault();const data=new FormData(form);const date=value=>value?value.split('-').reverse().join('/'):'A definir';const lines=['Resumo de demonstração • nenhum dado enviado',data.get('empresa')+' · '+data.get('pessoas')+' colaboradores','Contato: '+data.get('email'),'Evento: '+date(data.get('data')),'Inclusões: '+(data.getAll('extra').join(', ')||(selection.size?'Catálogo de palestras e brindes':'Catálogo de palestras'))];if(extras[0].checked&&data.get('tema'))lines.push('Tema: '+data.get('tema'));if(!document.querySelector('#shipping').hidden)lines.push('Itens: '+(data.get('quantidade')||'A definir')+' · Entrega: '+(data.get('cidade')||'A definir')+' · '+date(data.get('entrega')));if(selection.size)lines.push('Produtos selecionados: '+[...selection].map(([name,item])=>name+' × '+item.quantity).join(', '));if(data.get('notas'))lines.push('Observações: '+data.get('notas'));summary.textContent=lines.join('\n');summary.hidden=false;summary.focus();});

if (form) {
  const modality = new URLSearchParams(location.search).get('modalidade');
  if (modality === 'sob-medida') extras[0].checked = true;
  if (modality === 'completa' && !selection.size) extras[1].checked = true;
  if (selection.size) {
    const items = document.createElement('p');
    items.textContent = 'Brindes selecionados: ' + [...selection].map(([name,item]) => name + ' × ' + item.quantity).join(', ');
    form.prepend(items);
  }
}
if (list && selection.size) displaySelection('Seleção recuperada.');
updateFields();
