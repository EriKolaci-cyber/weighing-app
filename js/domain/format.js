"use strict";

/** Number and text helpers. Weights are integers in tenths of a gram. */
class Format {
  /** "500,5", "500.5", "1.234,5" or "38 γρ." -> tenths of a gram; NaN for anything else. */
  static parseTenths(s) {
    let text=String(s??"").trim().replace(/\s*γρ\.?$/i,"");
    if (text.includes(","))text=text.replace(/\.(?=\d{3}(\D|$))/g,"").replace(",",".");
    return /^-?(\d+(\.\d*)?|\.\d+)$/.test(text)?Math.round(parseFloat(text)*10):NaN;
  }

  static formatTenths(t) {
    const neg=t<0;
    t=Math.abs(t);
    const s=t%10===0?String(t/10):(t/10).toFixed(1).replace(".",",");
    return(neg?"-":"")+s;
  }

  static escapeHtml(s) {
    return String(s).replace(/[&<>"']/g,c=>({
      "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
    }
    [c]));
  }

  static cleanName(n) {
    return String(n).replace(/\s*[—–-]\s*[\d.,]+\s*γρ\.?\s*$/i,"").trim();
  }
}
