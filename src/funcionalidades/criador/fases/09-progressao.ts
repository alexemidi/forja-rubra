function previewProgressionPower(index, powerId, options = {}) {
  const row = state.progression[index];
  if (!row) return;

  setProgressionEditingIndex(index);
  state.progressionCollapsedIndex = -1;
  row.previewPowerId = powerId;
  row.previewPowerChoice = row.powerId === row.previewPowerId ? row.powerChoice : '';

  const listContainer = document.querySelector('[data-progression-power-list="' + index + '"]');
  const browserContainer = listContainer?.closest('.class-power-browser');
  const existingDetail = browserContainer?.querySelector('.power-detail-panel');

  if (listContainer && browserContainer && typeof renderClassPowerDetailPanel === 'function') {
    // 1. Atualização rápida sem recriar o DOM da página
    const buttons = listContainer.querySelectorAll('[data-action="class-power-preview"]');
    let targetButton = null;
    buttons.forEach((b: HTMLElement) => {
      if (b.dataset.powerId === powerId) {
        b.classList.add('selected');
        b.setAttribute('aria-pressed', 'true');
        targetButton = b;
      } else {
        b.classList.remove('selected');
        b.setAttribute('aria-pressed', 'false');
      }
    });

    // 2. Atualizar detalhes no painel lateral
    const candidate = progressionPowerById(powerId);
    const verdict = candidate ? progressionPowerVerdict(candidate, index) : { ok: false, reasons: [] };
    const newDetailHtml = renderClassPowerDetailPanel(candidate, verdict, row, index);

    if (existingDetail) {
      existingDetail.outerHTML = newDetailHtml;
    } else {
      browserContainer.insertAdjacentHTML('beforeend', newDetailHtml);
    }

    // 3. Manter a lista e a página perfeitamente estáticas (sem rolagem automática)
    if (options?.fromKeyboard && targetButton) {
      targetButton.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
    }

    syncProgressionFooter();
    if (['arcanista_familiar', 'arcanista_familiar_aprimorado'].includes(powerId) && !row.previewPowerChoice) {
      openFamiliarChoice(index);
    }
  } else {
    // Fallback completo se a lista ainda não estiver no DOM
    const pageScroll = Number.isFinite(Number(options.pageScroll)) ? Number(options.pageScroll) : Number(window.scrollY || document.documentElement?.scrollTop || 0);
    const listScroll = Number.isFinite(Number(options.listScroll)) ? Number(options.listScroll) : Number(listContainer?.scrollTop || 0);
    renderStage();
    const restore = () => {
      const updatedList = document.querySelector('[data-progression-power-list="' + index + '"]');
      if (updatedList) updatedList.scrollTop = listScroll;
      if (typeof window !== 'undefined' && window.scrollTo) {
        window.scrollTo({ top: pageScroll, behavior: 'auto' });
      }
    };
    restore();
    (window.requestAnimationFrame || ((cb) => setTimeout(cb, 0)))(restore);
    syncProgressionFooter();
    if (['arcanista_familiar', 'arcanista_familiar_aprimorado'].includes(powerId) && !row.previewPowerChoice) {
      openFamiliarChoice(index);
    }
  }
}
function progressionLevelIndices(){
  const total = Math.max(1, Number(state.identity?.plannedLevel) || (state.progression || []).length || 1);
  const indices = total <= 1 ? [] : Array.from({ length: total - 1 }, (_, i) => i + 1);
  if (typeof hasCosmopolita === 'function' && hasCosmopolita() && !indices.includes(0)) {
    indices.unshift(0);
  }
  return indices;
}
if(typeof window !== 'undefined'){
  (window as any).progressionLevelIndices = progressionLevelIndices;
}
function progressionActivePowerIndex(){
  const valid = progressionLevelIndices();
  if(!valid.length) return 0;
  const explicit = Number(state.progressionActiveIndex);
  if(Number.isInteger(explicit) && valid.includes(explicit)) return explicit;
  if(state.isLevelingUp || state.isEditingFinishedSheet || state.editingCharacter){
    const requested = validCharacterLevel(state.identity?.editingLevel) - 1;
    if(valid.includes(requested)) return requested;
    return valid[valid.length - 1];
  }
  const unresolved = valid.find(index => {
    const cls = classById(state.progression[index]?.classId);
    const lvl = classLevelAt(index, state.progression[index]?.classId);
    return powerSlotAt(cls, lvl) && !progressionPowerById(state.progression[index]?.powerId);
  });
  if(unresolved !== undefined) return unresolved;
  return valid[0];
}
function setProgressionEditingIndex(index){state.progressionActiveIndex=index;state.identity.editingLevel=index>=0?index+1:state.identity.plannedLevel}
function progressionPowerVerdict(power,index){if(power?.distinctionPower||String(power?.id||'').startsWith('distincao:'))return typeof progressionDistinctionEligibility==='function'?progressionDistinctionEligibility(power,index):{ok:true,reasons:[]};if(power?.generalPower)return progressionGeneralEligibility(power,index);if(power?.raceOption||String(power?.id||'').startsWith('racial:'))return typeof progressionRaceEligibility==='function'?progressionRaceEligibility(power,index):{ok:true,reasons:[]};return classProgressionEligibility(power,index)}
function nextUnresolvedProgressionIndex(after=-1){return state.progression.findIndex((entry,index)=>index>after&&powerSlotAt(classById(entry.classId),classLevelAt(index,entry.classId))&&!progressionPowerById(entry.powerId))}
function progressionGolpePessoalReview(levelIndex){
  if(!state.isLevelingUp||state.isTrainingPowerProgression||levelIndex<=0||Number(state.golpePessoalReviewedLevel)===levelIndex+1)return null;
  for(let index=levelIndex-1;index>=0;index--){
    const row=state.progression[index];
    if(row?.powerId==='guerreiro_golpe_pessoal')return {ownerIndex:index,row};
  }
  return null;
}
function syncProgressionFooter(){
  if(state.step !== 10) return;
  const review=document.getElementById('reviewProgressionButton');
  const next=document.getElementById('nextButton');
  const stepPrev=document.getElementById('stepPrevButton');
  const stepNext=document.getElementById('stepNextButton');
  const missing=progressionMissingChoices();
  const allPending=typeof characterPendingChoices==='function'?characterPendingChoices():missing;
  const active=progressionActivePowerIndex();
  const row=state.progression[active];
  const golpePessoalReview=progressionGolpePessoalReview(active);
  const cls=classById(row?.classId);
  const level=classLevelAt(active,row?.classId);
  const hasSlot=Boolean(cls && powerSlotAt(cls,level));
  const isMulticlassLevel1 = active > 0 && level === 1 && !hasSlot;
  const candidate=row?(progressionPowerById(row.previewPowerId||row.powerId)):null;
  const verdict=candidate?progressionPowerVerdict(candidate,active):null;
  const needsGolpePessoalBuild=candidate?.id==='guerreiro_golpe_pessoal';
  const validGolpePessoalBuild=needsGolpePessoalBuild&&typeof validateProgressionGolpePessoal==='function'
    ? validateProgressionGolpePessoal(row?.previewGolpePessoalBuild,active)
    : false;
  const readyToConfirm=isMulticlassLevel1 || Boolean(row?.previewPowerId&&verdict?.ok&&(
    needsGolpePessoalBuild
      ? validGolpePessoalBuild
      : (!['classe_aumento_de_atributo','arcanista_familiar','arcanista_familiar_aprimorado'].includes(candidate?.id)||row.previewPowerChoice)
  ));
  const hasConfirmedPower=isMulticlassLevel1 || Boolean(row?.powerId&&(!row?.previewPowerId||row.previewPowerId===row.powerId));
  const powerLevelIndices=progressionLevelIndices();
  const curPos=powerLevelIndices.indexOf(active);
  const isLastLevel=curPos===powerLevelIndices.length-1;
  const otherMissing=missing.filter(item=>!item.selector?.includes('data-index="'+active+'"'));
  const canFinishNow=(allPending.length===0&&!row?.previewPowerId)||(otherMissing.length===0&&readyToConfirm&&isLastLevel)||(allPending.length===0&&hasConfirmedPower);

  const isDistinction = candidate && (candidate.distinctionPower || String(candidate.id || '').startsWith('distincao:'));
  const distIconMini = isDistinction ? '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:middle;margin-right:4px;"><circle cx="12" cy="8" r="6"></circle><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"></path></svg>' : '';

  const previous=document.getElementById('previousButton');
  const buyMore=document.getElementById('buyMoreItemsBtn');
  if(buyMore) buyMore.hidden = true;

  if(state.isLevelingUp){
    if(next) next.hidden = true;
    if(previous) previous.hidden = true;
    if(stepPrev) stepPrev.hidden = true;
    if(stepNext){
      stepNext.hidden = false;
      const reviewBuild=golpePessoalReview?.row?.previewGolpePessoalBuild||golpePessoalReview?.row?.golpePessoalBuild;
      const reviewValid=Boolean(golpePessoalReview&&typeof validateProgressionGolpePessoal==='function'&&validateProgressionGolpePessoal(reviewBuild,golpePessoalReview.ownerIndex,active));
      const canStep = golpePessoalReview ? reviewValid : readyToConfirm || hasConfirmedPower;
      stepNext.disabled = !canStep;
      stepNext.innerHTML = golpePessoalReview ? 'Confirmar Golpe Pessoal →' : (isMulticlassLevel1 ? 'Confirmar nível →' : (distIconMini + 'Confirmar poder →'));
    }
  } else if(state.isTrainingPowerProgression){
    if(next) next.hidden = true;
    if(stepPrev){
      stepPrev.hidden = powerLevelIndices.length <= 1;
      stepPrev.disabled = curPos <= 0;
    }
    if(stepNext){
      stepNext.hidden = false;
      const canStep = readyToConfirm || hasConfirmedPower;
      stepNext.disabled = !canStep;
      stepNext.innerHTML = distIconMini + 'Confirmar treino de poder →';
    }
  } else {
    if(powerLevelIndices.length <= 1){
      if(stepPrev) stepPrev.hidden = true;
      if(stepNext) stepNext.hidden = true;
    } else {
      if(stepPrev){
        stepPrev.hidden = false;
        stepPrev.disabled = curPos <= 0;
      }
      if(stepNext){
        const isLastAndConfirmed = isLastLevel && (hasConfirmedPower || !row?.previewPowerId);
        stepNext.hidden = isLastAndConfirmed;
        const canStep = readyToConfirm || (hasConfirmedPower && curPos < powerLevelIndices.length - 1);
        stepNext.disabled = !canStep;
        if(readyToConfirm && row?.previewPowerId){
          stepNext.innerHTML = distIconMini + 'Confirmar poder →';
        } else if(isMulticlassLevel1){
          stepNext.textContent = curPos < powerLevelIndices.length - 1 ? 'Próxima →' : 'Confirmar nível →';
        } else {
          stepNext.textContent = 'Próxima →';
        }
      }
    }
    if(next && state.step === 10){
      next.textContent = 'Finalizar ficha';
      next.disabled = !canFinishNow;
      next.classList.toggle('is-incomplete', !canFinishNow);
      next.hidden = Boolean(readyToConfirm && row?.previewPowerId && stepNext && !stepNext.hidden);
    }
  }
  const cancelBtn=document.getElementById('cancelLevelUpButton');
  if(cancelBtn){
    cancelBtn.hidden=!state.isLevelingUp;
    if(state.isPlanningMode){
      cancelBtn.textContent='Cancelar planejamento';
    }else{
      cancelBtn.textContent='Cancelar subida de nível';
    }
  }
  const cancelEditBtn=document.getElementById('cancelEditCharacterButton');
  if(cancelEditBtn)cancelEditBtn.hidden=!Boolean(state.isEditingFinishedSheet || state.editingCharacter);
  if(review)review.hidden=state.step!==10||missing.length>0||Boolean(row?.previewPowerId);
}
function syncSamuraiKatanaToBackpack(){
  const saved=arsenalState();
  if(!saved||!saved.storage)return;
  let profiles;
  try{profiles=JSON.parse(saved.storage[ARSENAL_PROFILES_KEY]||'{}')}catch{profiles={}}
  const profile=profiles.profiles?.find(item=>item.id==='ficha-ativa')||profiles.profiles?.find(item=>item.id===profiles.activeId);
  if(!profile||!Array.isArray(profile.backpack))return;

  const katanaEntry=profile.backpack.find(entry=>
    entry.acquisition?.grantId==='class-choice:samurai-katana-ancestral'||
    entry.acquisition?.grantId==='samurai-katana-ancestral'||
    (entry.itemId==='katana'&&(
      /Katana Ancestral/i.test(entry.options?.customName||'')||
      /Katana Ancestral/i.test(entry.displayName||'')
    ))
  );
  if(!katanaEntry)return;

  const samuraiLevel=(state.progression||[]).filter(row=>row.classId==='samurai').length;
  state.samuraiKatana=state.samuraiKatana||{};

  if(!state.samuraiKatana[1]&&katanaEntry.improvements&&katanaEntry.improvements.length>0){
    const first=katanaEntry.improvements[0];
    state.samuraiKatana[1]=first.id==='material_especial'?('material_especial:'+first.materialId):first.id;
  }

  const impIds=[];
  if(state.samuraiKatana[1])impIds.push(state.samuraiKatana[1]);
  if(samuraiLevel>=4&&state.samuraiKatana[4])impIds.push(state.samuraiKatana[4]);
  if(samuraiLevel>=6&&state.samuraiKatana[6])impIds.push(state.samuraiKatana[6]);
  if(samuraiLevel>=8&&state.samuraiKatana[8])impIds.push(state.samuraiKatana[8]);

  const encIds=[];
  if(samuraiLevel>=10&&state.samuraiKatana[10])encIds.push(state.samuraiKatana[10]);
  if(samuraiLevel>=12&&state.samuraiKatana[12])encIds.push(state.samuraiKatana[12]);
  if(samuraiLevel>=14&&state.samuraiKatana[14])encIds.push(state.samuraiKatana[14]);

  const improvements=impIds.map(id=>{
    if(String(id).startsWith('material_especial:'))return {id:'material_especial',materialId:id.replace('material_especial:','')};
    return {id};
  });

  const isEspiritual=samuraiLevel>=10;
  katanaEntry.options=katanaEntry.options||{};
  katanaEntry.options.customName=isEspiritual?'Katana Ancestral Espiritual':'Katana Ancestral';
  katanaEntry.improvements=improvements;
  katanaEntry.enchantments=encIds;

  const impCatalog=DATA.samuraiKatanaCatalog?.improvements||[];
  const encCatalog=DATA.samuraiKatanaCatalog?.enchantments||[];
  const impNames=improvements.map(imp=>{
    if(imp.id==='material_especial'){
      const mat=impCatalog.find(m=>m.id==='material_especial:'+imp.materialId);
      return mat?mat.nome.replace('Material: ',''):imp.materialId;
    }
    const found=impCatalog.find(m=>m.id===imp.id);
    return found?found.nome:imp.id;
  });
  const encNames=encIds.map(eid=>{
    const found=encCatalog.find(e=>e.id===eid);
    return found?found.nome:eid;
  });
  const suffixes=[...impNames,...encNames].filter(Boolean);
  katanaEntry.displayName=katanaEntry.options.customName+(suffixes.length?' '+suffixes.map(s=>s.toLowerCase()).join(' '):'');

  saved.storage[ARSENAL_PROFILES_KEY]=JSON.stringify(profiles);
  persistNow();
}

