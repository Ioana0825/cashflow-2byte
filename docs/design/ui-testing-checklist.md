
# CashFlow – UI Testing Checklist

**Project:** ASSIST – CashFlow Application
**Author:** Cezara
**Version:** 1.0
**Status:** Pending Testing

## 1. Objective

Verificarea funcționalității, aspectului vizual,
securității și adaptabilității interfeței CashFlow.

## 2. Authentication Testing

- [ ] AUTH-01 – Înregistrare cu date valide.
- [ ] AUTH-02 – Înregistrare cu email invalid.
- [ ] AUTH-03 – Înregistrare cu email deja existent.
- [ ] AUTH-04 – Înregistrare cu parolă prea scurtă.
- [ ] AUTH-05 – Autentificare cu date corecte.
- [ ] AUTH-06 – Autentificare cu parolă greșită.
- [ ] AUTH-07 – Validarea câmpurilor necompletate.
- [ ] AUTH-08 – Redirecționare către Dashboard.
- [ ] AUTH-09 – Deconectarea utilizatorului.
- [ ] AUTH-10 – Blocarea accesului neautentificat.

## 3. Dashboard Testing

- [ ] DASH-01 – Afișarea veniturilor totale.
- [ ] DASH-02 – Afișarea cheltuielilor totale.
- [ ] DASH-03 – Calcularea corectă a soldului.
- [ ] DASH-04 – Actualizarea valorilor financiare.
- [ ] DASH-05 – Afișarea tranzacțiilor recente.
- [ ] DASH-06 – Afișarea graficelor financiare.
- [ ] DASH-07 – Gestionarea lipsei tranzacțiilor.

## 4. Transaction Testing

- [ ] TR-01 – Adăugarea unui venit.
- [ ] TR-02 – Adăugarea unei cheltuieli.
- [ ] TR-03 – Editarea unei tranzacții.
- [ ] TR-04 – Ștergerea unei tranzacții.
- [ ] TR-05 – Confirmarea înainte de ștergere.
- [ ] TR-06 – Anularea operației de ștergere.
- [ ] TR-07 – Respingerea valorilor negative.
- [ ] TR-08 – Respingerea valorii zero.
- [ ] TR-09 – Validarea câmpurilor obligatorii.
- [ ] TR-10 – Actualizarea istoricului.
- [ ] TR-11 – Persistența datelor după refresh.
- [ ] TR-12 – Afișarea corectă a datei și categoriei.

## 5. Financial Calculation Testing

### Test Scenario

| Operation | Amount | Expected Balance |
|---|---|---|
| Initial Balance | 0 | 0 |
| Add Income | 5000 | 5000 |
| Add Expense | 1200 | 3800 |
| Add Expense | 300 | 3500 |
| Edit Expense from 300 to 500 | 500 | 3300 |
| Delete Expense of 1200 | 1200 | 4500 |

### Verification

- [ ] CALC-01 – Calcularea veniturilor totale.
- [ ] CALC-02 – Calcularea cheltuielilor totale.
- [ ] CALC-03 – Calcularea soldului.
- [ ] CALC-04 – Recalcularea după editare.
- [ ] CALC-05 – Recalcularea după ștergere.

## 6. Visual Design Testing

- [ ] UI-01 – Respectarea paletei Black & Gold.
- [ ] UI-02 – Utilizarea consecventă a fonturilor.
- [ ] UI-03 – Alinierea corectă a componentelor.
- [ ] UI-04 – Aspectul uniform al butoanelor.
- [ ] UI-05 – Aspectul uniform al formularelor.
- [ ] UI-06 – Contrastul dintre text și fundal.
- [ ] UI-07 – Evidențierea veniturilor și cheltuielilor.
- [ ] UI-08 – Afișarea stărilor Hover și Focus.
- [ ] UI-09 – Respectarea designului propus.

## 7. Responsive Design Testing

| Device | Screen Width | Status |
|---|---|---|
| Mobile | 375 px | Pending |
| Mobile | 390 px | Pending |
| Tablet | 768 px | Pending |
| Laptop | 1366 px | Pending |
| Desktop | 1920 px | Pending |

- [ ] RES-01 – Navigarea funcționează pe mobil.
- [ ] RES-02 – Formularele sunt complet vizibile.
- [ ] RES-03 – Cardurile financiare se adaptează.
- [ ] RES-04 – Tranzacțiile sunt afișate corect.
- [ ] RES-05 – Nu există derulare orizontală inutilă.
- [ ] RES-06 – Butoanele sunt accesibile pe mobil.

## 8. Error Handling Testing

- [ ] ERR-01 – Mesaje pentru date invalide.
- [ ] ERR-02 – Mesaje pentru autentificare eșuată.
- [ ] ERR-03 – Gestionarea erorilor de server.
- [ ] ERR-04 – Gestionarea lipsei conexiunii.
- [ ] ERR-05 – Afișarea stării Loading.
- [ ] ERR-06 – Afișarea stării Empty.
- [ ] ERR-07 – Confirmarea operațiilor reușite.

## 9. Security Testing

- [ ] SEC-01 – Accesul la paginile private necesită autentificare.
- [ ] SEC-02 – Utilizatorii văd doar propriile tranzacții.
- [ ] SEC-03 – Accesul la tranzacțiile altui cont este respins.
- [ ] SEC-04 – Parolele nu sunt afișate în clar.
- [ ] SEC-05 – Deconectarea elimină cookie-ul de autentificare.
- [ ] SEC-06 – Încercările repetate de autentificare sunt limitate.

## 10. Accessibility Testing

- [ ] ACC-01 – Navigarea folosind tastatura.
- [ ] ACC-02 – Etichete clare pentru formulare.
- [ ] ACC-03 – Indicator Focus vizibil.
- [ ] ACC-04 – Contrast adecvat.
- [ ] ACC-05 – Mesaje de eroare ușor de înțeles.
- [ ] ACC-06 – Informațiile nu depind exclusiv de culoare.

## 11. Optional Features Testing

Se testează doar funcționalitățile implementate.

- [ ] OPT-01 – Filtrarea după categorie.
- [ ] OPT-02 – Filtrarea după perioadă.
- [ ] OPT-03 – Sortarea tranzacțiilor.
- [ ] OPT-04 – Exportul CSV.
- [ ] OPT-05 – Graficele pe categorii.
- [ ] OPT-06 – Situația financiară lunară.
- [ ] OPT-07 – Culorile asociate categoriilor.

## 12. Browser Compatibility

| Browser | Status |
|---|---|
| Google Chrome | Pending |
| Microsoft Edge | Pending |
| Mozilla Firefox | Pending |
| Safari | Pending |

## 13. Bug Report Template

- Bug ID:
- Page:
- Browser:
- Device:
- Steps to reproduce:
- Expected result:
- Actual result:
- Severity:
- Screenshot:
- Status:

## 14. Test Results

| Status | Meaning |
|---|---|
| Pending | Test neefectuat |
| Passed | Test efectuat cu succes |
| Failed | Test efectuat cu erori |
| Blocked | Test blocat |
| Not Applicable | Test neaplicabil |

## 15. Related Documentation

- [Style Guide](style-guide.md)
- [UI Mockups](mockups/README.md)
- [UI Functional Specification](ui-functional-specification.md)
- [Project README](../../README.md)

## 16. Conclusion

Acest document reprezintă planul de verificare
a interfeței CashFlow înainte de livrarea finală.

Rezultatele vor fi completate după executarea
efectivă a testelor.
