# GlassDesk — Project Samjho (Developer Guide, Hinglish)

> Ye document naye developer ke liye hai, taaki project ka poora idea jaldi mil jaaye.
> Original brief `requirement.txt` mein hai. Ye uska simple Hinglish version hai, plus humne ab tak kya decide kiya hai.

---

## 1. Project kya hai?

**GlassDesk** ek shop management web app hai, ek **auto glass business** ke liye. Ye business ye kaam karta hai:

- Windshield replacement (gaadi ka aage wala sheesha badalna)
- Rock chip repair (patthar lagne se aaye chhote crack theek karna)
- Glass sales

Abhi client ek generic SaaS tool use karta hai. GlassDesk usko replace karega.

**Important:** Ye hamara apna original product hai: apna naam, apna design, apna code. Kisi existing product ka UI, wording ya branding copy **nahi** karna hai.

"GlassDesk" abhi sirf ek placeholder naam hai. Isliye naam code mein sirf **ek config constant** mein rahega (`packages/shared` mein `APP_CONFIG`), taaki baad mein ek jagah badal ke kaam ho jaaye.

---

## 2. Business context (client ke baare mein)

| Cheez | Value |
|---|---|
| Jagah | Alberta, Canada |
| Currency | CAD (Canadian Dollar) |
| Tax | 5% GST |
| Timezone | `America/Edmonton` |
| Locations | Abhi 1, aage aur aayengi |

### Location-based sab kuch
Ye sabse important rule hai. **Har cheez location ke hisaab se chalti hai:** jobs, calendar, stock, staff aur reports.

- Ek manager sirf apni location ka data dekh sakta hai.
- **Owner** saari locations ka data dekh sakta hai.

### Customers do type ke hain
1. **Retail:** walk-in customer, jo ek gaadi lekar aata hai aur turant pay karta hai.
2. **Business accounts:** dealerships aur fleets (jinke paas bahut saari gaadiyan hoti hain). Inki zaroorat:
   - Bahut saare invoices ek hi payment se pay karna (jaise ek cheque se 10 invoices).
   - Har mahine ek **statement** (kitna baaki hai uski list).
   - Har invoice par ek **PO number** (Purchase Order number, unke internal system ka reference).

### Devices
- **Shop floor** par ek **shared iPad** hota hai jo saare technicians use karte hain. Isliye UI **tablet-first aur touch-friendly** hona chahiye (bade buttons, kam typing).
- **Office staff** desktop use karta hai.

### Purana data
Lagbhag **1,850 purane jobs** baad mein CSV exports se migrate honge. Isliye har table mein `legacyRef` column rakha hai.

---

## 3. Core workflow (job ki life)

```
Quote → Scheduled → In Progress → Completed → Invoiced → Paid
                        (kisi bhi step par: Cancelled)
```

- **Quote:** customer ko price bataya gaya.
- **Scheduled:** date aur time fix ho gaya.
- **In Progress:** technician kaam kar raha hai.
- **Completed:** kaam khatam.
- **Invoiced:** bill ban gaya.
- **Paid:** paisa mil gaya.

### Ek Job mein kya-kya hota hai
- Customer
- Vehicle (year / make / model / VIN). VIN gaadi ka unique 17-character number hota hai.
- **Line items:** services aur parts, har ek ki qty, unit price aur taxable flag.
- **Schedule:** start, end, drop-off flag (customer gaadi chhod ke jaata hai), aur assigned employee.
- **Custom fields:** customer ka GST number, PO number.
- Notes, photos
- PDF invoice

---

## 4. Modules (poora roadmap)

| # | Module | Short mein |
|---|---|---|
| 1 | Auth, locations, users, roles | Login, roles: owner / manager / technician / shared device |
| 2 | Customers & vehicles | Customer aur unki gaadiyan |
| 3 | Catalogue | Services aur parts ki list, price tiers, invoice disclaimer text |
| 4 | Quotes & jobs | Upar wala status pipeline |
| 5 | Calendar | Har location ka day/week/month view, drag karke reschedule |
| 6 | Invoices & payments | Manual payment methods, ek payment se bahut invoices, statements |
| 7 | Inventory | Part number se glass parts, ledger-based stock, transfers, low-stock alerts. Job complete hone par parts stock se kam ho jaate hain |
| 8 | Purchasing | Suppliers, purchase orders, partial receiving (aadha maal aaya, aadha baad mein) |
| 9 | QuickBooks Online sync | Accounting entries QuickBooks mein bhejna (background queue, sync log, retry ke saath). Stock ka source of truth hamara app hi rahega |
| 10 | Activity log, soft delete, CSV export, reports | |

