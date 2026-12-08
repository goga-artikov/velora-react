# Velora — frontend

Premium parfyum do'koni: React (CRA) + TypeScript + Redux Toolkit + MUI v5 + Joy UI + Swiper.
Backend: [velora-backend](https://github.com/goga-artikov/velora-backend).

Tuzilma va mantiq burak-react bilan bir xil (service → useEffect → dispatch → slice → selector → komponent).
Dizayn Dribbble'dagi "Skiincare" andozasi asosida: oq ramka, chapda vertikal menyu va katta sarlavha,
o'ngda rangli sahna, slayder va shisha kartochka.

Avvalgi Tailwind (Vite) versiyasi `tailwind-version` branch'ida saqlangan.

## Ishga tushirish

```bash
npm install               # .npmrc: legacy-peer-deps=true
cp .env.example .env      # REACT_APP_API_URL=http://localhost:3003
npm start                 # http://localhost:3000
```

Backend ham ishlab turishi kerak (`npm run start:dev`), bazada parfyumlar bo'lishi uchun backend'da bir marta `npm run seed`.

## Tuzilma

```
src/
  index.tsx                Provider, ContextProvider, ThemeProvider, Router
  app/
    App.tsx                routelar, HomeNavbar / OtherNavbar, footer, auth modal
    store.ts               homePage, productsPage, ordersPage reducerlari
    MaterialTheme/         MUI tema (ranglar, Manrope)
    context/               authMember, orderBuilder (useGlobals)
    services/              MemberService, ProductService, OrderService (axios)
    components/
      headers/             HomeNavbar (hero), OtherNavbar, Basket
      auth/                Login / Signup modal
      productCard/         parfyum kartochkasi
      hooks/               useBasket, useGlobals
      footer/, divider/
    screens/
      homePage/            Statistics, PopularProducts, BestSellers, NewProducts, ActiveUsers, Advertisement, Events
      productsPage/        Products (filtr, qidiruv, sahifalash), ChosenProduct
      ordersPage/          Unpaid / On the way / Delivered
      userPage/            profil va Settings
      helpPage/            savollar, qoidalar, aloqa
  lib/                     config, enums, types, data, sweetAlert
  css/                     har bir sahifa uchun alohida CSS
```
