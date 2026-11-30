# EcoLoop — frontend

Web app for EcoLoop, a smart recycling station built for the UP Diliman CS 145 IoT Cup (May 2025,
team project). Users drop plastic bottles into an Arduino-powered station, tap their RFID card,
earn points, and spend those points on vouchers in this app.

**Live:** [ecoloop-sage.vercel.app](https://ecoloop-sage.vercel.app) · **Backend:** [NotYael/iot-backend](https://github.com/NotYael/iot-backend)

## Features

- **Login and registration** linked to each user's RFID card, with passwords hashed using bcrypt
- **Live points balance** pushed over Socket.IO the moment the station credits a bottle
- **Voucher catalogue**: redeem points for a voucher, and the code is emailed to the user
- **Admin role** that can register new users and cards; the other pages are behind protected routes

## Stack

React 19, React Router 7, Redux Toolkit with redux-persist, Socket.IO client, Axios. Created with Create React App.

## Running locally

```bash
npm install
echo "REACT_APP_BACKEND_API_URL=http://localhost:4000" > .env
npm start
```

The app needs the [backend](https://github.com/NotYael/iot-backend) running at `REACT_APP_BACKEND_API_URL`.

## Structure

```
src/
  pages/        Login, Register, Cashback (points + vouchers), NotFound
  components/   voucher card and popup, login form, header, ProtectedRoute
  hooks/        useSocketBalance: live balance updates over Socket.IO
  store/        Redux user slice, persisted across reloads
  vouchers.js   voucher catalogue
```
