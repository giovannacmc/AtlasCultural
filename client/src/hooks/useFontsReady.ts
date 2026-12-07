import { useEffect, useState } from "react";

export function useFontsReady() {
  const [fontsReady, setFontsReady] = useState(false);

  useEffect(() => {
    document.fonts.ready.then(() => setFontsReady(true));
  }, []);

  return fontsReady;
}
