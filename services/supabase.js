import AsyncStorage from '@react-native-async-storage/async-storage';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
const sessionKey = 'shopify-eyad-session';
const listeners = new Set();

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

function headers(token) {
  return {
    apikey: supabaseAnonKey,
    Authorization: `Bearer ${token || supabaseAnonKey}`,
    'Content-Type': 'application/json'
  };
}

function usableToken(session) {
  return session?.access_token && session.access_token !== 'demo-session'
    ? session.access_token
    : supabaseAnonKey;
}

function notify(event, session) {
  listeners.forEach((listener) => listener(event, session));
}

function normalizeError(data, path = '') {
  const message = data?.msg || data?.message || data?.error_description || 'Supabase request failed.';

  if (message.toLowerCase().includes('email not confirmed')) {
    return 'Please confirm your email from Supabase before logging in, or disable email confirmation in Supabase Auth settings.';
  }

  if (message.toLowerCase().includes('invalid login credentials')) {
    return 'Invalid email or password. Create an account first, or check that the email is confirmed.';
  }

  if (message.toLowerCase().includes('schema cache') || message.toLowerCase().includes('could not find the table')) {
    const tableName = path.match(/\/rest\/v1\/([^?]+)/)?.[1];
    const tableHint = tableName ? ` Missing table: public.${tableName}.` : '';
    return `Supabase table is missing or schema cache is not refreshed.${tableHint} Run supabase-setup.sql in the Supabase project bmnpffturpfdnporbelh, then restart the app.`;
  }

  return message;
}

async function saveSession(session) {
  if (session) {
    await AsyncStorage.setItem(sessionKey, JSON.stringify(session));
    return;
  }

  await AsyncStorage.removeItem(sessionKey);
}

async function request(path, options = {}) {
  if (!isSupabaseConfigured) {
    return { data: null, error: { message: 'Supabase URL or anon key is missing in .env.' } };
  }

  try {
    const response = await fetch(`${supabaseUrl}${path}`, {
      ...options,
      headers: {
        ...headers(options.token),
        ...(options.headers || {})
      }
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      return { data: null, error: { message: normalizeError(data, path) } };
    }

    return { data, error: null };
  } catch (error) {
    return { data: null, error: { message: error.message } };
  }
}

async function getCurrentSession() {
  const rawSession = await AsyncStorage.getItem(sessionKey);
  return rawSession ? JSON.parse(rawSession) : null;
}

async function insertRow(tableName, row) {
  const session = await getCurrentSession();
  return request(`/rest/v1/${tableName}`, {
    method: 'POST',
    token: usableToken(session),
    headers: {
      Prefer: 'return=representation'
    },
    body: JSON.stringify(row)
  });
}

async function upsertRow(tableName, row, conflictColumn) {
  const session = await getCurrentSession();
  return request(`/rest/v1/${tableName}?on_conflict=${conflictColumn}`, {
    method: 'POST',
    token: usableToken(session),
    headers: {
      Prefer: 'resolution=merge-duplicates,return=representation'
    },
    body: JSON.stringify(row)
  });
}

async function selectRows(tableName) {
  const session = await getCurrentSession();
  return request(`/rest/v1/${tableName}?select=*&order=created_at.desc`, {
    method: 'GET',
    token: usableToken(session)
  });
}

export const supabase = {
  auth: {
    async getSession() {
      return { data: { session: await getCurrentSession() }, error: null };
    },

    async signInWithPassword({ email, password }) {
      const { data, error } = await request('/auth/v1/token?grant_type=password', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });

      if (!error) {
        await saveSession(data);
        notify('SIGNED_IN', data);
      }

      return { data: { session: data }, error };
    },

    async signInDemo() {
      const session = {
        access_token: 'demo-session',
        token_type: 'bearer',
        user: {
          id: 'demo-user',
          email: 'demo@shopify-eyad.local'
        }
      };

      await saveSession(session);
      notify('SIGNED_IN', session);
      return { data: { session }, error: null };
    },

    async signUp({ email, password }) {
      const { data, error } = await request('/auth/v1/signup', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });

      const session = data?.access_token ? data : data?.session || null;
      if (!error && session) {
        await saveSession(session);
        notify('SIGNED_IN', session);
      }

      return { data, error };
    },

    async signOut() {
      const { data } = await this.getSession();
      if (data.session?.access_token) {
        await request('/auth/v1/logout', {
          method: 'POST',
          token: data.session.access_token
        });
      }

      await saveSession(null);
      notify('SIGNED_OUT', null);
      return { error: null };
    },

    async getUser() {
      const { data } = await this.getSession();
      if (!data.session?.access_token) {
        return { data: { user: null }, error: null };
      }

      const result = await request('/auth/v1/user', {
        method: 'GET',
        token: data.session.access_token
      });

      return { data: { user: result.data }, error: result.error };
    },

    onAuthStateChange(callback) {
      listeners.add(callback);
      return {
        data: {
          subscription: {
            unsubscribe: () => listeners.delete(callback)
          }
        }
      };
    }
  },

  db: {
    async saveBarcodeScan({ barcode, product }) {
      const session = await getCurrentSession();
      return insertRow('barcode_scans', {
        barcode,
        product_id: product?.id || null,
        product_name: product?.name || null,
        user_email: session?.user?.email || null
      });
    },

    async saveImageUpload({ filePath, publicUrl }) {
      const session = await getCurrentSession();
      return insertRow('image_uploads', {
        file_path: filePath,
        public_url: publicUrl,
        user_email: session?.user?.email || null
      });
    },

    async saveSellerProduct(product) {
      const session = await getCurrentSession();
      return upsertRow('seller_products', {
        name: product.name,
        description: product.description,
        barcode: product.barcode,
        price: product.price,
        category: product.category,
        image_url: product.image,
        user_email: session?.user?.email || null
      }, 'barcode');
    },

    async listSellerProducts() {
      return selectRows('seller_products');
    }
  },

  storage: {
    async uploadImage({ uri, fileName, contentType = 'image/jpeg' }) {
      if (!isSupabaseConfigured) {
        return { data: null, error: { message: 'Supabase URL or anon key is missing in .env.' } };
      }

      try {
        const session = await getCurrentSession();
        const token = usableToken(session);
        const safeName = (fileName || `upload-${Date.now()}.jpg`).replace(/[^a-zA-Z0-9._-]/g, '-');
        const filePath = `${Date.now()}-${safeName}`;
        const fileResponse = await fetch(uri);
        const blob = await fileResponse.blob();
        const response = await fetch(`${supabaseUrl}/storage/v1/object/shop-uploads/${filePath}`, {
          method: 'POST',
          headers: {
            ...headers(token),
            'Content-Type': contentType,
            'x-upsert': 'true'
          },
          body: blob
        });

        const data = await response.json().catch(() => null);

        if (!response.ok) {
          return { data: null, error: { message: normalizeError(data) } };
        }

        const publicUrl = `${supabaseUrl}/storage/v1/object/public/shop-uploads/${filePath}`;
        const savedUpload = await supabase.db.saveImageUpload({ filePath, publicUrl });

        if (savedUpload.error) {
          return { data: null, error: savedUpload.error };
        }

        return { data: { ...data, filePath, publicUrl }, error: null };
      } catch (error) {
        return { data: null, error: { message: error.message } };
      }
    }
  }
};
