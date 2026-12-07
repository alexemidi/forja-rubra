/**
 * Componente de Interface de Usuário para Autenticação e Sincronização em Nuvem.
 * A identidade do usuário, login, logout imediato e sincronização foram
 * centralizados exclusivamente dentro do Menu Lateral Gaveta (Drawer),
 * deixando o cabeçalho superior limpo e sem poluição visual.
 */
(() => {
  'use strict';

  function esc(s) {
    return String(s || '').replace(/[&<>"']/g, c => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[c]));
  }

  function abrirModalConfiguracaoSupabase() {
    let modal = document.getElementById('forjaSupabaseSetupModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'forjaSupabaseSetupModal';
      modal.className = 'auth-setup-backdrop';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      modal.setAttribute('aria-labelledby', 'forjaSupabaseSetupTitle');
      document.body.appendChild(modal);
    }

    const cfg = window.SupabaseConfig ? window.SupabaseConfig.obterConfiguracao() : { supabaseUrl: '', supabaseAnonKey: '' };

    modal.innerHTML = `
      <form class="auth-setup-modal">
        <h2 id="forjaSupabaseSetupTitle">Conectar conta e fichas</h2>
        <p>
          Para habilitar o login com Google e o salvamento em nuvem, insira a URL (ou apenas o ID do projeto) e a chave pública do Supabase.
        </p>
        <div class="auth-setup-fields">
          <label>
            URL do projeto
            <input type="text" id="supabaseSetupUrl" value="${esc(cfg.supabaseUrl)}" placeholder="https://seu-projeto.supabase.co" autocomplete="url" required />
          </label>
          <label>
            Chave pública (publishable ou anon)
            <input type="password" id="supabaseSetupKey" value="${esc(cfg.supabaseAnonKey)}" placeholder="sb_publishable_... ou eyJh..." autocomplete="off" required />
          </label>
        </div>
        <div class="auth-setup-actions">
          <button class="button" type="button" id="btnFecharSetupSupabase">Cancelar</button>
          <button class="button button-accent" type="submit">Salvar e conectar</button>
        </div>
      </form>
    `;
    modal.hidden = false;

    document.getElementById('btnFecharSetupSupabase')?.addEventListener('click', () => {
      modal.hidden = true;
    });

    modal.querySelector('form')?.addEventListener('submit', event => {
      event.preventDefault();
      const url = document.getElementById('supabaseSetupUrl')?.value.trim();
      const key = document.getElementById('supabaseSetupKey')?.value.trim();
      if (url && key) {
        const urlNormalizada = window.SupabaseConfig?.normalizarUrlSupabase(url) || '';
        if (!urlNormalizada) {
          if (typeof window.toast === 'function') window.toast('URL do projeto inválida.', 'error');
          document.getElementById('supabaseSetupUrl')?.focus();
          return;
        }
        try {
          localStorage.setItem('forja-supabase-url', urlNormalizada);
          localStorage.setItem('forja-supabase-anon-key', key);
          modal.hidden = true;
          if (typeof window.toast === 'function') window.toast('Configurações de nuvem salvas!');
          window.location.reload();
        } catch (error) {
          console.error('[Forja Auth] Não foi possível salvar a configuração:', error);
          if (typeof window.toast === 'function') window.toast('Não foi possível salvar no navegador.', 'error');
        }
      } else {
        if (typeof window.toast === 'function') window.toast('Preencha a URL e a chave pública.', 'error');
      }
    });
  }

  function inicializarUIAutenticacao() {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;

    // Remover qualquer container de auth residual do cabeçalho superior
    const legacyContainer = document.getElementById('forjaAuthContainer');
    if (legacyContainer) {
      legacyContainer.remove();
    }
  }

  window.ForjaAuthUI = Object.freeze({
    abrirModalConfiguracaoSupabase
  });

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', inicializarUIAutenticacao);
    } else {
      inicializarUIAutenticacao();
    }
  }
  if (typeof window !== 'undefined') {
    window.addEventListener('forja-ready', inicializarUIAutenticacao);
  }
})();
