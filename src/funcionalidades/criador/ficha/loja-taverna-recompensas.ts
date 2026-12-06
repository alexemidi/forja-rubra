

const escapeHtml = typeof esc === 'function'
  ? esc
  : (s => String(s ?? '').replace(/[&<>'"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[c])));


function ensureEditCharacterModal(){let modal=document.getElementById('editCharacterModal');if(modal)return modal;modal=document.createElement('div');modal.id='editCharacterModal';modal.className='modal-backdrop';modal.hidden=true;modal.innerHTML='<section class="confirm-modal" role="dialog" aria-modal="true" aria-labelledby="editCharacterTitle"><header><h3 id="editCharacterTitle">Salvar ficha editada</h3></header><div class="confirm-modal-body"><p>Você quer substituir a ficha original ou guardar estas alterações como um novo personagem?</p></div><footer><button class="button" type="button" data-edit-save="cancel">Continuar editando</button><button class="button" type="button" data-edit-save="copy">Salvar como nova ficha</button><button class="button primary" type="button" data-edit-save="overwrite">Sobrescrever ficha</button></footer></section>';document.body.appendChild(modal);modal.addEventListener('click',event=>{const action=event.target.closest?.('[data-edit-save]')?.dataset.editSave;if(!action)return;if(action==='cancel'){modal.hidden=true;return}const edit=state.editingCharacter||{},originalId=edit.originalId;if(action==='copy'){delete state.identity.characterId;characterIdentifier()}else if(originalId)state.identity.characterId=originalId;delete state.editingCharacter;state.isEditingFinishedSheet=false;document.body?.classList.remove('is-editing-mode');if(!state.completed.includes(9))state.completed.push(9);state.finished=true;state.sheetView='sheet';modal.hidden=true;persistNow();saveFinishedCharacter();renderStage();window.scrollTo({top:0,behavior:'smooth'})});return modal}
function ensureDeleteCharacterModal(){let modal=document.getElementById('deleteCharacterModal');if(!modal){modal=document.createElement('div');modal.id='deleteCharacterModal';document.body.appendChild(modal)}if(modal.innerHTML?.includes('data-delete-action'))return modal;modal.className='modal-backdrop';modal.hidden=true;modal.innerHTML='<section class="confirm-modal" role="dialog" aria-modal="true" aria-labelledby="deleteCharacterTitle"><header><h3 id="deleteCharacterTitle">Apagar Herói</h3></header><div class="confirm-modal-body"><p>Tem certeza que deseja apagar <strong id="deleteHeroName">este herói</strong>? Esta ação removerá a ficha permanentemente.</p></div><footer style="display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end;"><button class="button" type="button" data-delete-action="keep">Manter Herói</button><button class="button" type="button" data-delete-action="tavern">Escolher na taverna</button><button class="button" type="button" data-delete-action="main-menu">Voltar ao menu principal</button><button class="button danger primary" type="button" data-delete-action="forge">Forjar Novo Herói</button></footer></section>';modal.addEventListener('click',event=>{if(event.target===modal){modal.hidden=true;return}const btn=event.target.closest?.('[data-delete-action]');if(!btn)return;const action=btn.dataset.deleteAction;if(action==='keep'){modal.hidden=true;return}const id=characterIdentifier();const remaining=characterRoster().filter(item=>item.id!==id);localStorage.setItem(CHARACTER_ROSTER_KEY,JSON.stringify(remaining));modal.hidden=true;if(action==='tavern'){if(remaining.length>0){state=remaining[0].snapshot;normalizeState();localStorage.setItem(STORAGE_KEY,JSON.stringify(state));renderStage();showCharacterPicker();toast('Herói apagado. Escolha outro herói na taverna.')}else{state=defaultState();localStorage.setItem(STORAGE_KEY,JSON.stringify(state));const resetBtn=document.getElementById('resetButton');if(resetBtn)resetBtn.hidden=true;renderStage();toast('Herói apagado. Não há outros heróis na taverna, iniciando nova forja.')}return}if(action==='main-menu'){state=defaultState();localStorage.setItem(STORAGE_KEY,JSON.stringify(state));const resetBtn=document.getElementById('resetButton');if(resetBtn)resetBtn.hidden=true;renderStage();toast('Herói apagado. A tela do menu principal será lançada futuramente.');return}if(action==='forge'){state=defaultState();localStorage.setItem(STORAGE_KEY,JSON.stringify(state));const resetBtn=document.getElementById('resetButton');if(resetBtn)resetBtn.hidden=true;renderStage();toast('Herói apagado. Iniciando a forja de um novo herói.');return}});return modal}
function finishCharacterCreation(){if(state.isPlanningMode){state.isLevelingUp=false;delete state.levelUpBefore;delete state.editingCharacter;state.finished=true;state.sheetView='sheet';state.step=10;persistNow();if(typeof window!=='undefined'&&typeof sessionStorage!=='undefined'&&sessionStorage.getItem('forja_planning_from_ficha')==='true'){sessionStorage.removeItem('forja_planning_from_ficha');window.location.href='ficha.html';return}renderStage();window.scrollTo({top:0,behavior:'smooth'});return}if(state.isLevelingUp){state.isLevelingUp=false;delete state.levelUpBefore;delete state.editingCharacter;if(!state.completed.includes(9))state.completed.push(9);state.finished=true;state.sheetView='sheet';persistNow();if(typeof saveFinishedCharacter==='function')saveFinishedCharacter();renderStage();window.scrollTo({top:0,behavior:'smooth'});toast('Parabéns! Você subiu para o nível '+state.identity.plannedLevel+'!');return}if(state.editingCharacter){ensureEditCharacterModal().hidden=false;return}if(!state.completed.includes(9))state.completed.push(9);state.finished=true;state.sheetView='sheet';persistNow();if(typeof saveFinishedCharacter==='function')saveFinishedCharacter();renderStage();window.scrollTo({top:0,behavior:'smooth'})}
function renderFinalGrimoire(){
  const gSource=spellState().grimoireSource;
  const isWorkshopCraft=['potion','scroll','tattoo','engenhoca'].includes(gSource);
  const isTavernPotion=gSource==='tavern-potion';
  let title=spellState().view==='learned'?'Grimório do Herói':'Grimório Geral';
  if(isTavernPotion)title='Taverna de Arton · Escolha de Magia para Poção';
  else if(gSource==='potion')title='Laboratório do Alquimista · Escolha de Magia para Poção';
  else if(gSource==='scroll')title='Escritório do Escriba · Escolha de Magia para Pergaminho';
  else if(gSource==='tattoo')title='Estúdio do Tatuador · Escolha de Magia Arcana de 1º Círculo';
  else if(gSource==='engenhoca')title='Oficina do Engenhoqueiro · Criação de Engenhocas';
  return '<section class="panel spell-catalog-panel"><div class="panel-body" style="padding:0;"><p class="spell-frame-status" id="spellFrameStatus" role="status">Carregando o Grimório…</p><iframe id="spellGrimoire" class="spell-grimoire" title="'+title+'" sandbox="allow-scripts" style="display:block;width:100%;height:calc(100vh - 70px);height:calc(100dvh - 70px);min-height:480px;border:0;"></iframe></div></section>';
}
function renderShopView(){
  const backLabel=state.finished?'Voltar ao herói':'Voltar à criação';
  const isWorkshop = state.sheetView === 'workshop';
  const isReward = Boolean(state.isRewardShopMode);
  let title = isReward ? 'Resgatar Recompensa · Loja' : 'Loja';
  let extraBtn = '';
  if (isWorkshop) {
    if (!state.contraptionAttach) {
      const secKey = state.workshopSection || 'artesao';
      window.location.replace(`loja.html?oficina=${encodeURIComponent(secKey)}`);
      return '';
    }
    const secKey = state.workshopSection || 'artesao';
    // @ts-ignore
    const rules = typeof RegrasManufatura !== 'undefined' ? RegrasManufatura : null;
    const sec = rules?.secoesOficina?.[secKey] || { title: 'Oficina de Manufatura', icon: '' };
    title = `${sec.title} · Forjar em um Item (${escapeHtml(state.contraptionAttach.spellName)})`;
  }
  const isEngenhoqueiroWorkshop = isWorkshop && (state.workshopSection === 'engenhoqueiro' || state.workshopSection === 'engenhoca');
  const footerHtml = isWorkshop
    ? (state.contraptionAttach
        ? '<div class="sheet-shop-footer forja-autohide-footer" style="display:flex;justify-content:flex-end;align-items:center;gap:12px;padding:10px 24px;background:#0d1117;border-top:1px solid #1a2230;box-sizing:border-box;width:100%;">' +
            '<button class="button" type="button" data-sheet-action="cancel-contraption-attach" style="background:#991b1b;border-color:#b91c1c;color:#ffffff;font-weight:700;padding:8px 20px;border-radius:6px;cursor:pointer;font-size:0.88rem;box-shadow:0 2px 6px rgba(0,0,0,0.3);height:38px;display:inline-flex;align-items:center;justify-content:center;line-height:1;">Voltar à Engenhoca</button>' +
            '<button class="button" type="button" data-sheet-action="contraption-attach-sheet">Voltar à ficha</button>' +
            '<button class="button" type="button" data-sheet-action="change-contraption-workshop" style="background:#1e293b;border-color:#475569;color:#ffffff;font-weight:700;padding:8px 20px;border-radius:6px;cursor:pointer;font-size:0.88rem;box-shadow:0 2px 6px rgba(0,0,0,0.3);height:38px;display:inline-flex;align-items:center;justify-content:center;line-height:1;">Trocar Ofício</button>' +
          '</div>'
        : (isEngenhoqueiroWorkshop
            ? '<div class="sheet-shop-footer forja-autohide-footer" style="display:flex;justify-content:flex-end;align-items:center;gap:12px;padding:10px 24px;background:#0d1117;border-top:1px solid #1a2230;box-sizing:border-box;width:100%;">' +
                '<button class="button" type="button" data-sheet-action="sheet" style="background:#991b1b;border-color:#b91c1c;color:#ffffff;font-weight:700;padding:8px 20px;border-radius:6px;cursor:pointer;font-size:0.88rem;box-shadow:0 2px 6px rgba(0,0,0,0.3);height:38px;display:inline-flex;align-items:center;justify-content:center;line-height:1;">Voltar</button>' +
              '</div>'
            : '<div class="sheet-shop-footer forja-autohide-footer" style="display:flex;justify-content:flex-end;align-items:center;gap:12px;padding:10px 24px;background:#0d1117;border-top:1px solid #1a2230;box-sizing:border-box;width:100%;">' +
                '<button class="button" type="button" data-sheet-action="sheet" style="background:#991b1b;border-color:#b91c1c;color:#ffffff;font-weight:700;padding:8px 20px;border-radius:6px;cursor:pointer;font-size:0.88rem;box-shadow:0 2px 6px rgba(0,0,0,0.3);height:38px;display:inline-flex;align-items:center;justify-content:center;line-height:1;">Voltar</button>' +
                '<button class="button" type="button" data-sheet-action="workshop-hub" style="background:#991b1b;border-color:#b91c1c;color:#ffffff;font-weight:700;padding:8px 20px;border-radius:6px;cursor:pointer;font-size:0.88rem;box-shadow:0 2px 6px rgba(0,0,0,0.3);height:38px;display:inline-flex;align-items:center;justify-content:center;line-height:1;">Trocar Oficina</button>' +
              '</div>'
          ))
    : (isReward
        ? '<div class="sheet-shop-footer forja-autohide-footer" style="display:flex;justify-content:flex-end;align-items:center;gap:12px;padding:10px 24px;background:#0d1117;border-top:1px solid #1a2230;box-sizing:border-box;width:100%;">' +
            '<button class="button" type="button" data-sheet-action="sheet" style="background:#991b1b;border-color:#b91c1c;color:#ffffff;font-weight:700;padding:8px 20px;border-radius:6px;cursor:pointer;font-size:0.88rem;box-shadow:0 2px 6px rgba(0,0,0,0.3);height:38px;display:inline-flex;align-items:center;justify-content:center;line-height:1;">Voltar</button>' +
          '</div>'
        : '<div class="sheet-shop-footer forja-autohide-footer" style="display:flex;justify-content:flex-end;align-items:center;gap:12px;padding:10px 24px;background:#0d1117;border-top:1px solid #1a2230;box-sizing:border-box;width:100%;">' +
            '<button class="button" type="button" data-sheet-action="sheet" style="background:#991b1b;border-color:#b91c1c;color:#ffffff;font-weight:700;padding:8px 20px;border-radius:6px;cursor:pointer;font-size:0.88rem;box-shadow:0 2px 6px rgba(0,0,0,0.3);height:38px;display:inline-flex;align-items:center;justify-content:center;line-height:1;">Voltar</button>' +
            '<button class="button" type="button" data-sheet-shop-reward style="background:#991b1b;border-color:#b91c1c;color:#ffffff;font-weight:700;padding:8px 20px;border-radius:6px;cursor:pointer;font-size:0.88rem;box-shadow:0 2px 6px rgba(0,0,0,0.3);height:38px;display:inline-flex;align-items:center;justify-content:center;line-height:1;">Recompensa</button>' +
            '<button class="button" type="button" data-sheet-shop-checkout style="background:#991b1b;border-color:#b91c1c;color:#ffffff;font-weight:700;padding:8px 20px;border-radius:6px;cursor:pointer;font-size:0.88rem;box-shadow:0 2px 6px rgba(0,0,0,0.3);height:38px;display:inline-flex;align-items:center;justify-content:center;line-height:1;">Finalizar Compra</button>' +
          '</div>');
  return '<section class="panel arsenal-choice-panel" style="display:flex;flex-direction:column;margin-bottom:0;padding:0;"><header class="panel-header" id="arsenalPanelHeader" style="display:none !important;"><h3 class="panel-title" id="arsenalPanelTitle">'+title+'</h3><div style="display:flex;align-items:center;" id="arsenalPanelActions"></div></header><p class="help" id="arsenalStatus" style="display:none !important;">'+(isWorkshop ? 'Carregando os itens da oficina…' : 'Carregando os itens…')+'</p><iframe id="characterArsenal" title="'+title+'" sandbox="allow-scripts" style="width:100%;height:calc(100vh - 60px);height:calc(100dvh - 60px);min-height:520px;border:0;margin:0;padding:0;display:block;"></iframe><div id="arsenalUnresolved"></div>' + footerHtml + '</section>';
}

function renderTavernView(){return '<section class="panel tavern-choice-panel"><iframe id="characterTavern" title="Taverna de Arton" sandbox="allow-scripts" style="display:block;width:100%;height:calc(100dvh - 52px);min-height:480px;border:0"></iframe></section>'}


function showCharacterPicker(){if(state.finished&&typeof saveFinishedCharacter==='function')saveFinishedCharacter();window.location.href='personagens.html'}
const grimoireContextBeforeCharacterSheet=grimoireContext;
grimoireContext=function(){
  if(state.sheetView!=='grimoire')return grimoireContextBeforeCharacterSheet();
  const gSource = spellState().grimoireSource;
  const isWorkshopCraft = ['potion','scroll','tattoo','engenhoca'].includes(gSource);
  const isTavernPotion = gSource === 'tavern-potion';
  const isTavernTattoo = gSource === 'tavern-tattoo';
  const isMenuConsultation = spellState().grimoireSource === 'menu' || isWorkshopCraft || isTavernPotion || isTavernTattoo;
  if(isMenuConsultation){
    const catalogSpells = (DATA.spells || []).map(spell => spell.id);
    let label = 'Grimório Geral';
    let circles = [1, 2, 3, 4, 5];
    let traditions = ['arcana', 'divina'];
    let visibleSpells = catalogSpells;
    let selectableSpells = [];
    let isReadOnly = !isWorkshopCraft && !isTavernPotion && !isTavernTattoo;
    if (isTavernPotion) {
      const circSelected = Number(state.tavernPotionPurchase?.circle) || 1;
      circles = [1, 2, 3, 4, 5];
      label = `Poções da Taverna (${circSelected}º Círculo Selecionado)`;
      visibleSpells = catalogSpells;
      selectableSpells = catalogSpells;
    } else if (isTavernTattoo) {
      const price = Number(state.tavernTattooPurchase?.price) || 1000;
      label = `Tatuagem Mística da Taverna (1º Círculo · T$ ${price.toLocaleString('pt-BR')})`;
      circles = [1];
      traditions = ['arcana', 'divina'];
      visibleSpells = (DATA.spells || []).filter(s => Number(s.circulo || s.circle || 1) === 1).map(s => s.id);
      selectableSpells = visibleSpells;
    } else if (gSource === 'potion') {
      const known = typeof allLearnedSpellIds === 'function' ? allLearnedSpellIds() : [];
      label = known.length ? 'Poções do Alquimista (Magias Conhecidas)' : 'Poções do Alquimista (Nenhuma magia conhecida)';
      visibleSpells = known;
      selectableSpells = known;
    } else if (gSource === 'scroll') {
      const known = typeof allLearnedSpellIds === 'function' ? allLearnedSpellIds() : [];
      label = known.length ? 'Pergaminhos do Escriba (Magias Conhecidas)' : 'Pergaminhos do Escriba (Nenhuma magia conhecida)';
      visibleSpells = known;
      selectableSpells = known;
    } else if (gSource === 'tattoo') {
      label = 'Tatuagem Mística (1º Círculo Arcana)';
      circles = [1];
      traditions = ['arcana'];
      visibleSpells = (DATA.spells || []).filter(s => Number(s.circulo || s.circle || 1) === 1 && (s.tipo === 'arcana' || s.tipo === 'universal')).map(s => s.id);
      selectableSpells = visibleSpells;
    } else if (gSource === 'engenhoca') {
      const lvl = typeof effectiveCharacterLevel === 'function' ? effectiveCharacterLevel() : ((state.progression?.length || 0) + 1);
      // @ts-ignore
      const rules = typeof RegrasManufatura !== 'undefined' ? RegrasManufatura : null;
      const maxCirc = rules ? rules.circuloMaximoEngenhoca(lvl) : (lvl >= 18 ? 5 : (lvl >= 14 ? 4 : (lvl >= 10 ? 3 : (lvl >= 6 ? 2 : 1))));
      circles = [1, 2, 3, 4, 5].filter(c => c <= maxCirc);
      traditions = ['arcana', 'divina'];
      label = `Oficina do Engenhoqueiro (Magias até ${maxCirc}º Círculo)`;
      const engenhocaSpells = (DATA.spells || []).filter(s => Number(s.circulo || s.circle || 1) <= maxCirc).map(s => s.id);
      visibleSpells = engenhocaSpells;
      selectableSpells = engenhocaSpells;
    }
    return {
      channel: 'forja-t20-grimoire-v1',
      type: 'context',
      session: grimoireSession,
      group: isTavernPotion ? 'tavern-potion-grimoire' : (isTavernTattoo ? 'tavern-tattoo-grimoire' : (isWorkshopCraft ? `${gSource}-grimoire` : 'general-consultation')),
      label,
      mode: isTavernPotion ? 'tavern-potion' : (isTavernTattoo ? 'tavern-tattoo' : (isWorkshopCraft ? (gSource === 'engenhoca' ? 'workshop-engenhoca' : `${gSource}-craft`) : 'consult')),
      source: isTavernPotion ? 'tavern-potion' : (isTavernTattoo ? 'tavern-tattoo' : (isWorkshopCraft ? gSource : 'menu')),
      view: 'available',
      readOnly: isReadOnly,
      schoolsBlocked: true,
      allSchools: true,
      allowAllSchools: true,
      allowClassSchools: false,
      visible: visibleSpells,
      selectable: selectableSpells,
      chosen: [],
      learned: [],
      schools: [],
      fixedSchools: [],
      schoolCount: 0,
      schoolChoiceCount: 0,
      initialCircle: isTavernPotion ? (Number(state.tavernPotionPurchase?.circle) || 1) : 0,
      circles,
      traditions,
      availableSchools: typeof SPELL_SCHOOLS !== 'undefined' ? Object.keys(SPELL_SCHOOLS) : ['abjuracao', 'adivinhacao', 'convocacao', 'encantamento', 'evocacao', 'ilusao', 'necromancia', 'transmutacao'],
      schoolFilter: null
    };
  }
  const plan=typeof spellPlan==='function'?spellPlan():null;
  const classId=state.identity.classId||'';
  const cls=classById(classId);
  const ability=(cls?.habilidades||[]).find(h=>(h.efeitos||[]).some(e=>e.tipo==='conjuracao'));
  const effect=ability?.efeitos?.find(e=>e.tipo==='conjuracao');
  const hasClassMagic=Boolean(ability);
  const schoolChoiceCount=Number(effect?.escolasEscolha||cls?.schoolCount||0);
  const isLimitedBySchools=hasClassMagic&&schoolChoiceCount>0;
  const classSchools=typeof classSpellSchools==='function'&&plan?classSpellSchools(classId,plan):(spellState().schools[classId]||[]);
  const traditions=effect?.tipoMagia?[effect.tipoMagia]:(hasClassMagic?['arcana']:['arcana','divina']);
  const learned=allLearnedSpellIds();
  return{
    channel:'forja-t20-grimoire-v1',type:'context',session:grimoireSession,group:'character-grimoire',
    label:spellState().view==='learned'?'Grimório do Herói':'Grimório Geral',
    view:spellState().view,section:spellCatalogUI.section,books:[...spellCatalogUI.books],
    visible:DATA.spells.map(spell=>spell.id),
    chosen:[],learned,fixedSpells:[],relearnedSpells:{},selectable:[],canChoose:false,
    classId,hasClassMagic,isLimitedBySchools,schools:classSchools,fixedSchools:effect?.escolasFixas||[],
    schoolCount:schoolChoiceCount,schoolChoiceCount,schoolChoicesComplete:true,
    availableSchools:Object.keys(SPELL_SCHOOLS),circles:[1,2,3,4,5],traditions,
    classTraditions:traditions,mode:'character-sheet'
  };
};


let sheetRenderedOwner=null,sheetRenderedRevision=-1;
function switchFinalSheetView(targetView,navigationOnly=false){
  const root=document.getElementById('stageRoot');
  if(!root)return;
  let sheetContainer=document.getElementById('sheetViewContainer');
  let arsenalContainer=document.getElementById('arsenalViewContainer');
  let grimoireContainer=document.getElementById('grimoireViewContainer');
  let tavernContainer=document.getElementById('tavernViewContainer');
  let baseAttrsContainer=document.getElementById('baseAttributesViewContainer');

  if(!sheetContainer||!arsenalContainer||!grimoireContainer||!tavernContainer||!baseAttrsContainer){
    root.innerHTML='<div id="sheetViewContainer" class="sheet-view-section"></div>'
      + '<div id="arsenalViewContainer" class="sheet-view-section" hidden style="display:none;"></div>'
      + '<div id="grimoireViewContainer" class="sheet-view-section" hidden style="display:none;"></div>'
      + '<div id="tavernViewContainer" class="sheet-view-section" hidden style="display:none;"></div>'
      + '<div id="baseAttributesViewContainer" class="sheet-view-section" hidden style="display:none;"></div>';
    sheetContainer=document.getElementById('sheetViewContainer');
    arsenalContainer=document.getElementById('arsenalViewContainer');
    grimoireContainer=document.getElementById('grimoireViewContainer');
    tavernContainer=document.getElementById('tavernViewContainer');
    baseAttrsContainer=document.getElementById('baseAttributesViewContainer');
  }

  const isSheet=targetView==='sheet'||!targetView;
  const isShop=targetView==='shop'||targetView==='workshop';
  const isGrimoire=targetView==='grimoire';
  const isTavern=targetView==='tavern';
  const isBaseAttrs=targetView==='base-attributes';

  sheetContainer.hidden=!isSheet;
  sheetContainer.style.display=isSheet?'block':'none';

  arsenalContainer.hidden=!isShop;
  arsenalContainer.style.display=isShop?'block':'none';

  grimoireContainer.hidden=!isGrimoire;
  grimoireContainer.style.display=isGrimoire?'block':'none';

  tavernContainer.hidden=!isTavern;
  tavernContainer.style.display=isTavern?'block':'none';

  baseAttrsContainer.hidden=!isBaseAttrs;
  baseAttrsContainer.style.display=isBaseAttrs?'block':'none';

  if(isSheet){
    if(!navigationOnly||sheetRenderedOwner!==state||sheetRenderedRevision!==characterDataRevision||!sheetContainer.firstChild){
      sheetContainer.innerHTML=renderCharacterDetails();
      sheetRenderedOwner=state;sheetRenderedRevision=characterDataRevision;
    }
  }else if(isBaseAttrs){
    baseAttrsContainer.innerHTML=typeof renderBaseAttributesPage==='function'?renderBaseAttributesPage():'';
  }else if(isShop){
    const isWorkshop=targetView==='workshop';
    arsenalShopOpen=!isWorkshop;
    const existingFrame=arsenalContainer.querySelector('#characterArsenal');
    if(!existingFrame){
      arsenalContainer.innerHTML=renderShopView();
      mountFinalCharacterShop();
    }else{
      const titleEl=arsenalContainer.querySelector('#arsenalPanelTitle');
      const backLabel=state.finished?'Voltar ao herói':'Voltar à criação';
      let extraBtn='';
      if(titleEl){
        if(isWorkshop){
          const secKey=state.workshopSection||'artesao';
          // @ts-ignore
          const rules=typeof RegrasManufatura!=='undefined'?RegrasManufatura:null;
          const sec=rules?.secoesOficina?.[secKey]||{title:'Oficina de Manufatura',icon: ''};
          const modeLabel=state.workshopReadOnly?'Consulta de Ofício':'Manufatura (⅓ do custo)';
          titleEl.textContent=`${sec.title} · ${modeLabel}`;
        }else if(state.isRewardShopMode){
          titleEl.textContent='Resgatar Recompensa · Arsenal de Arton';
        }else{
          titleEl.textContent='Loja · Arsenal de Arton';
        }
      }
      const actionsEl=arsenalContainer.querySelector('#arsenalPanelActions');
      if(actionsEl){
        actionsEl.innerHTML='';
      }
      let footerEl = arsenalContainer.querySelector('.sheet-shop-footer');
      if(footerEl) footerEl.remove();
      const footerDiv = document.createElement('div');
      footerDiv.className = 'sheet-shop-footer';
      footerDiv.style.cssText = 'display:flex;justify-content:flex-end;align-items:center;gap:12px;padding:10px 24px;background:#0d1117;border-top:1px solid #1a2230;box-sizing:border-box;width:100%;';
      if(isWorkshop){
        const isEngenhoqueiroWorkshop = state.workshopSection === 'engenhoqueiro' || state.workshopSection === 'engenhoca';
        if (state.contraptionAttach) {
          footerDiv.innerHTML = '<button class="button" type="button" data-sheet-action="cancel-contraption-attach" style="background:#991b1b;border-color:#b91c1c;color:#ffffff;font-weight:700;padding:8px 20px;border-radius:6px;cursor:pointer;font-size:0.88rem;box-shadow:0 2px 6px rgba(0,0,0,0.3);height:38px;display:inline-flex;align-items:center;justify-content:center;line-height:1;">Voltar à Engenhoca</button>' +
            '<button class="button" type="button" data-sheet-action="contraption-attach-sheet">Voltar à ficha</button>' +
            '<button class="button" type="button" data-sheet-action="change-contraption-workshop" style="background:#1e293b;border-color:#475569;color:#ffffff;font-weight:700;padding:8px 20px;border-radius:6px;cursor:pointer;font-size:0.88rem;box-shadow:0 2px 6px rgba(0,0,0,0.3);height:38px;display:inline-flex;align-items:center;justify-content:center;line-height:1;">Trocar Ofício</button>';
        } else if (isEngenhoqueiroWorkshop) {
          footerDiv.innerHTML = '<button class="button" type="button" data-sheet-action="sheet" style="background:#991b1b;border-color:#b91c1c;color:#ffffff;font-weight:700;padding:8px 20px;border-radius:6px;cursor:pointer;font-size:0.88rem;box-shadow:0 2px 6px rgba(0,0,0,0.3);height:38px;display:inline-flex;align-items:center;justify-content:center;line-height:1;">Voltar</button>';
        } else {
          footerDiv.innerHTML = '<button class="button" type="button" data-sheet-action="sheet" style="background:#991b1b;border-color:#b91c1c;color:#ffffff;font-weight:700;padding:8px 20px;border-radius:6px;cursor:pointer;font-size:0.88rem;box-shadow:0 2px 6px rgba(0,0,0,0.3);height:38px;display:inline-flex;align-items:center;justify-content:center;line-height:1;">Voltar</button>' +
            '<button class="button" type="button" data-sheet-action="workshop-hub" style="background:#991b1b;border-color:#b91c1c;color:#ffffff;font-weight:700;padding:8px 20px;border-radius:6px;cursor:pointer;font-size:0.88rem;box-shadow:0 2px 6px rgba(0,0,0,0.3);height:38px;display:inline-flex;align-items:center;justify-content:center;line-height:1;">Trocar Oficina</button>';
        }
      } else if(state.isRewardShopMode){
        footerDiv.innerHTML = '<button class="button" type="button" data-sheet-action="sheet" style="background:#991b1b;border-color:#b91c1c;color:#ffffff;font-weight:700;padding:8px 20px;border-radius:6px;cursor:pointer;font-size:0.88rem;box-shadow:0 2px 6px rgba(0,0,0,0.3);height:38px;display:inline-flex;align-items:center;justify-content:center;line-height:1;">Voltar</button>';
      } else {
        footerDiv.innerHTML = '<button class="button" type="button" data-sheet-action="sheet" style="background:#991b1b;border-color:#b91c1c;color:#ffffff;font-weight:700;padding:8px 20px;border-radius:6px;cursor:pointer;font-size:0.88rem;box-shadow:0 2px 6px rgba(0,0,0,0.3);height:38px;display:inline-flex;align-items:center;justify-content:center;line-height:1;">Voltar</button>' +
          '<button class="button" type="button" data-sheet-shop-reward style="background:#991b1b;border-color:#b91c1c;color:#ffffff;font-weight:700;padding:8px 20px;border-radius:6px;cursor:pointer;font-size:0.88rem;box-shadow:0 2px 6px rgba(0,0,0,0.3);height:38px;display:inline-flex;align-items:center;justify-content:center;line-height:1;">Recompensa</button>' +
          '<button class="button" type="button" data-sheet-shop-checkout style="background:#991b1b;border-color:#b91c1c;color:#ffffff;font-weight:700;padding:8px 20px;border-radius:6px;cursor:pointer;font-size:0.88rem;box-shadow:0 2px 6px rgba(0,0,0,0.3);height:38px;display:inline-flex;align-items:center;justify-content:center;line-height:1;">Finalizar Compra</button>';
      }
      arsenalContainer.querySelector('.arsenal-choice-panel')?.appendChild(footerDiv);
    }
    mountFinalCharacterShop();
    syncFinalShopFooter();
  }else if(isGrimoire){
    const existingFrame=grimoireContainer.querySelector('#spellGrimoire');
    if(!existingFrame){
      grimoireContainer.innerHTML=renderFinalGrimoire();
      mountGrimoire();
    }else if(typeof syncGrimoire==='function'){
      syncGrimoire();
    }
  }else if(isTavern){
    const existingFrame=tavernContainer.querySelector('#characterTavern');
    if(!existingFrame){
      tavernContainer.innerHTML=renderTavernView();
    }
    mountFinalCharacterTavern();
  }
}
function mountFinalCharacterShop(){
  const target=document.getElementById('characterArsenal');
  if(!target)return;
  const isReward = Boolean(state.isRewardShopMode);
  const mode=state.sheetView==='workshop'?'workshop':(isReward?'reward':'shop');
  const context=arsenalInitialData(mode);
  context.isRewardMode = isReward;
  if(isReward) context.mode = 'reward';
  context.pv = typeof progressionStats === 'function' ? progressionStats().pv : (state.pv || 20);
  const prof = typeof inventoryProfile === 'function' ? inventoryProfile() : null;
  const stateC = Array.isArray(state.contraptions) ? state.contraptions : [];
  const profC = Array.isArray(prof?.contraptions) ? prof.contraptions : [];
  const mergedContraptions = [...stateC];
  const seenCIds = new Set(mergedContraptions.map(c => c.id));
  profC.forEach(c => {
    if (c && c.id && !seenCIds.has(c.id)) {
      seenCIds.add(c.id);
      mergedContraptions.push(c);
    }
  });
  const candidateBackpack = [...(Array.isArray(prof?.backpack) ? prof.backpack : []), ...(Array.isArray(state?.inventory) ? state.inventory : [])];
  candidateBackpack.forEach(entry => {
    if (entry && (entry.isEngenhoca || entry.contraptionId || /engenhoca_/i.test(entry.itemId || ''))) {
      const cId = entry.contraptionId || entry.itemId;
      if (cId && !seenCIds.has(cId)) {
        seenCIds.add(cId);
        mergedContraptions.push(entry.engenhocaInfo || {
          id: cId,
          nome: entry.displayName || entry.itemName || 'Engenhoca',
          spellName: entry.engenhocaInfo?.spellName || '',
          circulo: entry.engenhocaInfo?.circulo || 1,
          pm: entry.engenhocaInfo?.pm || 1,
          formaUso: entry.formaUso || 'empunhada',
          attachedItem: entry.attachedItem || null
        });
      }
    }
  });
  state.contraptions = mergedContraptions;
  context.contraptions = mergedContraptions;
  if(mode==='workshop'){
    context.mode='workshop';
    context.workshopSection=state.workshopSection||'artesao';
    context.workshopReadOnly=Boolean(state.workshopReadOnly);
    if(state.contraptionAttach){
      context.contraptionAttach=state.contraptionAttach;
    }
  }
  if(target.dataset.mountedSrc==='loja.html'&&target.contentWindow){
    context.session=arsenalSession;
    arsenalMountedOwner=state;
    sendArsenal('context',{context});
    return;
  }
  arsenalSession++;
  context.session=arsenalSession;
  arsenalMountedOwner=state;
  arsenalContextKey=JSON.stringify([context.mode,context.workshopSection,context.workshopReadOnly,context.strength,context.capacityBonus,context.characterName,context.funds,(context.contraptions||[]).length,Boolean(context.contraptionAttach),context.contraptionAttach?.spellId]);
  target.dataset.mountedSrc='loja.html';
  Forja.mount(target,'loja.html',context);
}
function mountFinalCharacterTavern(){
  const target=document.getElementById('characterTavern');
  if(!target)return;
  const funds=remainingFunds();
  const context={funds,characterName:state.identity?.characterName||'Herói',level:Number(state.identity?.plannedLevel)||Number(state.identity?.initialLevel)||((state.progression?.length||0)+1),contracts:state.tavernContracts||[]};
  if(target.dataset.mountedSrc==='taverna.html'&&target.contentWindow){
    target.contentWindow.postMessage({type:'context',context},'*');
    return;
  }
  target.dataset.mountedSrc='taverna.html';
  Forja.mount(target,'taverna.html',context);
}

function ensureImportCodeModal() {
  let modal = document.getElementById('importCodeModal');
  if (modal && typeof modal.sync === 'function') return modal;
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'importCodeModal';
    document.body?.appendChild(modal);
  }
  modal.className = 'modal-backdrop';
  modal.hidden = true;
  modal.innerHTML = `
    <section class="confirm-modal import-code-modal" role="dialog" aria-modal="true" aria-labelledby="importCodeModalTitle" style="max-width:560px;width:95%;background:#0b1017;border:1px solid #243447;border-radius:10px;box-shadow:0 12px 36px rgba(0,0,0,0.7);color:#e2e8f0;padding:20px;font-family:inherit;">
      <header style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #1a2636;padding-bottom:12px;margin-bottom:14px;">
        <h3 id="importCodeModalTitle" style="margin:0;font-size:1.1rem;color:#f1f5f9;font-family:Cinzel,serif;display:flex;align-items:center;gap:8px;">
          Importar Item por Código (T20)
        </h3>
        <button class="button small" type="button" data-import-action="close" aria-label="Fechar" style="background:#141b27;border:1px solid #263345;color:#94a3b8;font-size:1.1rem;line-height:1;padding:2px 8px;border-radius:4px;cursor:pointer;">×</button>
      </header>
      <div class="confirm-modal-body" style="padding:0;">
        <p style="font-size:0.82rem;color:#94a3b8;margin:0 0 12px 0;line-height:1.45;">
          Cole abaixo um código de item compartilhado de Tormenta 20 (mundanos, superiores, mágicos, engenhocas simples ou engenhocas acopladas).
        </p>
        <div style="margin-bottom:14px;">
          <textarea id="importCodeInput" rows="3" placeholder="Ex: T20:ARM:espada_longa:SUP:MEL.certeira:0+T20:ENG:CIR1:PM1:adaga-mental:empunhada" style="width:100%;box-sizing:border-box;background:#06090e;border:1px solid #263345;border-radius:6px;color:#38bdf8;font-family:monospace;font-size:0.8rem;padding:8px 10px;resize:vertical;outline:none;line-height:1.4;"></textarea>
        </div>
        <div id="importCodePreview" style="background:#070b12;border:1px solid #1a2538;border-radius:6px;padding:12px;margin-bottom:16px;min-height:70px;display:flex;flex-direction:column;justify-content:center;">
          <div style="color:#64748b;font-size:0.78rem;font-style:italic;text-align:center;">
            Cole ou digite um código acima para pré-visualizar as características do item.
          </div>
        </div>
        <div style="display:flex;justify-content:flex-end;gap:10px;border-top:1px solid #1a2636;padding-top:14px;">
          <button class="button" type="button" data-import-action="close" style="padding:6px 14px;background:#141b27;border:1px solid #263345;color:#cbd5e1;border-radius:6px;cursor:pointer;font-size:0.84rem;">Cancelar</button>
          <button class="button primary" type="button" id="confirmImportCodeBtn" disabled style="padding:6px 18px;background:#059669;border:1px solid #10b981;color:#ffffff;border-radius:6px;cursor:not-allowed;font-size:0.84rem;font-weight:700;opacity:0.5;">Adicionar à Mochila</button>
        </div>
      </div>
    </section>
  `;

  let currentParsedItem = null;
  const inputEl = modal.querySelector('#importCodeInput');
  const previewEl = modal.querySelector('#importCodePreview');
  const confirmBtn = modal.querySelector('#confirmImportCodeBtn');

  function updatePreview() {
    const raw = (inputEl.value || '').trim();
    if (!raw) {
      currentParsedItem = null;
      previewEl.innerHTML = '<div style="color:#64748b;font-size:0.78rem;font-style:italic;text-align:center;">Cole ou digite um código acima para pré-visualizar as características do item.</div>';
      confirmBtn.disabled = true;
      confirmBtn.style.opacity = '0.5';
      confirmBtn.style.cursor = 'not-allowed';
      return;
    }

    const mod = typeof CodigoCompartilhamentoItem !== 'undefined' ? CodigoCompartilhamentoItem : null;
    if (!mod || typeof mod.interpretar !== 'function') {
      previewEl.innerHTML = '<div style="color:#ef4444;font-size:0.78rem;">Módulo de decodificação não carregado.</div>';
      return;
    }

    const parsed = mod.interpretar(raw);
    if (!parsed) {
      currentParsedItem = null;
      previewEl.innerHTML = '<div style="color:#f87171;font-size:0.78rem;text-align:center;">Código inválido ou formato não reconhecido pelo padrão T20.</div>';
      confirmBtn.disabled = true;
      confirmBtn.style.opacity = '0.5';
      confirmBtn.style.cursor = 'not-allowed';
      return;
    }

    currentParsedItem = parsed;
    confirmBtn.disabled = false;
    confirmBtn.style.opacity = '1';
    confirmBtn.style.cursor = 'pointer';

    const isEng = Boolean(parsed.isEngenhoca || parsed.contraptionId);
    const attached = parsed.attachedItem;
    const imps = (parsed.improvements || []).map(i => i.nome || i.id).join(' · ');
    const encs = (parsed.enchantments || []).map(e => e.nome || e.id).join(' · ');

    previewEl.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
        <strong style="color:#38bdf8;font-size:0.92rem;font-family:Cinzel,serif;">${escapeHtml(parsed.nome || parsed.displayName || 'Item')}</strong>
        <span class="badge" style="background:#162438;border:1px solid #2d466b;color:#93c5fd;font-size:0.7rem;padding:2px 6px;border-radius:4px;text-transform:uppercase;">${escapeHtml(parsed.tipo || 'Geral')}</span>
      </div>
      <div style="font-size:0.78rem;color:#cbd5e1;line-height:1.45;">
        ${parsed.descricao ? `<div style="color:#94a3b8;margin-bottom:4px;">${escapeHtml(parsed.descricao)}</div>` : ''}
        ${isEng && parsed.engenhocaInfo ? `
          <div style="color:#a7f3d0;margin-top:2px;">Simula: <strong>${escapeHtml(parsed.engenhocaInfo.spellName)}</strong> (${parsed.engenhocaInfo.circulo}º Círculo) · Ativação CD ${parsed.engenhocaInfo.cdAtivacao} · ${parsed.engenhocaInfo.formaUso}</div>
        ` : ''}
        ${attached ? `
          <div style="color:#fde68a;margin-top:2px;">Acoplado em: <strong>${escapeHtml(attached.nome)}</strong> (${escapeHtml(attached.atributosTexto || 'Item mundano')})</div>
        ` : ''}
        ${imps ? `<div style="color:#60a5fa;margin-top:2px;">Melhorias: ${escapeHtml(imps)}</div>` : ''}
        ${encs ? `<div style="color:#c084fc;margin-top:2px;">Encantos: ${escapeHtml(encs)}</div>` : ''}
        <div style="color:#64748b;font-size:0.72rem;margin-top:4px;">Espaços: ${parsed.espacos || 1} · Preço base estimado: T$ ${parsed.preco?.valor ?? parsed.price ?? 0}</div>
      </div>
    `;
  }

  inputEl.addEventListener('input', updatePreview);

  modal.querySelectorAll('[data-import-action="close"]').forEach(btn => {
    btn.addEventListener('click', () => { modal.hidden = true; });
  });

  confirmBtn.addEventListener('click', () => {
    if (!currentParsedItem) return;
    try {
      const entryIdGen = 'imp_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
      const inventoryEntry = {
        instanceId: entryIdGen,
        itemId: currentParsedItem.id || currentParsedItem.itemId || entryIdGen,
        displayName: currentParsedItem.nome || currentParsedItem.displayName,
        itemName: currentParsedItem.nome || currentParsedItem.displayName,
        quantity: 1,
        espacos: currentParsedItem.espacos || 1,
        isEngenhoca: Boolean(currentParsedItem.isEngenhoca),
        contraptionId: currentParsedItem.contraptionId || (currentParsedItem.isEngenhoca ? entryIdGen : null),
        formaUso: currentParsedItem.formaUso || currentParsedItem.engenhocaInfo?.formaUso || 'empunhada',
        improvements: Array.isArray(currentParsedItem.improvements) ? currentParsedItem.improvements : [],
        enchantments: Array.isArray(currentParsedItem.enchantments) ? currentParsedItem.enchantments : [],
        attachedItem: currentParsedItem.attachedItem || null,
        engenhocaInfo: currentParsedItem.engenhocaInfo || null,
        itemSnapshot: currentParsedItem
      };

      if (typeof saveInventory === 'function') {
        saveInventory(backpack => {
          backpack.push(inventoryEntry);
        });
      } else if (typeof arsenalState === 'function') {
        const saved = arsenalState();
        const profKey = 'arsenal-arton-character-profiles-v1';
        const updated = RegrasInventario.atualizarPerfis(saved.storage[profKey], backpack => {
          backpack.push(inventoryEntry);
        });
        if (updated) saved.storage[profKey] = updated;
        if (typeof persistNow === 'function') persistNow();
      }

      if (currentParsedItem.isEngenhoca && currentParsedItem.engenhocaInfo) {
        state.contraptions = Array.isArray(state.contraptions) ? state.contraptions : [];
        state.contraptions.push(currentParsedItem.engenhocaInfo);
        const prof = typeof inventoryProfile === 'function' ? inventoryProfile() : null;
        if (prof) {
          prof.contraptions = Array.isArray(prof.contraptions) ? prof.contraptions : [];
          prof.contraptions.push(currentParsedItem.engenhocaInfo);
        }
        if (typeof persistNow === 'function') persistNow();
      }

      modal.hidden = true;
      inputEl.value = '';
      updatePreview();
      if (typeof toast === 'function') toast('Item importado com sucesso para a mochila!');
      if (typeof renderStage === 'function') renderStage();
    } catch (err) {
      console.error('Erro ao importar item por código:', err);
      if (typeof toast === 'function') toast('Erro ao adicionar item à mochila: ' + err.message);
    }
  });

  modal.sync = function () {
    inputEl.value = '';
    updatePreview();
  };

  return modal;
}

window.ensureImportCodeModal = ensureImportCodeModal;
let finalShopCartCount=0;
function syncFinalShopFooter(){
 if(state.sheetView!=='shop')return;
 const footer=document.querySelector('#arsenalViewContainer .sheet-shop-footer');
 if(!footer)return;
 footer.querySelectorAll('button').forEach(button=>{if(!button.hasAttribute('data-sheet-shop-checkout'))button.remove()});
 footer.hidden=finalShopCartCount<=0;
 footer.style.display=finalShopCartCount>0?'flex':'none';
}
