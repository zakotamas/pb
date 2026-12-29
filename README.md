# PARTYBOX — Live Server demó

## Indítás
1. Csomagold ki a projektet.
2. Nyisd meg a `PARTYBOX` mappát Visual Studio Code-ban.
3. Telepítsd/használd a Live Server bővítményt.
4. Jobb klikk az `index.html` fájlon → **Open with Live Server**.

## Fájlok
- `index.html` — oldal felépítése
- `style.css` — reszponzív megjelenés
- `app.js` — működés, játéklogika és szerkeszthető feladatok

## Játékfeladatok bővítése
Az `app.js` elején keresd a `CONTENT` objektumot. Az egyes játékokhoz tartozó tömbökhöz egyszerűen adj új szövegeket. Például:

```js
five: [
  'Mondj 3 dolgot, amit magaddal vinnél egy űrhajóra!',
  'Nevezz meg 3 kedvenc filmedet!'
]
```

Új játékmód hozzáadásakor a `GAMES` tömbbe kell új kártyát felvenni, a `CONTENT` objektumba pedig a hozzá tartozó kérdéseket, majd a `nextPrompt()` függvényben az adott mód megjelenítését.

## Fontos technikai korlát
Ez a verzió **frontend demó**, amely egy böngészőben működik. A szobakód és QR-kód elkészül, de a Live Server önmagában statikus fájlkiszolgáló: nem tárol közös szobákat, nem szinkronizálja a játékosokat külön telefonok között, és a másik eszközről történő csatlakozás még nincs bekötve.

A valódi, többtelefonos működéshez később közös backend kell (például Firebase vagy Supabase), valós idejű adatkapcsolattal. A QR-kód a jelenlegi demóban a szoba URL-jét tartalmazza; a telefon csak akkor éri el a PC-t, ha a PC és a telefon ugyanazon a hálózaton van, a Live Server pedig a helyi hálózat felől is elérhető. A közös játékállapot ettől még backend nélkül nem fog szinkronizálódni.

A QR-kód könyvtár és a betűtípus CDN-ről töltődik be, ezért ezekhez internetkapcsolat szükséges.
