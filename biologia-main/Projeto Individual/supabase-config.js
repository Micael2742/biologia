const publicSupabaseConfig = {
  url: 'https://zvqiyxgxfzaxmjsqzuqo.supabase.co',
  publishableKey: 'sb_publishable_DoekbdrG6yFTckD7r4A3Gg_64AHgGa_'
};

const supabaseReady = (async () => {
  try {
    if (typeof window.supabase === 'undefined') {
      throw new Error('Biblioteca do Supabase não carregada. Verifique sua conexão com a internet.');
    }

    let config = publicSupabaseConfig;
    const isLocalHost = ['localhost', '127.0.0.1'].includes(window.location.hostname);
    const configUrl = isLocalHost && window.location.port !== '5500'
      ? `http://${window.location.hostname}:5500/env-config`
      : '/env-config';

    try {
      const response = await fetch(configUrl, { cache: 'no-store' });
      if (!response.ok) {
        console.warn(`Configuração local respondeu com status ${response.status}; usando a configuração publicável do frontend.`);
      } else {
        const localConfig = await response.json();
        if (localConfig.url && localConfig.publishableKey) {
          config = localConfig;
        } else {
          console.warn('Configuração local incompleta; usando a configuração publicável do frontend.');
        }
      }
    } catch (error) {
      console.warn('Endpoint local de configuração indisponível; usando a configuração publicável do frontend.', error);
    }

    return window.supabase.createClient(config.url, config.publishableKey);
  } catch (error) {
    window.supabaseConfigError = error;
    console.error('Não foi possível carregar a configuração do Supabase:', error);
    return null;
  }
})();

window.supabaseReady = supabaseReady;
window.supabaseClientPromise = supabaseReady;
