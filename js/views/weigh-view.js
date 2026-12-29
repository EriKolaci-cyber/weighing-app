"use strict";

/** Weighing screen: record the gross weight of each product, with fruit counters and order buttons. */
class WeighView extends View {
  render() {
    const all=Catalog.activeProducts().length,pend=pending(),cur=pend[0];
    let h="";
    if (!all) {
      this.root.innerHTML='<div class="card">Πρώτα βάλε τις λίστες προϊόντων στις <b>Ρυθμίσεις</b>.</div>';
      return;
    }
    if (!cur) {
      h='<div class="card main"><h2>Τελείωσαν όλα</h2><p class="mut">Δες την τελική λίστα.</p></div>';
    }  else {
      const tare=tareFor(cur),done=all-pend.length;
      h='<div class="card main"><div class="mut">'+(cur.g==="B"?"Ξανθά":"Dark")+" · "+(done+1)+" από "+all+'</div><h2>'+esc(cur.name)+'</h2><div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="'+all+'" aria-valuenow="'+done+'" aria-label="Πρόοδος"><i style="width:'+done/all*100+'%"></i></div>';
      if (cur.fixed!==null) {
        h+='<p>Σταθερό βάρος: <b>'+fmt(cur.fixed)+' γρ.</b></p><div class="row"><button class="btn" id="okfix">Καταγραφή</button><button class="btn sec" id="end">Τελείωσε</button></div>';
      } else {
        h+=ScaleDial.markup(tare)+'<label for="g">Μικτό βάρος ζυγαριάς (γρ.)</label><input class="big" id="g" inputmode="decimal" autocomplete="off" placeholder="0">'+ '<div class="net" id="net" role="status"></div>'+ '<div class="row"><button class="btn" id="ok">Καταγραφή</button><button class="btn sec" id="end">Τελείωσε</button></div>';
      }
      h+='</div>';
    }
    const recd=shown();
    if (recd.length||S.fin.length||S.hist.length) {
      h+='<div class="card"><b>Μέχρι τώρα</b><ul>'+recd.map(it=>'<li>'+esc(it.name)+' — '+fmt(S.rec[it.id])+' γρ.</li>').join("")+'</ul>'+ (S.fin.length?'<p class="mut">Τελείωσε: '+S.fin.map(f=>esc(f.name)).join(", ")+'</p>':"")+ '<div class="row"><button class="btn sec" id="undo">Αναίρεση τελευταίου</button></div></div>';
    }
    h+=this.fruitCard();
    h+='<div class="card"><b>+ Έξτρα προϊόν</b><label for="eg">Κατηγορία</label><select id="eg"><option value="B">Ξανθά</option><option value="D">Dark</option></select><label for="en">Όνομα</label><input id="en" autocomplete="off"><label for="ew">Μικτό βάρος (γρ.)</label><input id="ew" inputmode="decimal" autocomplete="off"><div class="net" id="enet"></div><div class="row"><button class="btn" id="eadd">Καταγραφή έξτρα</button></div></div>';
    h=this.orderCard()+h;
    this.root.innerHTML=h;
    this.bindFruit();
    const eg=$("#eg"),en=$("#en"),ew=$("#ew"),enet=$("#enet");
    const ecalc=()=> {
      const v=num(ew.value);
      if (isNaN(v)) {
        enet.textContent="";
        return null;
      }
      const n=v-tareFor({
        g:eg.value,name:en.value
      });
      enet.innerHTML=this.weightError(n)||"Καθαρό: "+fmt(n)+" γρ.";
      return n;
    };
    ew.oninput=ecalc;
    en.oninput=ecalc;
    eg.onchange=ecalc;
    $("#eadd").onclick=()=> {
      const name=en.value.trim(),n=ecalc();
      if (!name) {
        enet.innerHTML='<span class="err">Γράψε όνομα προϊόντος</span>';
        return;
      }
      if (n===null||!(n>=0))return;
      // Weighing a product again brings it back to the daily list.
      S.prev=S.prev.filter(p=>p.toLowerCase()!==name.toLowerCase());
      const ex=items().find(it=>it.g===eg.value&&it.fixed===null&&it.name.toLowerCase()===name.toLowerCase());
      if (ex) {
        S.hist.push({
          t:"o",id:ex.id,old:S.rec[ex.id]
        });
        S.rec[ex.id]=n;
        save();
        render();
        return;
      }
      const key=eg.value==="B"?"blondTxt":"darkTxt",id=eg.value+"|"+name;
      S[key]=(S[key].trim()?S[key].replace(/\s+$/,"")+"\n":"")+name;
      S.rec[id]=n;
      S.hist.push({
        t:"n",id,key,name
      });
      save();
      render();
    };
    if (!cur)return;
    const tare=tareFor(cur);
    const rec=net=> {
      S.rec[cur.id]=net;
      S.hist.push({
        t:"r",id:cur.id
      });
      save();
      render();
    };
    if (cur.fixed!==null) {
      $("#okfix").onclick=()=>rec(cur.fixed);
    }  else {
      const g=$("#g"),net=$("#net"),dial=new ScaleDial($("#dial"));
      const calc=()=> {
        const v=num(g.value);
        dial.update(v,tare);
        if (isNaN(v)) {
          net.textContent="";
          return null;
        }
        const n=v-tare;
        net.innerHTML=this.weightError(n);
        return n;
      };
      g.oninput=calc;
      const go=()=> {
        const n=calc();
        if (n===null||!(n>=0))return;
        rec(n);
      };
      $("#ok").onclick=go;
      g.onkeydown=e=> {
        if (e.key==="Enter")go();
      };
      g.focus();
    }
    $("#end").onclick=()=> {
      if (cur.g==="D") {
        const ls=S.darkTxt.split("\n");
        const i=ls.findIndex(l=> {
          const p=parse(l,"D")[0];
          return p&&p.name===cur.name;
        });
        if (i>=0) {
          const line=ls[i];
          ls.splice(i,1);
          S.darkTxt=ls.join("\n");
          S.hist.push({
            t:"d",line,i
          });
        }
        save();
        render();
        return;
      }
      S.fin.push({
        id:cur.id,name:cur.name
      });
      S.hist.push({
        t:"f",id:cur.id
      });
      save();
      render();
    };
    const u=$("#undo");
    if (u)u.onclick=undo;
  }

