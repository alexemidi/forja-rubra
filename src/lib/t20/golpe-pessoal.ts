/**
 * Regras puras e cálculo de Golpe Pessoal — Guerreiro (Tormenta 20).
 */

export interface GolpePessoalEffectInput {
  effectName: string;
  repeats?: number;
  choices?: string[];
  costOverride?: number;
}

export interface GolpePessoalCatalogEffect {
  name: string;
  cost: number;
  variableCost?: boolean;
  maxRepeats?: number;
  canRepeat?: boolean;
  requiresChoice?: boolean | string;
  category?: string;
  [key: string]: unknown;
}

export interface GolpePessoalBuildInput {
  weapon?: string;
  weaponEntryIds?: string[];
  effects?: GolpePessoalEffectInput[];
  totalCost?: number;
  [key: string]: unknown;
}

export interface GolpePessoalWeaponAttackInput {
  name: string;
  attackBonus: string;
  damage: string;
  critical: string;
  damageType: string;
  range: string;
}

export interface GolpePessoalValidationResult {
  isValid: boolean;
  errors: string[];
}

export interface GolpePessoalAttackDisplay {
  name: string;
  attackBonus: string;
  damage: string;
  critical: string;
  damageType: string;
  range: string;
  effectsText: string;
}

export function resolveEffectKey(
  effectName: string,
  effectsMap: Record<string, GolpePessoalCatalogEffect>,
  legacyKeys?: Record<string, string>
): string | undefined {
  if (effectsMap && effectsMap[effectName]) return effectName;
  if (
    legacyKeys &&
    legacyKeys[effectName] &&
    effectsMap?.[legacyKeys[effectName]]
  ) {
    return legacyKeys[effectName];
  }
  const normalized = String(effectName || '').toUpperCase();
  if (effectsMap && effectsMap[normalized]) return normalized;
  return undefined;
}

/**
 * Calcula o custo total em PM de um Golpe Pessoal.
 */
export function calculateGolpePessoalCost(
  effects: readonly GolpePessoalEffectInput[],
  effectsMap: Record<string, GolpePessoalCatalogEffect>,
  legacyKeys?: Record<string, string>,
  getSpellCost?: (spellName?: string) => number
): number {
  if (!Array.isArray(effects)) return 0;
  return effects.reduce((total, effectData) => {
    const key = resolveEffectKey(
      effectData.effectName,
      effectsMap,
      legacyKeys
    );
    if (!key) return total;
    const effect = effectsMap[key];
    const repeats = Number(effectData.repeats) || 1;

    if (effect.variableCost && effect.name === 'Conjurador') {
      const spellName = effectData.choices && effectData.choices[0];
      const spellCost = Number.isFinite(Number(effectData.costOverride))
        ? Number(effectData.costOverride)
        : typeof getSpellCost === 'function'
          ? Number(getSpellCost(spellName)) || 0
          : 0;
      return total + (spellCost + 1) * repeats;
    }

    return total + Number(effect.cost || 0) * repeats;
  }, 0);
}

/**
 * Valida um Golpe Pessoal conforme as regras de Tormenta 20.
 */
