import { useEffect } from "react";
import { useLocation } from "wouter";

export default function Index() {
  const [, navigate] = useLocation();
  useEffect(() => { navigate("/"); }, []);
  return null;
}
