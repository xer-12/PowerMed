# PowerMed System - How to Run

Ito ang step-by-step guide kung paano patakbuhin ang PowerMed Inventory and Sales System sa computer mo o sa client mo.

## 1. Mga Kailangang I-install (First-time only)
Bago mapatakbo ang system, siguraduhin na naka-install ang **Node.js** sa computer ng gagamit.
- Download at i-install ang Node.js dito: [https://nodejs.org/](https://nodejs.org/) (Piliin ang "LTS" version).

## 2. Paano Buksan ang Project
1. Buksan ang **VS Code** (Visual Studio Code).
2. I-click ang `File` > `Open Folder...` tapos piliin ang **PowerMed** project folder (siguraduhing nasa loob ka ng folder na may `package.json`).
3. Buksan ang Terminal sa loob ng VS Code: I-click sa taas ang `Terminal` > `New Terminal` (o gamitin ang keyboard shortcut na `Ctrl` + `\``).

## 3. Initial Setup (Isang beses lang gagawin bawat computer)
Kung unang beses palang bubuksan ang system sa isang bagong computer, kailangan munang i-install ang mga package na nagpapagana dito.
Sa terminal, i-type ang command na ito at i-press ang Enter:
```bash
npm install
```
*Hintayin itong matapos mag-download ng mga files (aabutin ng ilang segundo o minuto depende sa internet).*

## 4. Paano Patakbuhin ang System (Pang-araw-araw na paggamit)
Para buksan nang sabay ang Database Server (Backend) at ang mismong Website (Frontend), i-type ang command na ito sa terminal at i-press ang Enter:
```bash
npm run dev:all
```
Kapag umandar na, makikita mo sa terminal na may nakasulat na:
- `Backend server running on http://localhost:3000`
- `Local: http://localhost:5173/` (o minsan 5174).

> [!WARNING]
> **WAG ISASARA ANG TERMINAL O ANG VS CODE NA ITO!** 
> Kapag isinara mo ito, mamatay ang system at ang database, at hindi maglo-load ang website (magiging blank screen). Hayaan mo lang itong nakabukas o naka-minimize sa background habang ginagamit mo ang system.

## 5. Paano Gamitin sa Browser
1. Buksan ang Google Chrome, Microsoft Edge, o kahit anong web browser.
2. Sa address bar (sa itaas), i-type ang link na ibinigay ng terminal:
   `http://localhost:5173` (Kung ginagamit na ang port 5173, baka maging `5174`. Sundin kung ano ang lumabas sa terminal).
3. Pindutin ang Enter, at makikita mo na at magagamit ang PowerMed system!

## Paano patayin o i-stop ang system?
Kung tapos na kayong gamitin ang system at gusto niyo nang isara:
1. Pumunta pabalik sa VS Code terminal kung saan tumatakbo ang system.
2. I-press ang `Ctrl` + `C` sa keyboard mo.
3. Kapag nagtanong ng "Terminate batch job (Y/N)?", i-type ang `Y` at i-press ang Enter.
4. Pwede mo nang isara nang tuluyan ang VS Code.
