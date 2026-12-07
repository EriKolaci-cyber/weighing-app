# Product Weighing App – Test cases

Manual test cases. Fill in the Status column (Pass / Fail) and add notes or bug reports under `docs/BUG_REPORTS.md` while you run them.

| ID | Area | Steps | Expected result | Status |
|---|---|---|---|---|
| TC-01 | Weighing | Enter gross weight 500 for a product with 38 g tare and press Καταγραφή | Net weight 462 g is recorded and the next product is shown | Not run |
| TC-02 | Input | Enter a weight with a decimal comma (e.g. 500,5) | Value is accepted and net weight is calculated correctly | Not run |
| TC-03 | Input | Press Καταγραφή with an empty field | Nothing is recorded, or a clear message is shown | Not run |
| TC-04 | Input | Enter 0, a negative number and a very large number | App handles invalid values without breaking the list | Not run |
| TC-05 | Flow | Complete both product lists (Ξανθά and Dark) | Progress counter reaches the end and the final list is available | Not run |
| TC-06 | Extras | Add an extra product with name and gross weight | Extra product appears in the final list | Not run |
| TC-07 | Final list | Open Τελική λίστα and copy it | List shows all recorded products with net weights; copy puts the text on the clipboard | Not run |
| TC-08 | Telegram | Send the final list | Message "Στάλθηκε στο Telegram ✓" appears and the demo group receives a message starting with "Demo" | Not run |
| TC-09 | Telegram | Disconnect from the internet and send | A clear "not sent" message is shown; data is not lost | Not run |
| TC-10 | Settings | Open Ρυθμίσεις with the wrong PIN, then with 1234 | Wrong PIN is rejected; correct PIN opens the settings | Not run |
| TC-11 | Persistence | Record weights and reload the page | Recorded data is still there | Not run |
| TC-12 | History | Check product history after several days of data | Previous values are shown and the difference from the last weighing is correct | Not run |
| TC-13 | Responsive | Use a 390 px wide screen | All buttons are reachable and text is readable | Not run |
