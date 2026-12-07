"use strict";

/** Settings screen (protected by the PIN). */
class SettingsView extends View {
  render() {
    this.root.innerHTML='<div class="card"><label>Ξανθά (ένα προϊόν ανά γραμμή, με τη σειρά)</label><textarea id="a"></textarea>'+ '<label>Dark (με τη σειρά). Για SHOT με σταθερό βάρος γράψε: <i>Όνομα = βάρος</i></label><textarea id="b"></textarea>'+ '<div class="g3"><div><label>Απόβαρο ξανθά</label><input id="tb" inputmode="decimal"></div><div><label>Dark</label><input id="td" inputmode="decimal"></div><div><label>Ειδικά</label><input id="ts" inputmode="decimal"></div></div>'+ '<label>Προϊόντα με το «Ειδικά» απόβαρο (Dark)</label><input id="sp"><label>Ξανθά με μικρό κουτάκι (απόβαρο όπως τα Dark)</label><input id="sm"></div>'+ '<div class="card"><b>Αντίγραφο λιστών</b><p class="mut">Αντίγραψε τις λίστες για να τις στείλεις σε μένα ή να τις κρατήσεις σε μια σημείωση.</p><div class="row"><button class="btn" id="cb">Αντιγραφή λιστών</button></div></div>'+ '<div class="card"><b>Τελείωσαν παλιότερα (δεν ξαναμπαίνουν)</b><p id="pv" class="mut"></p><div class="row"><button class="btn sec" id="cl">Καθαρισμός</button></div></div>';
    $("#a").value=S.blondTxt;
    $("#b").value=S.darkTxt;
    $("#tb").value=S.tb;
    $("#td").value=S.td;
    $("#ts").value=S.ts;
    $("#sp").value=S.special;
    $("#sm").value=S.small||"";
    const pv=()=> {
      $("#pv").textContent=S.prev.length?S.prev.join(", "):"Κανένα";
    };
    pv();
    [["a","blondTxt"],["b","darkTxt"],["tb","tb"],["td","td"],["ts","ts"],["sp","special"],["sm","small"]].forEach(([id,k])=> {
      $("#"+id).oninput=e=> {
        S[k]=e.target.value;
        save();
      };
    });
    $("#cl").onclick=()=> {
      S.prev=[];
      save();
      pv();
    };
    $("#cb").onclick=async()=> {
      const t="ΞΑΝΘΑ\n"+S.blondTxt+"\n\nDARK\n"+S.darkTxt;
      try {
        await navigator.clipboard.writeText(t);
        $("#cb").textContent="Αντιγράφηκε";
      } catch (e) {
        $("#cb").textContent="Δεν αντιγράφηκε";
      }
    };
  }
}
