# TuningTalálkozó - Product Requirements Document

## Eredeti Projekt Cél
Egy teljes értékű, Facebook-jellegű, reszponzív autós közösségi webplatform létrehozása, admin panellel, tárca rendszerrel, manuális fizetés jóváhagyással, kiemelt hirdetési rendszerrel, Messenger-szerű chat funkcióval, reakció + komment rendszerrel.

## Főbb Követelmények
- **Architektúra:** Backend (FastAPI) + Frontend (React), JWT hitelesítés, szerepkör alapú jogosultságkezelés.
- **Hozzáférés:** Csak bejelentkezett felhasználók láthatják a tartalmat.
- **Felhasználói rendszer:** Regisztráció, email megerősítés, profil kezelés.
- **Ismerős rendszer:** Jelölés, elfogadás, elutasítás, értesítések.
- **Bejegyzés rendszer:** Szöveges bejegyzések kép csatolási lehetőséggel.
- **Reakció és Komment rendszer:** Bejegyzésekhez kapcsolódóan.
- **Esemény rendszer:** Admin jóváhagyással, RSVP funkcióval.
- **Tárca és Fizetési rendszer:** Fix csomagok, manuális jóváhagyás.
- **Kiemelt Hirdetések:** Tárcából fizethető kiemelés.
- **Chat:** Messenger-szerű, felugró ablakos chat.
- **Admin Panel:** Teljes körű menedzsment.

---

## Implementált Funkciók

### 2025-03-03 - Ismerős jelölés javítás
- ✅ Ha már ismerősök vagytok, nem lehet újra jelölni
- ✅ Keresési eredményekben megjelenik az ismerősségi státusz (self/pending/accepted/none)
- ✅ Frontend komponens frissítve: "Ismerős" badge zölden, "Függőben" sárga badge, "+" gomb csak idegeneknek
- ✅ **Profil oldalon is látszik az ismerősségi státusz** (zöld "Ismerős" badge, sárga "Függőben" badge, vagy narancssárga "Ismerős jelölés" gomb)
- ✅ Új backend végpont: `/api/friends/status/{target_user_id}` az ismerősségi státusz lekérdezésére

### 2025-03-03 - Chat és Email megerősítés
- ✅ Chat üzenetek megőrződnek az adatbázisban (messages collection)
- ✅ Resend API kulcs beállítva az email küldéshez
- ✅ Email megerősítés nélkül nem lehet bejelentkezni
- ✅ Email megerősítési link átirányít a login oldalra sikeres üzenettel
- ✅ Admin panel: email megerősítési státusz megjelenik minden felhasználónál
- ✅ Admin panel: "Megerősít" gomb manuális email megerősítéshez

### Korábban implementált
- ✅ Felhasználói regisztráció és bejelentkezés (JWT)
- ✅ Email megerősítés (Resend integration - email küldés implementálva)
- ✅ Facebook-szerű profiloldal (borítókép, profilkép, bio)
- ✅ Bejegyzések létrehozása és megjelenítése
- ✅ Események létrehozása admin jóváhagyással
- ✅ Lejárt események automatikus törlése (apscheduler)
- ✅ Tárca rendszer egyenleg megjelenítéssel
- ✅ Admin panel
- ✅ Alapvető chat funkció
- ✅ Felhasználó kereső
- ✅ Ismerős kérések és értesítések
- ✅ Reakció rendszer (like)
- ✅ Komment rendszer

---

## Prioritizált Backlog

### P1 - Fontos
- [ ] Chat keresőmező szűrési logikájának implementálása

### P2 - Későbbi
- [ ] Esemény RSVP ("Ott leszek" / "Nem leszek ott")
- [ ] Kiemelt bejegyzések vizuális megkülönböztetése
- [ ] Chat fejlesztések (gépelési indikátor, képküldés)

### P3 - Refaktorálás
- [ ] server.py felbontása modulokra
- [ ] Nagy frontend komponensek bontása

---

## Teszt Felhasználók
- **tesztelo1@test.hu / jelszo123** - Verified user
- **tesztelo2@test.hu / jelszo123** - Verified user (tesztelo1 ismerőse)
- **admin@tuning.hu** - Admin felhasználó

---

## Technikai Stack
- **Backend:** FastAPI, Python, MongoDB (motor), JWT, WebSockets (python-socketio), apscheduler
- **Frontend:** React, Tailwind CSS, Shadcn/UI, React Router, Axios, Sonner
- **Email:** Resend API
