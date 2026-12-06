(() => {
  if (window.top !== window.self || document.getElementById('forjaVoltarTopo')) return;
  const botao = document.createElement('button');
  botao.id = 'forjaVoltarTopo';
  botao.type = 'button';
  botao.className = 'forja-voltar-topo';
  botao.setAttribute('aria-label', 'Voltar ao topo');
  botao.innerHTML = '<svg class="forja-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="19" x2="12" y2="5"></line><polyline points="5 12 12 5 19 12"></polyline></svg>';
  botao.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  let pendente = false;
  const atualizar = () => {
    pendente = false;
    botao.classList.toggle('is-visible', window.scrollY > window.innerHeight);
  };
  window.addEventListener('scroll', () => {
    if (!pendente) { pendente = true; requestAnimationFrame(atualizar); }
  }, { passive: true });
  const montar = () => document.body.appendChild(botao);
  if (document.body) montar(); else document.addEventListener('DOMContentLoaded', montar, { once: true });
})();
