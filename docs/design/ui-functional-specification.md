
# CashFlow – UI Functional Specification

**Project:** ASSIST – CashFlow Application  
**Author:** Cezara  
**Version:** 1.0  
**Design:** Black & Gold  
**Status:** Proposed Specification

## 1. Objective

Acest document descrie comportamentul funcțional al
interfeței CashFlow și modul în care utilizatorul
interacționează cu aplicația.

## 2. Login Page

### UI Components

- CashFlow Logo
- Email Input
- Password Input
- Login Button
- Register Link

### Functional Requirements

- Utilizatorul introduce adresa de email și parola.
- Câmpurile obligatorii sunt validate.
- În timpul autentificării se afișează un Loading State.
- Autentificarea reușită redirecționează utilizatorul către Dashboard.
- Datele incorecte generează un mesaj de eroare.

### API Integration

POST /api/auth/login

### Acceptance Criteria

- Autentificarea funcționează cu date valide.
- Datele invalide generează mesaje corespunzătoare.
- Utilizatorul neautentificat nu poate accesa Dashboard.

## 3. Register Page

### UI Components

- Email Input
- Password Input
- Register Button
- Login Link

### Functional Requirements

- Utilizatorul poate crea un cont nou.
- Adresa de email trebuie să fie validă.
- Parola trebuie să conțină minimum 8 caractere,
  cel puțin o literă și o cifră.
- Emailurile deja înregistrate generează un mesaj de eroare.
- Înregistrarea reușită autentifică utilizatorul.

### API Integration

POST /api/auth/register

### Acceptance Criteria

- Contul este creat cu date valide.
- Parolele invalide sunt respinse.
- Emailurile duplicate nu sunt acceptate.

## 4. Dashboard Page

### UI Components

- Navigation Menu
- Total Income Card
- Total Expenses Card
- Current Balance Card
- Recent Transactions
- Add Transaction Button

### Functional Requirements

- Afișarea veniturilor totale.
- Afișarea cheltuielilor totale.
- Afișarea soldului curent.
- Actualizarea valorilor după modificarea tranzacțiilor.
- Afișarea celor mai recente tranzacții.

### Financial Calculation

Current Balance = Total Income - Total Expenses

### API Integration

- GET /api/summary
- GET /api/transactions

### Acceptance Criteria

- Valorile financiare sunt calculate corect.
- Datele afișate aparțin utilizatorului autentificat.
- Lipsa tranzacțiilor este gestionată prin Empty State.

## 5. Transactions Page

### UI Components

- Transaction List
- Add Transaction Button
- Edit Button
- Delete Button
- Transaction Form
- Confirmation Modal

### Transaction Fields

| Field | Description |
|---|---|
| Type | Income sau Expense |
| Amount | Valoarea tranzacției |
| Category | Categoria tranzacției |
| Date | Data tranzacției |
| Description | Descrierea tranzacției |

### Functional Requirements

- Adăugarea unei tranzacții.
- Editarea unei tranzacții existente.
- Ștergerea unei tranzacții.
- Confirmarea înainte de ștergere.
- Validarea valorilor introduse.
- Actualizarea listei după fiecare operație.

### API Integration

- GET /api/transactions
- POST /api/transactions
- PUT /api/transactions/{id}
- DELETE /api/transactions/{id}

### Acceptance Criteria

- Tranzacțiile valide sunt salvate.
- Valorile negative sau zero sunt respinse.
- Modificările sunt reflectate în Dashboard.
- Utilizatorul poate modifica doar propriile tranzacții.

## 6. Navigation and Logout

### Functional Requirements

- Navigare între Dashboard și Transactions.
- Acces protejat la paginile private.
- Afișarea paginii Login pentru utilizatorii neautentificați.
- Posibilitatea de deconectare.

### API Integration

- GET /api/auth/me
- POST /api/auth/logout

## 7. UI States

| State | Description |
|---|---|
| Default State | Afișarea normală a interfeței |
| Loading State | Încărcarea datelor |
| Empty State | Lipsa tranzacțiilor |
| Success State | Confirmarea unei operații |
| Error State | Afișarea unui mesaj de eroare |
| Disabled State | Dezactivarea temporară a unui control |

## 8. Error Handling

| HTTP Status | UI Behaviour |
|---|---|
| 400 | Afișarea erorilor de validare |
| 401 | Solicitarea autentificării |
| 404 | Mesaj pentru resursa indisponibilă |
| 409 | Mesaj pentru email deja înregistrat |
| 429 | Mesaj pentru prea multe încercări |
| 500 | Mesaj general de eroare |

## 9. Responsive Design

### Desktop

- Navigation Menu
- Financial Cards afișate pe același rând
- Transaction List extinsă

### Tablet

- Componente adaptate dimensiunii ecranului
- Navigare compactă

### Mobile

- Financial Cards afișate vertical
- Formulare adaptate ecranului
- Butoane ușor de utilizat
- Fără derulare orizontală inutilă

## 10. Accessibility

- Contrast adecvat între text și fundal.
- Etichete clare pentru câmpurile formularelor.
- Navigare folosind tastatura.
- Focus State vizibil.
- Mesaje de eroare ușor de înțeles.
- Valorile financiare nu sunt diferențiate exclusiv prin culoare.

## 11. Optional Features

- Category Filtering
- Date Filtering
- Transaction Sorting
- CSV Export
- Category Charts
- Monthly Summary
- Category Color Coding

Aceste funcționalități vor fi evaluate și integrate
în funcție de prioritățile proiectului.

## 12. Technology Integration

- Frontend: React 19 + Vite
- Backend: Python + FastAPI
- Database: PostgreSQL
- Authentication: JWT and httpOnly Cookies
- Styling: CSS

## 13. Design Resources

- [Style Guide](style-guide.md)
- [UI Mockups](mockups/README.md)
- [Visual Mockups](mockups/cashflow-mockups.png)
- [Project Documentation](../../README.md)

## 14. Expected Outcome

O interfață elegantă, intuitivă, responsive și sigură,
care permite gestionarea eficientă a veniturilor și
cheltuielilor personale.

Documentul definește comportamentul propus al
interfeței și criteriile de acceptare, fără a confirma
că toate funcționalitățile sunt deja implementate.