**Abhi sirf Phase 1 banana hai.**

---

## 5. Tech stack

**Monorepo** (pnpm workspaces), yaani ek hi repo mein teen packages:

```
apps/web         → Frontend: Next.js (App Router), TypeScript, Tailwind, shadcn/ui, TanStack Query
apps/api         → Backend:  NestJS, TypeScript, Prisma, PostgreSQL
packages/shared  → Dono ka common code: zod schemas, enums, money/tax helpers, APP_CONFIG
```

- **Queue:** BullMQ + Redis. Abhi sirf setup hoga, asli use Phase 9 mein.
- **Auth:** email + password. Session httpOnly cookie mein, password **argon2** se hash.
- **Validation:** zod schemas `packages/shared` mein rahenge, aur web aur api dono wahi same schemas use karenge.
- **Tests:** Vitest (unit/integration) + Playwright (kuch end-to-end flows).
- **Local dev:** docker-compose se Postgres aur Redis chalenge. `.env.example` commit hoga, **asli secrets kabhi commit nahi karne.**

---

## 6. Engineering rules (inhe kabhi mat todna)

1. **Location scoping ek hi jagah par.** Har business table mein `location_id` hota hai (ya wo explicitly global hoti hai, jaise customers). Location filter **ek central jagah** (Prisma extension) mein lagta hai, har handler mein alag se nahi. Tests se prove karna hai ki ek user doosri location ka data na padh sake, na badal sake.
2. **Paisa = integer cents.** `$12.50` ko `1250` store karte hain. Float kabhi use nahi karna.
3. **Tax har line par calculate hota hai** aur invoice par store hota hai. Baad mein GST rate badle, tab bhi purana invoice **dobara calculate nahi** hota.
4. **Stock kabhi directly edit nahi hota.** Stock = ledger movements ka sum (+10 aaya, -2 gaya, ...).
5. **Invoice aur job numbers sequential hote hain** aur **kabhi reuse nahi hote.**
6. **Audit log:** har change likha jaata hai: kisne, kya, kab, pehle kya tha, baad mein kya hai.
7. **Soft delete:** record actually delete nahi hota, sirf `deleted_at` set hota hai, aur baad mein restore ho sakta hai.
8. **Migrations sirf `prisma migrate` se.** Haath se DB change nahi karna.
9. **Seed data:** 2 locations, 5 users, 30 customers, 60 vehicles, 20 services, 100 jobs (realistic fake data).

---

## 7. Humne ab tak kya decide kiya (Step 1 proposal)

> ⚠️ Ye abhi **proposal** hai. Client / owner ka approval baaki hai.

### Folder structure (short mein)
```
glassdesk/
├─ apps/api/
│  ├─ prisma/          schema.prisma, migrations, seed.ts
│  └─ src/             auth, users, locations, settings, audit, sequences,
│                      context (request ka user/location), prisma (scoping extension)
├─ apps/web/src/app/   (auth)/login, (app)/ → top bar + tabs + location switcher wala shell
├─ packages/shared/    zod schemas, enums, money.ts, tax.ts, permissions.ts
├─ docs/roadmap.md, CLAUDE.md
└─ docker-compose.yml, .env.example
```

