import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import type { Platform } from "../types/game";

export function Admin() {
  const [user, setUser] = useState<any>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [name, setName] = useState("");
  const [platform, setPlatform] = useState<Platform>("PS5");
  const [sizeGb, setSizeGb] = useState("");
  const [price, setPrice] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState("");

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
  }, []);

  async function login(e: React.FormEvent) {
    e.preventDefault();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setStatus("خطأ في تسجيل الدخول: " + error.message);
    else {
      setUser(data.user);
      setStatus("");
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("جاري الحفظ...");

    let coverUrl = "";
    if (file) {
      const path = `${Date.now()}.${file.name.split(".").pop()}`;
      const { error } = await supabase.storage.from("covers").upload(path, file);
      if (error) return setStatus("خطأ في رفع الصورة: " + error.message);
      coverUrl = supabase.storage.from("covers").getPublicUrl(path).data.publicUrl;
    }

    const { error } = await supabase.from("games").insert({
      name,
      platform,
      size_gb: Number(sizeGb),
      price: price === "" ? null : Number(price),
      cover_url: coverUrl,
    });

    if (error) setStatus("خطأ: " + error.message);
    else {
      setStatus("اتضافت اللعبة ✓");
      setName("");
      setSizeGb("");
      setPrice("");
      setFile(null);
    }
  }

  if (!user) {
    return (
      <main className="catalog">
        <h1>تسجيل دخول الأدمن</h1>
        <form className="admin-form" onSubmit={login}>
          <input
            placeholder="الإيميل"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            placeholder="كلمة السر"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button type="submit">دخول</button>
          {status && <p>{status}</p>}
        </form>
      </main>
    );
  }

  return (
    <main className="catalog">
      <h1>إضافة لعبة</h1>
      <form className="admin-form" onSubmit={handleSubmit}>
        <input
          placeholder="اسم اللعبة"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <select
          value={platform}
          onChange={(e) => setPlatform(e.target.value as Platform)}
        >
          <option>PS5</option>
          <option>PS4</option>
        </select>
        <input
          placeholder="الحجم بالجيجا"
          type="number"
          step="0.1"
          value={sizeGb}
          onChange={(e) => setSizeGb(e.target.value)}
          required
        />
        <input
          placeholder="السعر (اختياري)"
          type="number"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
        />
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        />
        <button type="submit">حفظ اللعبة</button>
        {status && <p>{status}</p>}
      </form>
    </main>
  );
}