  /** Error markup for a net weight, or an empty string when it is valid. */
  weightError(net) {
    if (isNaN(net))return'<span class="err">Έλεγξε το απόβαρο στις Ρυθμίσεις</span>';
    return net<0?'<span class="err">Μικρότερο από το απόβαρο</span>':"";
  }

  undo() {
    const h=S.hist.pop();
    if (!h)return;
    if (h.t==="r")delete S.rec[h.id];
    else if (h.t==="x") {
      delete S.rec[h.id];
      S.extras=S.extras.filter(e=>e.id!==h.id);
    } else if (h.t==="o") {
      if (h.old===undefined)delete S.rec[h.id];
      else S.rec[h.id]=h.old;
    } else if (h.t==="n") {
      delete S.rec[h.id];
      const ls=S[h.key].split("\n"),i=ls.findIndex(l=>cl(l).toLowerCase()===h.name.toLowerCase());
      if (i>=0)ls.splice(i,1);
      S[h.key]=ls.join("\n");
    } else if (h.t==="d") {
      const ls=S.darkTxt.split("\n");
      ls.splice(h.i,0,h.line);
      S.darkTxt=ls.join("\n");
    } else S.fin=S.fin.filter(f=>f.id!==h.id);
    save();
    render();
  }

  fruitInner() {
    const f=S.fruit||{};
    const yn=(k,v)=>'<div class="row" style="margin:6px 0"><button class="btn'+(v==="Ναι"?"":" sec")+'" data-k="'+k+'" data-v="Ναι">Ναι</button><button class="btn'+(v==="Όχι"?"":" sec")+'" data-k="'+k+'" data-v="Όχι">Όχι</button></div>';
    const nm=(id,l,v)=>'<label for="'+id+'">'+l+'</label><input id="'+id+'" inputmode="numeric" value="'+esc(v||"")+'" placeholder="0" autocomplete="off">';
    let h='<div class="card"><b>Φρούτ μπολ</b><label>Έχει φρούτα έτοιμα;</label>'+yn("fr",f.fr);
    if (f.fr==="Ναι")h+=nm("rana","Έτοιμοι ανανάδες (πόσοι)",f.rana)+nm("rgr","Έτοιμα γκρέιπφρουτ (πόσα)",f.rgr);
    if (f.fr==="Όχι") {
      h+='<label>Πετάξαμε φρούτα;</label>'+yn("th",f.th);
      if (f.th==="Ναι")h+=nm("tana","Πετάχτηκαν ανανάδες (πόσοι)",f.tana)+nm("tgr","Πετάχτηκαν γκρέιπφρουτ (πόσα)",f.tgr);
      h+='<label>Έχουμε άλλα, που δεν είναι έτοιμα;</label>'+yn("nr",f.nr);
      if (f.nr==="Ναι")h+=nm("nana","Όχι έτοιμοι ανανάδες (πόσοι)",f.nana)+nm("ngr","Όχι έτοιμα γκρέιπφρουτ (πόσα)",f.ngr);
    }
    return h+'</div>';
  }

  fruitCard() {
    return'<div id="fruit">'+this.fruitInner()+'</div>';
  }

  bindFr() {
    const c=$("#fruit");
    if (!c)return;
    if (!S.fruit)S.fruit={};
    c.querySelectorAll("button[data-k]").forEach(b=> {
      b.onclick=()=> {
        S.fruit[b.dataset.k]=b.dataset.v;
        save();
        c.innerHTML=this.fruitInner();
        this.bindFr();
      };
    });
    ["rana","rgr","tana","tgr","nana","ngr"].forEach(id=> {
      const e=$("#"+id);
      if (e)e.oninput=()=> {
        S.fruit[id]=e.value;
        save();
      };
    });
  }

  orderCard() {
    const f=S.first==="D"?"D":"B";
    return'<div class="row" style="margin:0 0 12px"><button class="btn'+(f==="B"?"":" sec")+'" id="ob">Ξεκινά με ξανθά</button><button class="btn'+(f==="D"?"":" sec")+'" id="od">Ξεκινά με Dark</button></div>';
  }

  bindFruit() {
    [["ob","B"],["od","D"]].forEach(([id,v])=> {
      const e=$("#"+id);
      if (e)e.onclick=()=> {
        S.first=v;
        save();
        render();
      };
    });
    if (!S.fruit)S.fruit={};
    this.bindFr();
  }

  bake() {
    const upd=(txt,g)=>txt.split("\n").map(l=> {
      if (!l.trim()||l.includes("="))return l;
      const nm=cl(l);
      const id=g+"|"+nm;
      return id in S.rec?nm+" — "+fmt(S.rec[id])+" γρ.":l;
    }).join("\n");
    S.blondTxt=upd(S.blondTxt,"B");
    S.darkTxt=upd(S.darkTxt,"D");
  }
}
