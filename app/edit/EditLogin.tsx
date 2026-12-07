"use client";

import { useEffect } from "react";
import { currentUser } from "../components/edit/api";
import { EDITOR_FLAG } from "../components/edit/bridge";
import LoginForm from "../components/edit/LoginForm";

function startEditing() {
  localStorage.setItem(EDITOR_FLAG, "on");
  window.location.assign("/"); // full load, so the editor starts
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
