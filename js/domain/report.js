"use strict";

/** Builds the final list that is copied or sent to Telegram. */
class Report {
  static fruitLines() {
    const f=S.fruit||{};
    const L=[];
    const q=(a,g)=>"ανανάς: "+(a||0)+", γκρέιπφρουτ: "+(g||0);
    const yn=(v,a,g)=>v==="Ναι"?"ναι — "+q(a,g):v==="Όχι"?"όχι":"δεν συμπληρώθηκε";
    L.push("Έτοιμα φρούτα: "+yn(f.fr,f.rana,f.rgr));
    if (f.fr==="Όχι") {
      L.push("Πετάξαμε φρούτα: "+yn(f.th,f.tana,f.tgr));
      L.push("Άλλα, όχι έτοιμα: "+yn(f.nr,f.nana,f.ngr));
    }
    return L;
  }

  static finalParts() {
    const d=new Date().toLocaleDateString("el-GR");
    const rows=g=>shown().filter(it=>it.g===g).map(it=>it.name+" — "+fmt(S.rec[it.id])+" γρ.");
    const fin=S.fin.filter(x=>String(x.id).startsWith("B|")).map(x=>x.name);
    const f=S.fruit||{};
    const hasF=!!(f.fr||f.th||f.nr);
    const rows2=g=>shown().filter(it=>it.g===g).map(it=> {
      let s=it.name+" — "+fmt(S.rec[it.id])+" γρ.";
      const pv=prevW(it);
      if (typeof pv==="number"&&!isNaN(pv)) {
        const df=S.rec[it.id]-pv;
        if (Math.abs(df)>=40)s+=" ("+(df>0?"+":"")+fmt(df)+")";
      }
      return s;
    });
    const b=rows2("B"),dk=rows2("D");
    const l=[];
    if (b.length||fin.length) {
      l.push("Ξανθά",...b);
      if (fin.length)l.push("","Τελείωσε: "+fin.join(", "));
    }
    if (dk.length) {
      if (l.length)l.push("");
      l.push("Dark",...dk);
    }
    if (hasF) {
      if (l.length)l.push("");
      l.push("Φρούτ μπολ:",...fruitLines());
    }
    if (!l.length)return [];
    l.push("","Ημερομηνία: "+d);
    return [l.join("\n")];
  }

  static finalText() {
    return Report.finalParts().join("\n\n");
  }
}
