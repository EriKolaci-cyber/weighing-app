# Product Weighing Management App

A web app for recording product weights and calculating net quantities during daily weighing, with product history, daily tracking and Telegram delivery of the final list.

## Features
- Record gross weight per product and calculate net quantity (tare is subtracted automatically)
- Two product lists with separate tare weights, fixed-weight items and extra products
- Product history and daily tracking
- Final list that can be copied or sent to a Telegram group through the Telegram Bot API
- Data stored in the browser (localStorage), with optional sync to Firebase Realtime Database

## Live demo
https://erikolaci-cyber.github.io/weighing-app/

The demo uses fictional products and a demo Telegram group. Messages sent from the demo start with "Demo". Settings PIN: `1234`.

## How to run
1. Download or clone this repository.
2. Open `index.html` in your browser.

## Configuration
Near the top of the script in `index.html`:
- `TG_TOKEN`, `TG_CHAT`: Telegram bot token and group chat id (this demo uses a throwaway bot and a demo group)
- `DB_URL`: Firebase Realtime Database URL (leave empty to use browser storage only)

Anything in a public front-end file is visible to everyone, so use a dedicated demo bot and group, and never put real or private keys here. For production use, keep the token on a backend.

## Note
This project was created with AI-assisted tools as part of my transition into software testing and QA.
