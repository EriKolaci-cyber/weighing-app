"use strict";

/** Number and text helpers. Weights are integers in tenths of a gram. */
class Format {
  static parseTenths(s) {
    const n=parseFloat(String(s).trim().replace(",","."));
    return isFinite(n)?Math.round(n*10):NaN;
  }

  static formatTenths(t) {
    const neg=t<0;
    t=Math.abs(t);
    const s=t%10===0?String(t/10):(t/10).toFixed(1).replace(".",",");
    return(neg?"-":"")+s;
  }

  static escapeHtml(s) {
    return String(s).replace(/[&<>]/g,c=>({
      "&":"&amp;","<":"&lt;",">":"&gt;"
    }
    [c]));
  }

  static cleanName(n) {
    return String(n).replace(/\s*[—–-]\s*[\d.,]+\s*γρ\.?\s*$/i,"").trim();
  }
}
