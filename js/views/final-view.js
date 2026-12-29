"use strict";

/** Final list screen: review, copy and send the list. */
class FinalView extends View {
  render() {
    const t=finalText();
    this.root.innerHTML=(t?finalParts().map(p=>'<div class="card"><pre>'+esc(p)+'</pre></div>').join(""):'<div class="card"><span class="mut">Δεν έχει καταγραφεί τίποτα ακόμα.</span></div>')+'<div class="row"><button class="btn" id="cp">Αντιγραφή</button></div><div class="row"><button class="btn" id="sd">Αποστολή</button></div><div class="mut" id="sm2" role="status"></div>'+ '<div class="card" style="margin-top:12px"><div class="mut">Όταν τελειώσεις τη μέρα: τα προϊόντα που τελείωσαν δεν θα ξαναμπούν σε επόμενες ζυγίσεις.</div>'+ '<div class="row"><button class="btn sec" id="nd">'+(armed?"Σίγουρα; Πάτα ξανά":"Νέα ζύγιση / νέα ημέρα")+'</button></div></div>';
    $("#cp").onclick=async()=> {
      try {
        await navigator.clipboard.writeText(t);
        $("#cp").textContent="Αντιγράφηκε";
      } catch (e) {
        const r=document.createRange();
        const n=this.root.querySelector("pre");
        if (n) {
          r.selectNodeContents(n);
          const s=getSelection();
          s.removeAllRanges();
          s.addRange(r);
        }
        $("#cp").textContent="Επιλέχθηκε — αντίγραψέ το";
      }
    };
    const msg=m=> {
      $("#sm2").textContent=m;
    };
    $("#sd").onclick=async()=> {
      if (!t) {
        msg("Δεν υπάρχει τίποτα να σταλεί.");
        return;
      }
      if (telegram.mode==="disabled") {
        msg("Demo: η αποστολή στο Telegram είναι απενεργοποιημένη. Χρησιμοποίησε την Αντιγραφή.");
        return;
      }
      msg("Αποστολή…");
      $("#sd").disabled=true; // a second tap must not send the list twice
      try {
        const r=await telegram.sendParts(finalParts());
        msg(r.ok?"Στάλθηκε στο Telegram ✓"+(r.chatChanged?" (νέο chat id: "+r.chatId+")":""):"Δεν στάλθηκε: "+(r.description||"άγνωστο σφάλμα"));
      } catch (e) {
        msg("Δεν στάλθηκε: "+(e&&e.message?e.message:"σφάλμα δικτύου"));
      } finally {
        if ($("#sd"))$("#sd").disabled=false;
      }
    };
    $("#nd").onclick=()=> {
      if (!armed) {
        armed=true;
        viewF();
        return;
      }
      const p=new Set(S.prev);
      S.fin.forEach(f=>p.add(f.name));
      S.prev=[...p];
      bake();
      shown().forEach(it=> {
        S.last[it.name.toLowerCase()]=S.rec[it.id];
      });
      S.rec={};
      S.hist=[];
      S.fin=[];
      S.extras=[];
      S.fruit={};
      save();
      armed=false;
      setTab("w");
    };
  }
}
