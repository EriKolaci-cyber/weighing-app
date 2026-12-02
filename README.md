# weighing-appProduct Weighing Management App

A web app for recording product weights and calculating net quantities during daily weighing, with product history, daily tracking, cloud storage and Telegram delivery of the final list.

Features
Record gross weight per product and calculate net quantity (tare is subtracted automatically)
Two product lists with separate tare weights, fixed-weight items and extra products
Product history and daily tracking
Final list that can be copied or sent to a Telegram group through the Telegram Bot API
Data stored in Firebase Realtime Database (REST API) and in the browser (localStorage)
Live demo

https://erikolaci-cyber.github.io/weighing-app/

The demo uses fictional products. Each visitor gets their own private data path in the database. Messages sent from the demo go to a demo Telegram group and start with "Demo". Settings PIN: 1234.

How to run
Download or clone this repository.
Open index.html in your browser.
Configuration

Near the top of the script in index.html:

TG_TOKEN, TG_CHAT: Telegram bot token and group chat id. This demo uses a throwaway bot and a demo group.
DB_URL: Firebase Realtime Database URL (leave empty to use browser storage only)
TG_PROXY (optional): URL of a serverless proxy (see worker.js, a Cloudflare Worker) that keeps the bot token secret. If set, the app sends through the proxy instead of calling Telegram directly.

Anything in a public front-end file is visible to everyone, so use a dedicated demo bot and group and never put real or private keys here. For production use, keep the token in a backend or in the Worker.