function renderProgressionSpecialGrants(row,index,level){
  if(row.classId==='samurai'){
    const catalog=DATA.samuraiKatanaCatalog||{improvements:[],enchantments:[]};
    state.samuraiKatana=state.samuraiKatana||{};
    if([4,6,8].includes(level)){
      const usedOther=new Set([1,4,6,8].filter(l=>l!==level).map(l=>state.samuraiKatana[l]).filter(Boolean));
      const hasMaterial=[...usedOther].some(id=>String(id).startsWith('material_especial:'));
      const available=catalog.improvements.filter(item=>{
        if(usedOther.has(item.id))return false;
        if(String(item.id).startsWith('material_especial:')&&hasMaterial)return false;
        return true;
      });
      const current=state.samuraiKatana[level]||'';
      const options=['<option value="">Selecione a melhoria...</option>',...available.map(item=>'<option value="'+esc(item.id)+'" '+(current===item.id?'selected':'')+'>'+esc(item.nome)+'</option>')].join('');
      return '<div class="progression-special-grant-box '+(current?'is-complete':'is-pending')+'"><label class="field" style="margin:0"><span style="font-weight:700;color:var(--gold2,#f5d78e)">Arma Ancestral · Melhoria do Nível '+level+' de Samurai</span><select class="select" data-action="samurai-katana-upgrade" data-level="'+level+'" data-index="'+index+'">'+options+'</select></label></div>';
    }
    if([10,12,14].includes(level)){
      const usedOther=new Set([10,12,14].filter(l=>l!==level).map(l=>state.samuraiKatana[l]).filter(Boolean));
      const available=catalog.enchantments.filter(item=>!usedOther.has(item.id));
      const current=state.samuraiKatana[level]||'';
      const options=['<option value="">Selecione o encanto mágico...</option>',...available.map(item=>'<option value="'+esc(item.id)+'" '+(current===item.id?'selected':'')+'>'+esc(item.nome)+'</option>')].join('');
      return '<div class="progression-special-grant-box '+(current?'is-complete':'is-pending')+'"><label class="field" style="margin:0"><span style="font-weight:700;color:var(--gold2,#f5d78e)">Katana Ancestral Espiritual · Encanto Mágico do Nível '+level+' de Samurai</span><select class="select" data-action="samurai-katana-enchantment" data-level="'+level+'" data-index="'+index+'">'+options+'</select></label></div>';
    }
  }
  return '';
}

