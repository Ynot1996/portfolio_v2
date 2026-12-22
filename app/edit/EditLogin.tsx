"use client";

import { useEffect } from "react";
import { currentUser } from "../components/edit/api";
import { EDITOR_FLAG } from "../components/edit/bridge";
import LoginForm from "../components/edit/LoginForm";

function startEditing() {
  localStorage.setItem(EDITOR_FLAG, "on");
  // the dashboard sends people here to log in; anything else starts on the homepage
  const next = new URLSearchParams(window.location.search).get("next");
  window.location.assign(next && ["/dashboard", "/dashboard/votive"].includes(next) ? next : "/"); // full load, so the editor starts
}

export default function EditLogin() {
  // already logged in through /admin: go straight to editing
  useEffect(() => {
    currentUser()
      .then((user) => user && startEditing())
      .catch(() => {});
  }, []);
  return <LoginForm onDone={startEditing} />;
}
