# Velora — frontend

Premium parfyum do'koni: React + TypeScript + Redux Toolkit + Tailwind CSS (Vite).
Backend: [velora-backend](https://github.com/goga-artikov/velora-backend).

Mantiq burak-react bilan bir xil (service → useEffect → dispatch → slice → selector → komponent),
dizayn ÉTHER uslubida: oq-kulrang qog'oz, nozik serif sarlavhalar, yashil adirlar.

## Ishga tushirish

```bash
npm install
cp .env.example .env      # VITE_API_URL=http://localhost:3003
npm run dev               # http://localhost:3000
```

Backend ham ishlab turishi kerak (`npm run start:dev`), bazada parfyumlar bo'lishi uchun backend'da bir marta `npm run seed`.

## Atir hikoyasi (3D)

Bosh sahifa va har bir mahsulot sahifasi `components/story/PerfumeStory.tsx` bilan ochiladi. Hamma atirda tartib bir xil:
flakon, birinchi notalar, yurak, asos, bir qarashda, xarid. Bosh sahifada atirlar qatoridan istalgani tanlanadi.

- Flakon do'kondagi **rasmdan** 3D ga aylanadi (`lib/story/photo-bottle.ts`). Backend `/uploads` uchun CORS ruxsati berishi shart.
- Har bir atirning rangi, notalari va qopqoq chizig'i: `lib/story/perfumes.ts`. Notalarning shakli va rangi: `ingredients.ts`, nomlari uch tilda: `lib/i18n/notes.ts`.
- Admin paneldan qo'shilgan yangi atir ham ishlaydi: ranglari kolleksiyasidan olinadi, notalar o'rniga umumiy matn chiqadi. To'liq hikoya uchun `perfumes.ts` ga bitta qator qo'shing.

Eski "Velora" hero (GSAP) `Hero.tsx` da turibdi. Qaytarish uchun `homePage/index.tsx` da `<PerfumeStory ... />` o'rniga `<Hero />` yozing.

## Tuzilma

```
src/
  main.tsx                 Provider, ContextProvider, Router
  app/
    App.tsx                routelar, navbar, footer, auth modal
    store.ts               homePage, productsPage, ordersPage reducerlari
    context/               authMember, orderBuilder (useGlobals)
    services/              MemberService, ProductService, OrderService (axios)
    components/
      headers/             Navbar, Basket (savat paneli)
      auth/                Login / Signup oynasi
      product/             ProductCard, Hills (manzara)
      story/               PerfumeStory (3D hikoya), PerfumePicker (atir tanlash qatori)
      hooks/               useBasket, useGlobals
      footer/
    screens/
      homePage/            Featured, Collections, NewProducts, GiftBanner, PopularProducts, Newsletter
      productsPage/        Products (filtr, qidiruv, sahifalash), ChosenProduct
      ordersPage/          To pay / On the way / Delivered
      userPage/            profil va sozlamalar
  lib/                     config, enums, types, sweetAlert, format
    story/                 3D hikoya: scroll, perfumes, ingredients, shapes, photo-bottle, anor-bottle, scene
  css/index.css            Tailwind + dizayn tokenlari
```
