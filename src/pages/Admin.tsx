import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { useGames } from "../hooks/useGames";
import type { Game, Platform } from "../types/game";
import "./Admin.css";

export function Admin() {
  const [user, setUser] = useState<any>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState("");

  const [editing, setEditing] = useState<Game | null>(null);
  const [name, setName] = useState("");
  const [platform, setPlatform] = useState<Platform>("PS5");
  const [sizeGb, setSizeGb] = useState("");
  const [price, setPrice] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [coverOptions, setCoverOptions] = useState<string[]>([]);
  const [fetchedCover, setFetchedCover] = useState("");
  const [fetching, setFetching] = useState(false);

  const { games, loading } = useGames();
  const [list, setList] = useState<Game[]>([]);
  useEffect(() => setList(games), [games]);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
  }, []);

  async function login(e: React.FormEvent) {
    e.preventDefault();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setStatus("خطأ في تسجيل الدخول: " + error.message);
    else { setUser(data.user); setStatus(""); }
  }

  async function logout() {
    await supabase.auth.signOut();
    setUser(null);
  }

  async function fetchCover() {
    if (!name.trim()) return setStatus("اكتب اسم اللعبة الأول");
    setFetching(true);
    setStatus("بدور على الأغلفة الرسمية...");
    try {
      const key = import.meta.env.VITE_STEAMGRIDDB_API_KEY;
      const headers = { Authorization: `Bearer ${key}` };

      const searchRes = await fetch(
        `https://www.steamgriddb.com/api/v2/search/autocomplete/${encodeURIComponent(name)}`,
        { headers }
      );
      const searchData = await searchRes.json();
      const results: any[] = searchData.data ?? [];
      const exact = results.find(
        (g) => g.name.toLowerCase() === name.trim().toLowerCase()
      );
      const gameId = (exact ?? results[0])?.id;
      if (!gameId) {
        setCoverOptions([]);
        setFetchedCover("");
        setStatus("ملقيتش اللعبة دي، جرب تعدل الاسم أو ارفع صورة يدويًا");
        setFetching(false);
        return;
      }

      let gridsRes = await fetch(
        `https://www.steamgriddb.com/api/v2/grids/game/${gameId}?dimensions=600x900&types=static&nsfw=false&humor=false`,
        { headers }
      );
      let gridsData = await gridsRes.json();
      if (!gridsData.data?.length) {
        gridsRes = await fetch(
          `https://www.steamgriddb.com/api/v2/grids/game/${gameId}?types=static&nsfw=false&humor=false`,
          { headers }
        );
        gridsData = await gridsRes.json();
      }

      const options: string[] = (gridsData.data ?? [])
        .sort((a: any, b: any) => (b.score ?? 0) - (a.score ?? 0))
        .slice(0, 6)
        .map((g: any) => g.url);

      if (options.length === 0) {
        setCoverOptions([]);
        setFetchedCover("");
        setStatus("اللعبة موجودة بس مفيش أغلفة متاحة، ارفع صورة يدويًا");
      } else {
        setCoverOptions(options);
        setFetchedCover(options[0]);
        setFile(null);
        setStatus("اختر الغلاف الرسمي من النتائج، وهيترفع على الـStorage لما تحفظ");
      }
    } catch {
      setStatus("حصل خطأ في البحث، اتأكد من مفتاح SteamGridDB والنت");
    }
    setFetching(false);
  }

  function startEdit(game: Game) {
    setEditing(game);
    setName(game.name);
    setPlatform(game.platform);
    setSizeGb(String(game.sizeGb));
    setPrice(game.price === null ? "" : String(game.price));
    setFile(null);
    setCoverOptions([]);
    setFetchedCover("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setEditing(null);
    setName(""); setSizeGb(""); setPrice(""); setFile(null);
    setCoverOptions([]); setFetchedCover("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("جاري الحفظ...");

    let coverUrl = editing?.coverUrl ?? "";

    try {
      const source: Blob | null = file
        ? file
        : fetchedCover
          ? await (await fetch(`/api/cover-proxy?url=${encodeURIComponent(fetchedCover)}`)).blob()
          : null;

      if (source) {
        const ext = file ? file.name.split(".").pop() : "jpg";
        const path = `${Date.now()}.${ext}`;
        const { error } = await supabase.storage
          .from("covers")
          .upload(path, source, {
            contentType: source.type || "image/jpeg",
            cacheControl: "31536000",
          });
        if (error) return setStatus("خطأ في رفع الصورة: " + error.message);
        coverUrl = supabase.storage.from("covers").getPublicUrl(path).data.publicUrl;
      }
    } catch {
      return setStatus("حصل خطأ أثناء تجهيز الصورة، جرب تاني أو ارفع صورة يدويًا");
    }

    const payload = {
      name,
      platform,
      size_gb: Number(sizeGb),
      price: price === "" ? null : Number(price),
      cover_url: coverUrl,
    };

    if (editing) {
      const { error } = await supabase.from("games").update(payload).eq("id", editing.id);
      if (error) return setStatus("خطأ: " + error.message);
      setList((prev) => prev.map((g) => g.id === editing.id
        ? { ...g, name, platform, sizeGb: Number(sizeGb), price: payload.price, coverUrl }
        : g));
      setStatus("اتعدلت اللعبة ✓");
    } else {
      const { data, error } = await supabase.from("games").insert(payload).select().single();
      if (error) return setStatus("خطأ: " + error.message);
      setList((prev) => [...prev, {
        id: data.id, name, platform,
        sizeGb: Number(sizeGb), price: payload.price,
        coverUrl, isAvailable: true, selectCount: 0,
      }]);
      setStatus("اتضافت اللعبة ✓");
    }
    resetForm();
  }

  async function toggleAvailable(game: Game) {
    const next = !game.isAvailable;
    const { error } = await supabase.from("games").update({ is_available: next }).eq("id", game.id);
    if (error) return setStatus("خطأ: " + error.message);
    setList((prev) => prev.map((g) => g.id === game.id ? { ...g, isAvailable: next } : g));
  }

  async function deleteGame(game: Game) {
    if (!confirm(`متأكد إنك عاوز تحذف "${game.name}" نهائيًا؟`)) return;
    const { error } = await supabase.from("games").delete().eq("id", game.id);
    if (error) return setStatus("خطأ: " + error.message);
    setList((prev) => prev.filter((g) => g.id !== game.id));
    setStatus("اتحذفت اللعبة ✓");
  }

  if (!user) {
    return (
      <main className="catalog">
        <h1>تسجيل دخول الأدمن</h1>
        <form className="admin-form" onSubmit={login}>
          <input placeholder="الإيميل" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input placeholder="كلمة السر" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <button type="submit">دخول</button>
          {status && <p>{status}</p>}
        </form>
      </main>
    );
  }

  const ps5Count = list.filter((g) => g.platform === "PS5").length;
  const ps4Count = list.filter((g) => g.platform === "PS4").length;
  const availableCount = list.filter((g) => g.isAvailable).length;

  return (
    <main className="catalog">
      <div className="admin-head">
        <h1>لوحة تحكم الأدمن</h1>
        <button className="logout-btn" onClick={logout}>تسجيل خروج</button>
      </div>

      <div className="stats">
        <div className="stat"><strong>{list.length}</strong><span>كل الألعاب</span></div>
        <div className="stat"><strong>{ps5Count}</strong><span>PS5</span></div>
        <div className="stat"><strong>{ps4Count}</strong><span>PS4</span></div>
        <div className="stat"><strong>{availableCount}</strong><span>متاحة للعميل</span></div>
      </div>

      <h2>{editing ? `تعديل: ${editing.name}` : "إضافة لعبة جديدة"}</h2>
      <form className="admin-form" onSubmit={handleSubmit}>
        <div className="name-row">
          <input placeholder="اسم اللعبة" value={name} onChange={(e) => setName(e.target.value)} required />
          <button type="button" className="fetch-btn" onClick={fetchCover} disabled={fetching}>
            {fetching ? "بدور..." : "🖼️ هات الغلاف"}
          </button>
        </div>

        {coverOptions.length > 0 && (
          <div className="cover-options">
            {coverOptions.map((url) => (
              <img
                key={url}
                src={url}
                alt="غلاف مقترح"
                className={fetchedCover === url ? "cover-option selected" : "cover-option"}
                onClick={() => setFetchedCover(url)}
              />
            ))}
          </div>
        )}

        <select value={platform} onChange={(e) => setPlatform(e.target.value as Platform)}>
          <option>PS5</option>
          <option>PS4</option>
        </select>
        <input placeholder="الحجم بالجيجا" type="number" step="0.1" value={sizeGb} onChange={(e) => setSizeGb(e.target.value)} required />
        <input placeholder="السعر (اختياري)" type="number" value={price} onChange={(e) => setPrice(e.target.value)} />
        <input type="file" accept="image/*" onChange={(e) => { setFile(e.target.files?.[0] ?? null); setFetchedCover(""); setCoverOptions([]); }} />
        <button type="submit">{editing ? "حفظ التعديل" : "حفظ اللعبة"}</button>
        {editing && (
          <button type="button" className="cancel-btn" onClick={resetForm}>إلغاء التعديل</button>
        )}
        {status && <p>{status}</p>}
      </form>

      <h2>الألعاب الموجودة</h2>
      {loading ? (
        <p>جاري التحميل...</p>
      ) : list.length === 0 ? (
        <p>لسه مفيش ألعاب، ضيف أول لعبة من الفورم اللي فوق.</p>
      ) : (
        <div className="admin-list">
          {list.map((game) => (
            <div key={game.id} className={`admin-row ${!game.isAvailable ? "off" : ""}`}>
              {game.coverUrl
                ? <img src={game.coverUrl} alt={game.name} />
                : <div className="admin-thumb">🎮</div>}
              <div className="admin-info">
                <strong>{game.name}</strong>
                <span>{game.platform} • {game.sizeGb} GB{game.price !== null && ` • ${game.price} جنيه`}</span>
              </div>
              <div className="admin-actions">
                <button onClick={() => startEdit(game)}>تعديل</button>
                <button onClick={() => toggleAvailable(game)}>
                  {game.isAvailable ? "إيقاف" : "تفعيل"}
                </button>
                <button className="danger" onClick={() => deleteGame(game)}>حذف</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}