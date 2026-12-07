/**
 * Configuração e inicialização do cliente Supabase para a Forja T20.
 * Suporta injeção de ambiente para testes e execução no navegador.
 */
(() => {
  'use strict';

  // Configurações padrão (podem ser substituídas via window.__FORJA_ENV__ ou localStorage)
  const DEFAULT_CONFIG = {
    // URL do projeto Supabase (ex: https://xyzcompany.supabase.co)
    supabaseUrl: (typeof window !== 'undefined' && window.__FORJA_ENV__?.SUPABASE_URL) || '',
    // Chave anônima pública (anon key) segura para uso no cliente
    supabaseAnonKey: (typeof window !== 'undefined' && window.__FORJA_ENV__?.SUPABASE_ANON_KEY) || ''
  };

  function normalizarUrlSupabase(valor) {
    const entrada = String(valor || '').trim();
    if (!entrada) return '';

    let candidato = entrada;
    if (/^[a-z0-9-]+$/i.test(candidato)) {
      candidato = `https://${candidato}.supabase.co`;
    } else if (!/^https?:\/\//i.test(candidato)) {
      candidato = `https://${candidato}`;
    }

    try {
      const url = new URL(candidato);
      if (url.protocol !== 'https:' && url.protocol !== 'http:') return '';
      return `${url.protocol}//${url.host}`.replace(/\/$/, '');
    } catch {
      return '';
    }
  }

  function obterConfiguracao() {
    let url = DEFAULT_CONFIG.supabaseUrl;
    let anonKey = DEFAULT_CONFIG.supabaseAnonKey;

    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        const storedUrl = window.localStorage.getItem('forja-supabase-url');
        const storedKey = window.localStorage.getItem('forja-supabase-anon-key');
        if (storedUrl) url = storedUrl;
        if (storedKey) anonKey = storedKey;
      } catch {
        // Fallback silencioso se localStorage estiver bloqueado
      }
    }

    const supabaseUrl = normalizarUrlSupabase(url);
    return {
      supabaseUrl,
      supabaseAnonKey: anonKey,
      isConfigured: Boolean(supabaseUrl && anonKey)
    };
  }

  function criarClienteSupabase(customConfig = null, customFactory = null) {
    // ENABLE_CLOUD=false é uma trava explícita; configurações públicas válidas ativam a nuvem.
    if (!customFactory && typeof window !== 'undefined' && window.__FORJA_ENV__?.ENABLE_CLOUD === false) return null;
    const config = customConfig || obterConfiguracao();
    const supabaseUrl = normalizarUrlSupabase(config.supabaseUrl);
    if (!config.supabaseUrl || !config.supabaseAnonKey) {
      return null;
    }
    if (!supabaseUrl) return null;

    if (typeof customFactory === 'function') {
      return customFactory(supabaseUrl, config.supabaseAnonKey);
    }

    if (typeof window !== 'undefined' && window.supabase && typeof window.supabase.createClient === 'function') {
      return window.supabase.createClient(supabaseUrl, config.supabaseAnonKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true
        }
      });
    }

    return null;
  }

  const SupabaseConfig = Object.freeze({
    normalizarUrlSupabase,
    obterConfiguracao,
    criarClienteSupabase
  });

  if (typeof window !== 'undefined') {
    window.SupabaseConfig = SupabaseConfig;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = SupabaseConfig;
  }
})();
