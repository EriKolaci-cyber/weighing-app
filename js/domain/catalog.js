"use strict";

/** The product lists and what has been recorded so far. */
class Catalog {
  static parseLines(txt,g) {
    return txt.split("\n").map(l=>l.trim()).filter(Boolean).map(l=> {
      const i=l.lastIndexOf("=");
      let name=l,fixed=null;
      if (i>0) {
        const f=num(l.slice(i+1));
        if (!isNaN(f)) {
          name=l.slice(0,i).trim();
          fixed=f;
        }
      }
      const m=name.match(/[—–-]\s*([\d.,]+)\s*γρ\.?\s*$/i);
      const pv=m?num(m[1]):NaN;
      name=cl(name);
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
    const p=Catalog.previousNames(),fin=new Set(S.fin.map(f=>f.id));
    return Catalog.products().filter(it=>!(it.id in S.rec)&&!fin.has(it.id));
  }

  static tareOf(product) {
    return TarePolicy.calculate(product, S);
  }

  static recordedProducts() {
    const r=Catalog.products().filter(it=>it.id in S.rec);
    return r.filter(it=>!r.some(o=>o!==it&&o.name.toLowerCase()===it.name.toLowerCase()&&((o.id[0]==="X"&&it.id[0]!=="X")||(o.id[0]===it.id[0]&&r.indexOf(o)>r.indexOf(it)))));
  }
}
