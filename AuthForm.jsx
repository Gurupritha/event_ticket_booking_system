import { useState } from "react";
import { api } from "../api";
import { button, input } from "../ui";

export default function AuthForm({ onLogin }) {
  const [isRegister, setRegister] = useState(false);
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.target));
    try {
      if (isRegister) await api("/auth/register", { method: "POST", body });
      onLogin(await api("/auth/login", { method: "POST", body }));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form onSubmit={submit} className="mx-auto mt-10 max-w-sm space-y-3 rounded-xl bg-white p-6">
      <h1 className="font-display text-3xl font-extrabold">{isRegister ? "Create your account" : "Log in"}</h1>
      {isRegister && <input className={input} name="name" placeholder="Full name" required />}
      <input className={input} name="email" type="email" placeholder="Email" required />
      <input className={input} name="password" type="password" placeholder="Password (8+ characters)" minLength={8} required />
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <button className={`${button} w-full`}>{isRegister ? "Register" : "Log in"}</button>
      <button type="button" className="text-sm underline" onClick={() => { setRegister(!isRegister); setError(""); }}>
        {isRegister ? "I already have an account" : "Create an account"}
      </button>
    </form>
  );
}
