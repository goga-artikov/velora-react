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
      product/             ProductCard, Hills (hero manzarasi)
      hooks/               useBasket, useGlobals
      footer/
    screens/
      homePage/            Hero, Featured, Collections, NewProducts, GiftBanner, PopularProducts, Newsletter
      productsPage/        Products (filtr, qidiruv, sahifalash), ChosenProduct
      ordersPage/          To pay / On the way / Delivered
      userPage/            profil va sozlamalar
  lib/                     config, enums, types, sweetAlert, format
  css/index.css            Tailwind + dizayn tokenlari
```
