"use strict";

/** The product lists and what has been recorded so far. */
class Catalog {
  static parseLines(txt,g) {
    return txt.split("\n").map(l=>l.trim()).filter(Boolean).map(l=> {
      const i=l.lastIndexOf("=");
      let name=l,fixed=null;
      if (i>0) {
        const f=Format.parseTenths(l.slice(i+1));
        if (!isNaN(f)) {
          name=l.slice(0,i).trim();
          fixed=f;
        }
      }
      const m=name.match(/[—–-]\s*([\d.,]+)\s*γρ\.?\s*$/i);
      const pv=m?Format.parseTenths(m[1]):NaN;
      name=Format.cleanName(name);
      return {
        id:g+"|"+name,g,name,fixed,pv
      };
    });
  }

  static products() {
    const x=S.extras||[];
    const ex=g=>x.filter(e=>e.g===g).map(e=>({
      id:e.id,g:e.g,name:e.name,fixed:null
    }));
    const b=Catalog.parseLines(S.blondTxt,"B").concat(ex("B")),d=Catalog.parseLines(S.darkTxt,"D").concat(ex("D"));
    return S.first==="D"?d.concat(b):b.concat(d);
  }

  static previousNames() {
    return new Set(S.prev.map(n=>n.toLowerCase()));
  }

  static pendingProducts() {
    const fin=new Set(S.fin.map(f=>f.id));
    return Catalog.activeProducts().filter(it=>!(it.id in S.rec)&&!fin.has(it.id));
  }

  /** Today's products: blond ones that ran out on an earlier day stay out until they are weighed again. */
  static activeProducts() {
    const previous=Catalog.previousNames();
    return Catalog.products().filter(it=>it.id in S.rec||it.g!=="B"||!previous.has(it.name.toLowerCase()));
  }

  /** The last known weight, from the list text or from an earlier day; undefined when there is none. */
  static previousWeight(it) {
    if (typeof it.pv==="number"&&!isNaN(it.pv))return it.pv;
    const v=S.last&&S.last[it.name.toLowerCase()];
    return typeof v==="number"?v:undefined;
  }

  static tareOf(product) {
    return TarePolicy.calculate(product, S);
  }

  static recordedProducts() {
    const r=Catalog.products().filter(it=>it.id in S.rec);
    return r.filter(it=>!r.some(o=>o!==it&&o.name.toLowerCase()===it.name.toLowerCase()&&((o.id[0]==="X"&&it.id[0]!=="X")||(o.id[0]===it.id[0]&&r.indexOf(o)>r.indexOf(it)))));
  }
}
