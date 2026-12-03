const database = {
  async getSupabaseClient() {
    const client = typeof window.supabaseClientPromise !== 'undefined'
      ? await window.supabaseClientPromise
      : (typeof supabaseClient !== 'undefined' ? supabaseClient : null);

    if (!client) {
      const configError = window.supabaseConfigError;
      if (configError?.message === 'Failed to fetch') {
        throw new Error('Servidor de configuração não encontrado. Inicie-o com "python server.py" em localhost:5500.');
      }
      throw new Error(configError?.message || 'Configuração do Supabase não disponível.');
    }

    return client;
  },

  async createUser({ name, email, password, address }) {
    const client = await this.getSupabaseClient();

    const { data, error } = await client.auth.signUp({
      email: email.trim().toLowerCase(),
      password,
      options: {
        data: {
          name: name.trim(),
          ...(address || {})
        }
      }
    });

    if (error) throw error;
    return data;
  },

  async requestPasswordReset(email) {
    const client = await this.getSupabaseClient();

    const redirectTo = new URL('login.html', window.location.origin + window.location.pathname.replace(/[^/]*$/, '')).href;
    const { data, error } = await client.auth.resetPasswordForEmail(email.trim().toLowerCase(), { redirectTo });
    if (error) throw error;
    return data;
  },

  async authenticate(email, password) {
    const client = await this.getSupabaseClient();

    const { data, error } = await client.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password
    });

    if (error) throw error;
    return data;
  },

  async authenticateWithGoogle() {
    const client = await this.getSupabaseClient();

    const redirectUrl = new URL('index.html', window.location.origin + window.location.pathname.replace(/[^/]*$/, '')).href;
    const { data, error } = await client.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: redirectUrl,
        queryParams: {
          prompt: 'select_account'
        }
      }
    });

    if (error) throw error;
    return data;
  }
};