function renderProgressionPhase(){
  ensureProgression();
  const activeIndex=progressionActivePowerIndex(),golpePessoalReview=progressionGolpePessoalReview(activeIndex),rows=state.progression.map((row,index)=>{
    if(index!==activeIndex)return '';
    const cls=classById(row.classId),level=classLevelAt(index,row.classId),abilities=(cls?.habilidades||[]).filter(ability=>Number(ability.nivel)===level),selected=progressionPowerById(row.powerId),isCosmoSlot=index===0&&typeof hasCosmopolita==='function'&&hasCosmopolita(),hasSlot=Boolean(cls && powerSlotAt(cls,level))||isCosmoSlot,active=index===activeIndex;
    const isMulticlassLevel1 = index > 0 && level === 1 && !hasSlot;
    const specialSummary=[];
    if(row.classId==='samurai'){
      const catalog=DATA.samuraiKatanaCatalog||{improvements:[],enchantments:[]};
      if([4,6,8].includes(level)&&state.samuraiKatana?.[level]){
        const found=catalog.improvements.find(item=>item.id===state.samuraiKatana[level]);
        if(found)specialSummary.push('Katana: +'+found.nome.replace('Material: ',''));
      }
      if([10,12,14].includes(level)&&state.samuraiKatana?.[level]){
        const found=catalog.enchantments.find(item=>item.id===state.samuraiKatana[level]);
        if(found)specialSummary.push('Katana Espiritual: +'+found.nome);
      }
    }
    if(row.classId==='inventor'&&[2,5,8,11].includes(level)){
      const granted=Boolean(arsenalState().grants?.['class-choice:class-inventor-fabricar-item-superior']);
      if(granted)specialSummary.push('Item Superior (Nv. ' + level + '): Concedido');
    }
    const summary=[...(isCosmoSlot?['Origem Regional: Cosmopolita']:[]),...abilities.filter(ability=>!(level===1&&slug(ability.nome)==='magias')).map(ability=>ability.nome),selected?.nome,...specialSummary].filter(Boolean);
    const specialGrantHtml=renderProgressionSpecialGrants(row,index,level);
    const multiclassBoxHtml = isMulticlassLevel1
      ? '<div class="multiclass-first-level-box" style="margin-top:12px;padding:12px 14px;border:1px solid var(--line);border-radius:8px;background:var(--panel);">' +
          '<div style="font-weight:700;color:var(--gold2);font-size:0.85rem;margin-bottom:6px;">1º Nível em ' + esc(cls?.nome || '') + ' (Multiclasse)</div>' +
          '<p style="color:var(--muted);font-size:0.75rem;margin:0 0 10px 0;line-height:1.4;">Ao adquirir o primeiro nível em uma nova classe, você não escolhe um poder de classe, mas recebe automaticamente todas as seguintes habilidades iniciais da classe:</p>' +
          '<div class="ability-list" style="display:flex;flex-direction:column;gap:8px;">' +
            abilities.map(ability => abilityHtml(ability)).join('') +
          '</div>' +
        '</div>'
      : '';
    const sortedClasses = (DATA.classes || []).slice().sort((a,b)=>a.nome.localeCompare(b.nome, 'pt-BR'));
    const classLabelText = isCosmoSlot ? 'Classe · nível 1 nela (Origem Cosmopolita ativa)' : ('Classe · nível '+level+' nela');
    const classFieldHtml = '<label class="field" style="margin:0;flex:1;min-width:200px;"><span>'+classLabelText+'</span><select class="select" data-action="progress-class" data-index="'+index+'" '+(index===0?'disabled':'')+'>'+sortedClasses.map(option=>'<option value="'+option.id+'" '+(option.id===row.classId?'selected':'')+'>'+esc(option.nome)+'</option>').join('')+'</select></label>';
    const classAndSearchRow = '<div class="progression-class-and-search" style="display:flex;gap:12px;align-items:flex-end;flex-wrap:wrap;margin-bottom:8px;">' + classFieldHtml + '</div>';
    const progressionContent=active&&golpePessoalReview
      ? renderGolpePessoalReviewScreen(golpePessoalReview.row,golpePessoalReview.ownerIndex,index)
      : active&&hasSlot ? renderClassPowerBrowser(row,index,cls) : '';
    return '<section class="level-row progression-level-row '+(active?'active':'collapsed')+'" data-progression-level="'+index+'"><div class="level-badge">Nv. '+(index+1)+'</div><div>'+classAndSearchRow+'<div class="progression-level-summary">'+summary.map(name=>'<strong>'+esc(name)+'</strong>').join('')+'</div>'+(!isMulticlassLevel1 && abilities.length?'<details class="progression-ability-details"><summary>Detalhes das habilidades deste nível</summary><div class="ability-list">'+abilities.map(ability=>abilityHtml(ability)).join('')+'</div></details>':'')+multiclassBoxHtml+specialGrantHtml+progressionContent+'</div></section>';
  }).join('');
  const powerLevelIndices=progressionLevelIndices();
  const prevPowerIndex=[...powerLevelIndices].reverse().find(i=>i<activeIndex);
  const nextPowerIndex=powerLevelIndices.find(i=>i>activeIndex);
  const displayLevel=Math.max(1,activeIndex+1);
  const cancelActionHtml = state.isTrainingPowerProgression
    ? '<button type="button" class="button danger small" data-action="cancel-training-power">Cancelar treino de poder</button>'
    : '';
  const titleText = state.isTrainingPowerProgression
    ? 'Treino de Poder (Nível ' + displayLevel + ')'
    : 'Visualizando Nível ' + displayLevel + ' de ' + state.identity.plannedLevel;
  const levelNavigationHtml = state.isLevelingUp || state.isEditingFinishedSheet || state.editingCharacter
    ? '<div class="progression-level-navigation progression-add-action">'
      + (prevPowerIndex !== undefined ? '<button type="button" class="button small" data-action="progression-navigate-level" data-index="' + activeIndex + '" data-target-index="' + prevPowerIndex + '"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M9 1 3 6l6 5z"></path></svg><span>Nível ' + (prevPowerIndex + 1) + '</span></button>' : '<span></span>')
      + '<span class="progression-level-title">' + titleText + '</span>'
      + (nextPowerIndex !== undefined ? '<button type="button" class="button small" data-action="progression-navigate-level" data-index="' + activeIndex + '" data-target-index="' + nextPowerIndex + '"><span>Nível ' + (nextPowerIndex + 1) + '</span><svg viewBox="0 0 12 12" aria-hidden="true"><path d="m3 1 6 5-6 5z"></path></svg></button>' : cancelActionHtml)
      + '</div>'
    : '<div class="inline-actions progression-add-action"><span class="progression-level-title">' + titleText + '</span>' + cancelActionHtml + '</div>';
  const levelIndicator=levelNavigationHtml;
  return panel('Progressão de níveis',levelIndicator+'<div class="progression">'+rows+'</div>','Multiclasse usa os PV de nível subsequente e não concede novas perícias ou proficiências.');
}
const renderProgressionPhaseExpanded=renderProgressionPhase;
renderProgressionPhase=function(){
  const html=renderProgressionPhaseExpanded(),index=Number(state.progressionCollapsedIndex);if(index<0)return html;
  const holder=document.createElement('div');holder.innerHTML=html;if(typeof holder.querySelector!=='function')return html;const section=holder.querySelector('[data-progression-level="'+index+'"]');if(!section)return html;
  section.classList.remove('active');section.classList.add('collapsed','manually-collapsed');section.querySelectorAll('.progression-source-filters,.power-filterbar:not(.progression-source-filters),.class-power-browser').forEach(element=>element.remove());const button=section.querySelector('[data-action="progression-open-level"]');if(button)button.textContent='▸ Ver ou alterar escolhas';return holder.innerHTML
};
function isSpellGrantingFeature(feature){
  if(!feature) return false;
  const leaf = (feature.nome || '').split('/').pop().trim();
  const k = slug(feature.id || leaf);
  const nameK = slug(leaf);
  if(k.startsWith('ditame_') || k.startsWith('mistico_ditame_') || nameK.startsWith('ditame_')) return true;
  if(['teurgista_mistico', 'aumentar_repertorio', 'bardo_aumentar_repertorio', 'conhecimento_magico', 'arcanista_conhecimento_magico', 'ditame_absoluto', 'alquimista_iniciado', 'inventor_alquimista_iniciado'].includes(k) ||
     ['teurgista_mistico', 'aumentar_repertorio', 'bardo_aumentar_repertorio', 'conhecimento_magico', 'arcanista_conhecimento_magico', 'ditame_absoluto', 'alquimista_iniciado', 'inventor_alquimista_iniciado'].includes(nameK)) return true;
  return false;
}
function isSpellFieldFeature(feature){
  if(!feature) return false;
  if(isSpellGrantingFeature(feature)) return true;
  const leaf = (feature.nome || '').split('/').pop().trim();
  const k = slug(feature.id || leaf);
  const nameK = slug(leaf);
  const spellKeys = [
    'presente_de_wynlla',
    'sentidos_misticos',
    'eiradaan_sentidos_misticos',
    'tatuagem_mistica',
    'qareen_tatuagem_mistica',
    'amiga_das_plantas',
    'dahllan_amiga_das_plantas',
    'cancao_dos_mares',
    'sereia_tritao_cancao_dos_mares',
    'instrumentista_magico',
    'satiro_instrumentista_magico',
    'magia_das_fadas',
    'silfide_magia_das_fadas',
    'luz_sagrada',
    'suraggel_luz_sagrada',
    'sombras_profanas',
    'suraggel_sombras_profanas',
    'duende_presentes',
    'presentes_de_magia_e_caos',
    'presentes_de_magia_e_de_caos'
  ];
  return spellKeys.includes(k) || spellKeys.includes(nameK);
}
function isVisionFeature(feature){
  if(!feature) return false;
  const s = slug(feature.id || feature.nome || '');
  if(['visao_no_escuro', 'visao_na_penumbra', 'essencia_feerica', 'eiradaan_essencia_feerica', 'olfato_apurado'].includes(s)) return true;
  const desc = feature.descricao || '';
  return /\bvisão na penumbra\b|\bvisão no escuro\b/i.test(desc) && /fada|feerica|elfo|silfide|anão|anao|qareen/i.test(feature.nome + ' ' + desc);
}
document.addEventListener('change', event => {
  const select = (event.target as HTMLElement)?.closest?.('[data-action="progress-class"]') as HTMLSelectElement | null;
  if (!select) return;
  const index = Number(select.dataset.index);
  if (isNaN(index) || index <= 0 || !state.progression[index]) return;
  const newClassId = select.value;
  if (state.progression[index].classId === newClassId) return;
  state.progression[index].classId = newClassId;
  state.progression[index].powerId = '';
  state.progression[index].powerChoice = '';
  state.progression[index].previewPowerId = '';
  state.progression[index].previewPowerChoice = '';
  persistNow();
  renderStage();
}, true);
