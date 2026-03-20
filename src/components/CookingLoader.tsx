import { useEffect, useState } from "react";
import logo from "@/assets/logo.png";

const CookingLoader = () => {
  const [visible, setVisible] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    const images = Array.from(document.querySelectorAll("img"));
    let loaded = 0;
    const total = images.length;

    const checkDone = () => {
      loaded++;
      if (loaded >= total) {
        setTimeout(() => {
          setFadeOut(true);
          setTimeout(() => setVisible(false), 500);
        }, 800);
      }
    };

    if (total === 0) {
      setTimeout(() => {
        setFadeOut(true);
        setTimeout(() => setVisible(false), 500);
      }, 1200);
      return;
    }

    images.forEach((img) => {
      if (img.complete) {
        checkDone();
      } else {
        img.addEventListener("load", checkDone);
        img.addEventListener("error", checkDone);
      }
    });

    // Fallback max wait
    const fallback = setTimeout(() => {
      setFadeOut(true);
      setTimeout(() => setVisible(false), 500);
    }, 5000);

    return () => clearTimeout(fallback);
  }, []);

  if (!visible) return null;

  return (
    <div
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-background transition-opacity duration-500 ${
        fadeOut ? "opacity-0" : "opacity-100"
      }`}
    >
      <div className="spinner-container">
        <div className="spinner">
          <div className="bubble bubble--1" />
          <div className="bubble bubble--2" />
          <div className="bubble bubble--4" />
          <div className="bubble bubble--3" />
          <div className="bubble bubble--5" />
          <div className="bubble bubble--6" />
          <div className="aliment aliment--1" />
          <div className="aliment aliment--2" />
          <div className="aliment aliment--3" />
          <div className="stove">
            <div className="stove--handle" />
            <div className="stove--base" />
          </div>
        </div>
      </div>
      <div className="mt-12 flex flex-col items-center gap-3">
        <img src={logo} alt="Aaroor Granmaas" className="h-14 w-14 rounded-full" />
        <p className="font-display text-lg font-bold text-primary">Aaroor Granmaas</p>
        <p className="text-xs text-muted-foreground tracking-widest uppercase">Preparing your experience...</p>
      </div>
    </div>
  );
};

export default CookingLoader;
