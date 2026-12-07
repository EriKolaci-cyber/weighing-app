"use strict";

/** PIN prompt shown before the settings. */
class PinView extends View {
  render() {
    this.root.innerHTML='<div class="card"><b>Ρυθμίσεις</b><label>Κωδικός</label><input id="pin" type="password" inputmode="numeric" autocomplete="off"><div class="net err" id="pe"></div><div class="row"><button class="btn" id="pk">Άνοιγμα</button></div></div>';
    const go=()=> {
      if ($("#pin").value===SETTINGS_PIN) {
        unlocked=true;
        render();
      } else {
        $("#pe").textContent="Λάθος κωδικός";
        $("#pin").value="";
      }
    };
    $("#pk").onclick=go;
    $("#pin").onkeydown=e=> {
      if (e.key==="Enter")go();
    };
    $("#pin").focus();
  }
}