### Data model ke main faisle
- **Single business per install.** Ek install = ek business, isliye har table mein `business_id` nahi hai.
- **Customers aur vehicles global hain.** Customer kisi bhi location par aa sakta hai.
- **Jobs, invoices aur payments location-scoped hain.**
- **Quote alag table nahi hai.** Ye `status = QUOTE` wala Job hi hai. Job number quote banate waqt hi mil jaata hai.
- **Invoice ek snapshot hai.** Job ki lines, tax, customer ka address, disclaimer, sab invoice par copy ho jaata hai. Baad mein customer ka address badle, tab bhi purana invoice same rehta hai.
- **Invoice aur payment kabhi delete nahi hote, sirf VOID hote hain.** Ye financial records hain.
- **Payment → PaymentAllocation → Invoice.** Ek payment ko bahut saare invoices mein baant sakte hain. Jo amount bachta hai wo customer ka credit hai.
- **Statements on-demand generate hote hain.** Inke liye alag table nahi hai.
- **Number sequence:** `NumberSequence` table ki row transaction ke andar lock karke agla number lete hain. Agar transaction fail ho jaaye to number use nahi hota, isliye gaps nahi aate.
- **Shared iPad:** iPad ek `SHARED_DEVICE` account se login rehta hai. Technician apna naam tap karke **PIN** daalta hai. Audit log mein dono likhe jaate hain: device account aur asli technician (`actingUserId`).
- **Price tiers:** customer ka ek tier hota hai (Retail / Dealer / Fleet). Har item ka ek default price hota hai, aur kisi tier ke liye alag override bhi rakh sakte hain.

### Roles
| Role | Kya kar sakta hai |
|---|---|
| OWNER | Sab kuch, saari locations |
| MANAGER | Sirf apni locations, technicians manage kar sakta hai |
| TECHNICIAN | Apni location ke jobs |
| SHARED_DEVICE | Shop floor iPad, PIN se technician switch |

### Phase 1 ke API routes (short mein)
- `/health`
- `/auth/login`, `/auth/logout`, `/auth/me`, `/auth/change-password`, `/auth/session/location` (location switcher)
- `/auth/device/users`, `/auth/device/unlock`, `/auth/device/lock` (shared iPad PIN)
- `/locations` (CRUD + restore, sirf owner)
- `/users` (CRUD, locations assign karna, password reset, PIN, restore)
- `/settings/business`
- `/audit-logs`

Poora Prisma schema aur detailed routes table Step 1 wale proposal mein hai. Approval ke baad ye `apps/api/prisma/schema.prisma` mein aa jaayega.

---

## 8. Owner se pooche gaye sawaal (jawab ka intezaar)

Har sawaal ke saath hamara default answer diya hai:

1. Ek install = ek business? → **Haan**
2. Insurance billing (deductible customer se, baaki insurer se)? → **Scope mein nahi**
3. Ek payment se alag-alag locations ke invoices pay kar sakte hain? → **Haan, lekin sirf owner**
4. Alberta ke bahar locations (PST/HST)? → **Abhi har line par ek hi tax**
5. Tax-exempt customers? → **Customer par `taxExempt` flag**
6. Quote = Job, ek job ka ek active invoice → **Haan**
7. Purane 1,850 jobs ke numbers same rahenge? → **Haan, naye numbers unke baad se shuru honge**
8. Shared iPad par PIN switch → **Haan**
9. Ek user ka har location par ek hi role → **Haan**
10. Ek job par ek technician → **Haan**
11. Mobile service (customer ke ghar jaakar kaam)? → **Nahi**
12. User-defined custom fields? → **Nahi, GST aur PO fixed columns hain**
13. Price tiers per customer → **Haan**
14. Refunds, credit notes, discounts, deposits → **Abhi scope ke bahar**

---

## 9. Kaam ke steps

| Step | Kya | Status |
|---|---|---|
| 1 | Sawaal + folder structure + Prisma schema + Phase 1 routes | ✅ Proposal ready, approval baaki |
| 2 | `CLAUDE.md` + `docs/roadmap.md` | ⏳ Approval ke baad |
| 3 | Phase 1 build: scaffold, docker, schema, migrations, seed, auth, locations, users/roles, location switcher, app shell, tests | ⏳ |
| 4 | Lint, type-check aur tests chalana, fixes, local start karne ki commands | ⏳ |

**Kaam karne ka tareeka:** chhote-chhote commits, saaf commit messages. Agar brief mein kuch confusing ya galat lage to **ruk ke poochna hai, guess nahi karna.**

---

## 10. Client ko bheja gaya Development Plan (1 Dec 2026)

Client: **Perfect Auto Glass, Nisku, Alberta**. Ye abhi **Urable** use karte hain. Hamara UI ya wording Urable jaisa **nahi** hona chahiye.

