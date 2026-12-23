/** @jsxImportSource ./i18n */
import { roles } from "./studio";
import React, { useState, useEffect, useRef } from "react";
import {
  X,
  LogOut,
  Settings2,
  Eye,
  EyeOff,
  UserPlus,
  ShieldCheck,
  GraduationCap,
  LayoutDashboard,
  LogIn,
} from "lucide-react";
import "./account.css";

export async function api(path, method = "GET", data) {
  const raw = data instanceof File;
  const response = await fetch("/api/" + path, {
    method,
    headers: {
      "X-Lemase": "1",
      ...(!raw && data ? { "Content-Type": "application/json" } : {}),
    },
    body: raw ? data : JSON.stringify(data),
  });
  const result = await response.json().catch(() => null);
  if (!result || !response.ok)
    throw Error(result?.error || "Serverga ulanib bo‘lmadi.");
  return result;
}
export function useStudy({ user, state }) {
  const sync = user?.registered;
  const initial = useRef(null);
  if (!initial.current) {
    const read = (key, fallback) => {
      if (!sync)
        try {
          return JSON.parse(localStorage.getItem("lemase:" + key)) ?? fallback;
        } catch {}
      return state?.[key] ?? fallback;
    };
    initial.current = {
      saved: read("saved", []),
      progress: read("progress", {}),
    };
  }
  const [saved, setSaved] = useState(initial.current.saved),
    [progress, setProgress] = useState(initial.current.progress);
  const [failed, fail] = useState(false),
    [retry, again] = useState(0);
  const queue = useRef(Promise.resolve());
  useEffect(() => {
    if (
      saved === initial.current.saved &&
      progress === initial.current.progress
    )
      return;
    if (sync) {
      queue.current = queue.current
        .then(() => api("study", "PUT", { progress, saved }))
        .then(
          () => fail(false),
          () => fail(true),
        );
    } else
      try {
        localStorage.setItem("lemase:saved", JSON.stringify(saved));
        localStorage.setItem("lemase:progress", JSON.stringify(progress));
      } catch {}
  }, [saved, progress, retry]);
  return {
    saved,
    setSaved,
    progress,
    setProgress,
    warning: failed && (
      <button className="sync-warning" onClick={() => again(retry + 1)}>
        Natija saqlanmadi. Qayta urinish
      </button>
    ),
  };
}

