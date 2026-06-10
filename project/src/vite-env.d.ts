/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL: string;
  readonly VITE_SUPABASE_ANON_KEY: string;
  readonly VITE_CULQI_PUBLIC_KEY: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

interface Window {
  Culqi: {
    init: (publicKey: string) => void;
    settings: (settings: {
      title: string;
      currency: string;
      description: string;
      amount: number;
      order?: string;
    }) => void;
    open: () => void;
    close: () => void;
  };
  culqi: () => void;
  CulqiObject: { token?: { id: string; email: string } };
}