### Client ke baare mein nayi baatein
- Glass part numbers abhi **job notes mein type** hote hain, aur stock system mein track nahi hota. Isliye migration mein part numbers free text se nikaalne padenge, aur opening stock alag se lena hoga.
- QuickBooks connected nahi hai. Payments export karke haath se daale jaate hain.
- App **computer, iPad aur phone** teeno par chalna chahiye. Tablet-first hai, lekin phone par bhi responsive hona chahiye.

### Milestones (client wale) aur hamare modules
| Milestone | Weeks | Hamare modules |
|---|---|---|
| 1 Foundation | 1–2 | Module 1 (= hamara Phase 1) |
| 2 Customers & price list | 3 | Modules 2 + 3 (ek hi hafta hai, tight hai) |
| 3 Quotes & jobs | 4–5 | Module 4 |
| 4 Calendar | 6 | Module 5 |
| 5 Invoices & payments | 7–8 | Module 6. Iske baad shop roz ka kaam isi system par kar sakti hai |
| 6 Stock | 9–10 | Module 7 |
| 7 Ordering | 11 | Module 8 |
| 8 QuickBooks | 12–13 | Module 9 |
| 9 Data transfer & reports | 14 | Module 10 + CSV migration |
| 10 Launch | 15 | Client testing, kuch din dono systems saath chalenge, phir go-live |

Har milestone ke end mein client ko test link par demo dena hai, aur har hafte ek update.

### Client ke jin jawabon se design badal sakta hai
| Client Q | Kya badlega |
|---|---|
| Q1 QuickBooks **Online ya Desktop**? | Brief QBO Canada maanta hai. Agar Desktop nikla to Module 9 poora alag banega (Web Connector) |
| Q3 App ke andar card payment? | Payment table mein processor reference / status fields chahiye honge |
| Q5 Locations ke beech glass transfer | Module 7 ke transfers. Pehle se plan mein hai |
| Q8 Counter par glass sale (bina install) | Abhi `Invoice.jobId` required hai. Ya to "counter sale" ek simple job banega, ya `jobId` optional karna padega |
| Q9 Statements aur payment terms | `paymentTermsDays` pehle se hai |
| Q10 Dealer invoice par aur fields? | Shayad custom fields chahiye (hamara Q12) |
| Q11 Insurance claims | Hamara Q2. Haan aaya to invoice model bada badlega |
| Q12 SMS / email reminders | Roadmap mein nahi hai. Notification tables, ek provider aur BullMQ jobs lagenge. Ye extra scope hai |
| Q13 Har technician ka alag login ya ek shared iPad login? | Hamara Q8 (PIN switch). Is par Phase 1 ka auth depend karta hai |
| Reports mein "stock value" | Stock ledger movements mein **unit cost** store karna padega (Module 7) |

### Hamare jo sawaal client list mein nahi hain
Mobile service (customer ke ghar ya site par kaam), ek job par do technicians, tax-exempt customers, invoice number prefix aur purane numbers rakhne hain ya nahi, refunds / discounts / deposits. Ye client se poochna better hai. Baaki (single business, alag locations ke invoices ek payment se, multi-tax) hum internally decide kar sakte hain.

### Abhi kya shuru kar sakte hain
Milestone 1 (Foundation) zyaadatar client ke jawabon par depend nahi karta. Sirf **Q13 (shared login)** aur **Q4 (kitni locations)** ka asar hai, aur dono ke defaults safe hain. Isliye Phase 1 defaults ke saath shuru ho sakta hai, aur schema mein Q8 / Q11 / Q1 ke jawab aane par badlaav kar lenge.

---

## 11. Chhoti glossary

| Shabd | Matlab |
|---|---|
| VIN | Vehicle Identification Number, gaadi ka unique 17-character number |
| PO number | Business customer ka Purchase Order reference |
| GST | Goods and Services Tax (Canada, 5%) |
| Drop-off | Customer gaadi shop par chhod ke jaata hai |
| Fleet | Company jiske paas bahut saari gaadiyan hain |
| Ledger | Entries ki list jo sirf add hoti hain (append-only), kabhi edit nahi hoti |
| Soft delete | `deleted_at` set karna, row actually delete nahi hoti |
| Snapshot | Kisi waqt ka data copy karke rakhna, taaki baad ke changes ka asar na pade |
| Cents | Paisa integer mein (`$1.00 = 100`) |