export function validateGolpePessoalBuild(
  build: GolpePessoalBuildInput | null | undefined,
  effectsMap: Record<string, GolpePessoalCatalogEffect>,
  legacyKeys?: Record<string, string>,
  maxCostAllowed?: number
): GolpePessoalValidationResult {
  const errors: string[] = [];
  if (!build || typeof build !== 'object') {
    return { isValid: false, errors: ['Dados do Golpe Pessoal invalidos'] };
  }

  const weaponEntryIds = Array.isArray(build.weaponEntryIds)
    ? build.weaponEntryIds.filter(id => typeof id === 'string' && id.trim())
    : [];
  if ((!build.weapon || String(build.weapon).trim() === '') && weaponEntryIds.length === 0) {
    errors.push('Arma deve ser especificada');
  }

  const effects = Array.isArray(build.effects) ? build.effects : [];
  if (effects.length === 0) {
    errors.push('Pelo menos um efeito deve ser selecionado');
  }

  let totalPositive = 0;
  effects.forEach((eff) => {
    const key = resolveEffectKey(eff.effectName, effectsMap, legacyKeys);
    if (!key) {
      errors.push(`Efeito invalido: ${eff.effectName}`);
      return;
    }
    const def = effectsMap[key];
    const repeats = Number(eff.repeats) || 1;
    if (!Number.isInteger(repeats) || repeats < 1) {
      errors.push(`${def.name} deve ter uma quantidade inteira positiva`);
      return;
    }

    if (def.category !== 'drawback') {
      totalPositive += repeats;
    }

    if (def.maxRepeats && repeats > def.maxRepeats) {
      errors.push(
        `${def.name} pode ser selecionado no maximo ${def.maxRepeats} vezes`
      );
    }

    if (!def.canRepeat && repeats > 1) {
      errors.push(`${def.name} nao pode ser repetido`);
    }

    if (
      def.requiresChoice &&
      (!eff.choices || eff.choices.length === 0 || eff.choices.some(choice => !String(choice).trim()))
    ) {
      errors.push(`${def.name} requer uma escolha obrigatoria`);
    }
    if (def.name === 'Elemental' && eff.choices?.length !== repeats) {
      errors.push(`Elemental requer uma escolha de tipo para cada repetição`);
    }
    if (def.name === 'Conjurador' && (!Number.isInteger(eff.costOverride) || Number(eff.costOverride) < 0)) {
      errors.push('Conjurador requer o custo válido da magia em PM');
    }
  });

  if (effects.length > 0 && totalPositive === 0) {
    errors.push('Pelo menos um efeito positivo deve ser selecionado');
  }

  const cost = calculateGolpePessoalCost(
    effects,
    effectsMap,
    legacyKeys
  );
  if (
    build.totalCost !== undefined &&
    Number(build.totalCost) !== cost
  ) {
    errors.push('O custo informado não corresponde aos efeitos selecionados');
  }
  if (cost < 1) {
    errors.push('Golpe Pessoal deve custar pelo menos 1 PM');
  }

  if (typeof maxCostAllowed === 'number' && cost > maxCostAllowed) {
    errors.push(
      `Custo em PM (${cost}) excede o limite permitido (${maxCostAllowed} PM)`
    );
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Gera texto descritivo padronizado do Golpe Pessoal.
 */
export function formatGolpePessoalDescription(
  build: GolpePessoalBuildInput | null | undefined,
  effectsMap: Record<string, GolpePessoalCatalogEffect>,
  legacyKeys?: Record<string, string>
): string {
  if (!build) return '';
  const weapon = build.weapon || 'Arma';
  const effects = Array.isArray(build.effects) ? build.effects : [];
  const parts = effects.map((eff) => {
    const key = resolveEffectKey(eff.effectName, effectsMap, legacyKeys);
    const name =
      key && effectsMap[key] ? effectsMap[key].name : eff.effectName;
    const repeats = Number(eff.repeats) || 1;
    let desc = name;
    if (repeats > 1) {
      desc += ` (${repeats}x)`;
    }
    if (eff.choices && eff.choices.length > 0) {
      desc += ` (${eff.choices.join(', ')})`;
    }
    return desc;
  });

  const cost = build.totalCost !== undefined ? build.totalCost : 0;
  return `Golpe Pessoal (${weapon}) - ${parts.join(', ')} [${cost} PM]`;
}

export function formatGolpePessoalAttack(
  build: GolpePessoalBuildInput | null | undefined,
  effectsMap: Record<string, GolpePessoalCatalogEffect>,
  legacyKeys?: Record<string, string>
): GolpePessoalAttackDisplay | null {
  if (!build?.weapon) return null;
  const effects = Array.isArray(build.effects) ? build.effects : [];
  let damage = String(build.damage || '1d6');
  const extraDamage = String(build.damageBonus || '').trim();
  if (extraDamage) damage += extraDamage.startsWith('+') || extraDamage.startsWith('-') ? extraDamage : '+' + extraDamage;
  const damageDie = damage.match(/d(\d+)/i)?.[1];
  for (const effect of effects) {
    const key = resolveEffectKey(effect.effectName, effectsMap, legacyKeys);
    const repeats = Math.max(1, Number(effect.repeats) || 1);
    if (key === 'BRUTAL' && damageDie) damage += '+1d' + damageDie;
    if (key === 'ELEMENTAL') damage += '+' + (2 * repeats) + 'd6 ' + (effect.choices || []).join('/');
    if (key === 'CARREGADO') damage += '+2d8 (carregado)';
    if (key === 'SEQUENCIAL') damage += '+1d6 (sequencial)';
  }
  const effectsText = effects.map(effect => {
    const key = resolveEffectKey(effect.effectName, effectsMap, legacyKeys);
    const name = key ? effectsMap[key]?.name : effect.effectName;
    const repeats = Number(effect.repeats) || 1;
    const repeatLabel = repeats > 1 ? ` (${repeats}x)` : '';
    const choiceLabel = effect.choices?.length ? ` (${effect.choices.join(', ')})` : '';
    const definition = key ? effectsMap[key]?.description : '';
    return `${name || effect.effectName}${repeatLabel}${choiceLabel}${definition ? ': ' + definition : ''}`;
  }).join('; ');
  const cost = Number.isFinite(Number(build.totalCost))
    ? Number(build.totalCost)
    : calculateGolpePessoalCost(effects, effectsMap, legacyKeys);
  const elementalTypes = effects
    .filter(effect => resolveEffectKey(effect.effectName, effectsMap, legacyKeys) === 'ELEMENTAL')
    .flatMap(effect => effect.choices || []);
  const damageType = [String(build.damageType || ''), ...elementalTypes].filter(Boolean).join(' · ');
  return {
    name: `Golpe Pessoal · ${build.weapon}`,
    attackBonus: String(build.attackBonus || '+0'),
    damage,
    critical: String(build.critical || '20/x2'),
    damageType: damageType || '—',
    range: String(build.range || 'Corpo a corpo'),
    effectsText: [effectsText, `Custo: ${cost} PM`].filter(Boolean).join(' · '),
  };
}

export function formatGolpePessoalWeaponAttack(
  build: GolpePessoalBuildInput | null | undefined,
  weapon: GolpePessoalWeaponAttackInput,
  effectsMap: Record<string, GolpePessoalCatalogEffect>,
  legacyKeys?: Record<string, string>
): GolpePessoalAttackDisplay | null {
  if (!build || !weapon?.name) return null;
  const effects = Array.isArray(build.effects) ? build.effects : [];
  const brutalCount = effects.reduce((total, effect) => (
    resolveEffectKey(effect.effectName, effectsMap, legacyKeys) === 'BRUTAL'
      ? total + Math.max(1, Number(effect.repeats) || 1)
      : total
  ), 0);
  const elemental = effects.filter(effect => resolveEffectKey(effect.effectName, effectsMap, legacyKeys) === 'ELEMENTAL');
  const damage = String(weapon.damage || '—').replace(/^(\d+)d(\d+)/i, (_match, count: string, die: string) => (
    `${Number(count) + brutalCount}d${die}`
  ));
  let finalDamage = damage;
  for (const effect of effects) {
    const key = resolveEffectKey(effect.effectName, effectsMap, legacyKeys);
    const repeats = Math.max(1, Number(effect.repeats) || 1);
    if (key === 'ELEMENTAL') finalDamage += `+${2 * repeats}d6 ${effect.choices?.join('/') || ''}`.trimEnd();
    if (key === 'CARREGADO') finalDamage += '+2d8 (carregado)';
    if (key === 'SEQUENCIAL') finalDamage += '+1d6 (sequencial)';
  }

  const criticalMatch = String(weapon.critical || '').trim().match(/^(?:(\d{1,2})(?:\s*\/\s*x?(\d+)x?)?|x?(\d+)x?)$/i);
  let margin = 20;
  let multiplier = 2;
  if (criticalMatch?.[1]) {
    margin = Number(criticalMatch[1]) || 20;
    multiplier = Number(criticalMatch[2]) || 2;
  } else if (criticalMatch?.[3]) {
    multiplier = Number(criticalMatch[3]) || 2;
  }
  const letalCount = effects.reduce((total, effect) => (
    resolveEffectKey(effect.effectName, effectsMap, legacyKeys) === 'LETAL'
      ? total + Math.max(1, Number(effect.repeats) || 1)
      : total
  ), 0);
  if (letalCount > 0) margin = Math.max(2, margin - (letalCount > 1 ? 5 : 2));
  if (effects.some(effect => resolveEffectKey(effect.effectName, effectsMap, legacyKeys) === 'DESTRUIDOR')) multiplier++;
  const critical = margin >= 20
    ? multiplier + 'x'
    : multiplier <= 2
      ? String(margin)
      : margin + '/' + multiplier + 'x';

  const effectsText = effects.map(effect => {
    const key = resolveEffectKey(effect.effectName, effectsMap, legacyKeys);
    const name = key ? effectsMap[key]?.name : effect.effectName;
    const repeats = Number(effect.repeats) || 1;
    const repeatLabel = repeats > 1 ? ` (${repeats}x)` : '';
    const choiceLabel = effect.choices?.length ? ` (${effect.choices.join(', ')})` : '';
    const definition = key ? effectsMap[key]?.description : '';
    return `${name || effect.effectName}${repeatLabel}${choiceLabel}${definition ? ': ' + definition : ''}`;
  }).join('; ');
  const cost = Number.isFinite(Number(build.totalCost))
    ? Number(build.totalCost)
    : calculateGolpePessoalCost(effects, effectsMap, legacyKeys);
  const elementalTypes = elemental.flatMap(effect => effect.choices || []);
  const damageType = [String(weapon.damageType || ''), ...elementalTypes].filter(Boolean).join(' · ');
  return {
    name: `Golpe Pessoal · ${weapon.name}`,
    attackBonus: String(weapon.attackBonus || '+0'),
    damage: finalDamage,
    critical,
    damageType: damageType || '—',
    range: String(weapon.range || '—'),
    effectsText: [effectsText, `Custo: ${cost} PM`].filter(Boolean).join(' · '),
  };
}

export const ModuloGolpePessoal = Object.freeze({
  resolveEffectKey,
  calculateGolpePessoalCost,
  validateGolpePessoalBuild,
  formatGolpePessoalDescription,
  formatGolpePessoalAttack,
  formatGolpePessoalWeaponAttack,
});

export default ModuloGolpePessoal;