function AccountDialog({ data, close }) {
  const { user, local } = data;
  const ref = useRef();
  const [register, switchMode] = useState(!!user),
    [show, reveal] = useState(false),
    [error, report] = useState(""),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    const d = ref.current;
    d.showModal();
    return () => d.close();
  }, []);
  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    report("");
    const form = Object.fromEntries(new FormData(event.target));
    try {
      if (user) await api("profile", "POST", { name: form.name });
      else
        await api("auth", "POST", {
          ...form,
          action: register ? "register" : "login",
        });
      location.reload();
    } catch (e) {
      report(e.message);
      setBusy(false);
    }
  }
  const title = user?.registered
    ? "Profilni tahrirlash"
    : register
      ? "Ro‘yxatdan o‘tish"
      : "Hisobga kirish";
  return (
    <dialog
      className="auth-dialog"
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="row">
        <img src="./logo.svg" width="40" alt="Lemase" />
        <button className="icon" aria-label="Yopish" onClick={close}>
          <X />
        </button>
      </div>
      <h2>{title}</h2>
      <p>
        {user
          ? user.email
          : "Darslaringiz va natijalaringizni bir hisobda saqlang."}
      </p>
      {local || user ? (
        <form onSubmit={submit}>
          {register && (
            <label>
              Ism{" "}
              <input
                name="name"
                autoComplete="name"
                required
                maxLength="80"
                defaultValue={user?.name}
              />
            </label>
          )}
          {!user && (
            <>
              <label>
                Email{" "}
                <input
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="ism@example.com"
                />
              </label>
              <label>
                Parol{" "}
                <span className="pw">
                  <input
                    type={show ? "text" : "password"}
                    name="password"
                    required
                    autoComplete={
                      register ? "new-password" : "current-password"
                    }
                    minLength={10}
                    maxLength={128}
                    placeholder="Kamida 10 belgi"
                  />
                  <button
                    type="button"
                    aria-label="Parolni ko‘rsatish"
                    onClick={() => reveal(!show)}
                  >
                    {show ? <EyeOff /> : <Eye />}
                  </button>
                </span>
              </label>
            </>
          )}
          {error && <p role="alert">{error}</p>}
          <button className="primary" disabled={busy}>
            {busy
              ? "Kuting…"
              : user?.registered
                ? "Saqlash"
                : register
                  ? "Hisob yaratish"
                  : "Kirish"}
          </button>
        </form>
      ) : (
        <a
          className="primary"
          href={
            "/signin-with-chatgpt?return_to=" +
            encodeURIComponent(register ? "/?register=1" : "/")
          }
          target="_top"
        >
          <ShieldCheck />
          ChatGPT orqali {register ? "ro‘yxatdan o‘tish" : "kirish"}
        </a>
      )}
      {!user && (
        <button
          className="plain"
          onClick={() => {
            switchMode(!register);
            report("");
          }}
        >
          {register ? "Hisobim bor · Kirish" : "Yangi hisob yaratish"}
        </button>
      )}
    </dialog>
  );
}
export function Account({ data, go, progress }) {
  const { user, local } = data;
  const [menu, open] = useState(false),
    [dialog, edit] = useState(
      Boolean(
        user && !user.registered && location.search.includes("register=1"),
      ),
    );
  useEffect(() => {
    const key = (e) => {
      if (e.key === "Escape") open(false);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  const leave = async () => {
    try {
      await api("auth", "POST", { action: "logout" });
      history.replaceState(null, "", "/");
      location.reload();
    } catch (e) {
      alert(e.message);
    }
  };
  const navigate = (key) => {
    open(false);
    go(key);
  };
  const done = Object.values(progress).filter((x) => x.done).length;
  return (
    <div className="profile">
      {user && user.role !== "student" && (
        <button
          className="admin-shortcut"
          title="Admin paneli"
          aria-label="Admin paneli"
          onClick={() => navigate("admin")}
        >
          <LayoutDashboard />
          <span>Admin</span>
        </button>
      )}
      {user ? (
        <button
          className="avatar"
          title="Hisobim"
          aria-expanded={menu}
          onClick={() => open(!menu)}
        >
          {user.name.slice(0, 1).toUpperCase()}
        </button>
      ) : (
        <button className="primary login" onClick={() => edit(true)}>
          <LogIn />
          Kirish
        </button>
      )}
      {user && !user.registered && user.role === "student" && (
        <button className="register-now" onClick={() => edit(true)}>
          Ro‘yxatdan o‘tish
        </button>
      )}
      {menu && (
        <>
          <div className="catch" onClick={() => open(false)} />
          <div className="popup user account-menu">
            <strong translate="no">{user.name}</strong>
            <small>{user.email}</small>
            <p>
              {roles[user.role]} · {done} ta dars tugallandi
            </p>
            {user.role !== "student" && (
              <button onClick={() => navigate("admin")}>
                <LayoutDashboard />
                Admin paneli
              </button>
            )}
            <button onClick={() => navigate("learn")}>
              <GraduationCap />
              Darslarim
            </button>
            <button
              onClick={() => {
                open(false);
                edit(true);
              }}
            >
              {user.registered ? (
                <>
                  <Settings2 />
                  Profilni tahrirlash
                </>
              ) : (
                <>
                  <UserPlus />
                  Ro‘yxatdan o‘tish
                </>
              )}
            </button>
            {local ? (
              <button onClick={leave}>
                <LogOut />
                Chiqish
              </button>
            ) : (
              <a href="/signout-with-chatgpt?return_to=%2F" target="_top">
                <LogOut />
                Chiqish
              </a>
            )}
          </div>
        </>
      )}
      {dialog && <AccountDialog data={data} close={() => edit(false)} />}
    </div>
  );
}
