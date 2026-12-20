export const THEME_KEY = "nuflow-theme";
/** Első festés előtt fut (app/layout.tsx): a mentett témát villanás nélkül beállítja. Alapból világos. */
export const themeInitScript = `(function(){try{var t=localStorage.getItem(${JSON.stringify(THEME_KEY)});if(t==="dark"||t==="light")document.documentElement.setAttribute("data-theme",t)}catch(e){}})();`;
